"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useHydrated } from "../lib/store";

const MIN_BPM = 30;
const MAX_BPM = 240;
const beatOptions = [2, 3, 4, 6] as const;
const SETTINGS_KEY = "pianote:metronome";

type Settings = { bpm: number; beats: number; sub: number; volume: number };
const defaults: Settings = { bpm: 100, beats: 4, sub: 1, volume: 0.8 };

/** 마지막 설정을 불러온다. 주소에 ?bpm=이 있으면 그 템포가 우선한다 (브라우저에서만 호출) */
function loadSettings(): Settings {
  let saved: Partial<Settings> = {};
  try {
    saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}") ?? {};
  } catch {
    // 저장소를 못 쓰면 기본값으로 시작
  }
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
  const urlBpm = parseInt(new URLSearchParams(window.location.search).get("bpm") ?? "", 10);
  const beats = num(saved.beats);
  const sub = num(saved.sub);
  const volume = num(saved.volume);
  return {
    bpm: clamp(Number.isFinite(urlBpm) ? urlBpm : (num(saved.bpm) ?? defaults.bpm)),
    beats: beats && (beatOptions as readonly number[]).includes(beats) ? beats : defaults.beats,
    sub: sub && subdivisions.some((o) => o.value === sub) ? sub : defaults.sub,
    volume: volume !== undefined ? Math.min(1, Math.max(0, volume)) : defaults.volume,
  };
}

/** 6박(6/8)은 1박과 4박에 강세 */
const isStrong = (index: number, beats: number) => index === 0 || (beats === 6 && index === 3);
const subdivisions = [
  { value: 1, label: "4분음표" },
  { value: 2, label: "8분음표" },
  { value: 3, label: "셋잇단" },
  { value: 4, label: "16분음표" },
] as const;

// 스케줄러: 25ms마다 깨어나 앞으로 100ms 안에 울릴 박을 미리 예약한다
const TICK_MS = 25;
const LOOKAHEAD_S = 0.1;

const tempoMarks: [number, string][] = [
  [60, "Largo (매우 느리게)"],
  [76, "Adagio (느리게)"],
  [108, "Andante (걸음걸이 빠르기)"],
  [120, "Moderato (보통 빠르기)"],
  [168, "Allegro (빠르게)"],
  [200, "Presto (매우 빠르게)"],
];

function tempoName(bpm: number) {
  return (tempoMarks.find(([max]) => bpm < max) ?? [0, "Prestissimo (아주 빠르게)"])[1];
}

const clamp = (n: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(n)));

const btn =
  "rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink/70 transition-colors hover:border-ink/30 hover:text-ink";

/** 저장된 설정을 읽어야 하므로 브라우저에서 준비된 뒤에 그린다 (100 → 92 깜빡임 방지) */
export default function Metronome() {
  if (!useHydrated()) {
    return <div className="mx-auto h-[640px] max-w-xl animate-pulse rounded-2xl bg-mist" />;
  }
  return <MetronomePanel />;
}

function MetronomePanel() {
  const [initial] = useState(loadSettings);
  const [bpm, setBpm] = useState(initial.bpm);
  const [beats, setBeats] = useState<number>(initial.beats);
  const [sub, setSub] = useState<number>(initial.sub);
  const [volume, setVolume] = useState(initial.volume);
  const [running, setRunning] = useState(false);

  // 바꿀 때마다 저장해서 다음에 들어와도 같은 설정으로 시작한다
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ bpm, beats, sub, volume }));
    } catch {
      // 저장소가 막혀 있어도 메트로놈은 그대로 쓸 수 있다
    }
  }, [bpm, beats, sub, volume]);
  const [current, setCurrent] = useState(-1);

  const bpmRef = useRef(bpm);
  const beatsRef = useRef(beats);
  const subRef = useRef(sub);
  const masterRef = useRef<GainNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const nextTimeRef = useRef(0);
  const tickIndexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const flashRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const tapsRef = useRef<number[]>([]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);
  useEffect(() => {
    beatsRef.current = beats;
  }, [beats]);
  useEffect(() => {
    subRef.current = sub;
  }, [sub]);
  useEffect(() => {
    if (masterRef.current) masterRef.current.gain.value = volume;
  }, [volume]);

  type Level = "accent" | "second" | "beat" | "sub";
  const click = useCallback((ctx: AudioContext, time: number, level: Level) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    // 첫 박이 가장 높고 크게, 6박의 4박째는 그보다 조금 낮고 작게
    osc.frequency.value = level === "accent" ? 1568 : level === "second" ? 1319 : 1046;
    const peak =
      level === "accent" ? 0.9 : level === "second" ? 0.75 : level === "beat" ? 0.55 : 0.25;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
    osc.connect(gain).connect(masterRef.current ?? ctx.destination);
    osc.start(time);
    osc.stop(time + 0.08);
  }, []);

  const schedule = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    while (nextTimeRef.current < ctx.currentTime + LOOKAHEAD_S) {
      const perBeat = subRef.current;
      const tick = tickIndexRef.current;
      const subIndex = tick % perBeat;
      const index = Math.floor(tick / perBeat) % beatsRef.current;
      const when = nextTimeRef.current;
      click(
        ctx,
        when,
        subIndex > 0
          ? "sub"
          : index === 0
            ? "accent"
            : isStrong(index, beatsRef.current)
              ? "second"
              : "beat",
      );
      if (subIndex === 0) {
        const delay = Math.max(0, (when - ctx.currentTime) * 1000);
        flashRef.current.push(setTimeout(() => setCurrent(index), delay));
      }
      // 박자가 바뀌어도 마디 경계에서 어긋나지 않도록 한 마디 길이로 순환시킨다
      tickIndexRef.current = (tick + 1) % (beatsRef.current * perBeat);
      nextTimeRef.current += 60 / bpmRef.current / perBeat;
    }
  }, [click]);

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    flashRef.current.forEach(clearTimeout);
    flashRef.current = [];
    setRunning(false);
    setCurrent(-1);
  }, []);

  const start = useCallback(async () => {
    if (!ctxRef.current) {
      const created = new AudioContext();
      const master = created.createGain();
      master.gain.value = volume;
      master.connect(created.destination);
      masterRef.current = master;
      ctxRef.current = created;
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") await ctx.resume();
    tickIndexRef.current = 0;
    nextTimeRef.current = ctx.currentTime + 0.05;
    schedule();
    timerRef.current = setInterval(schedule, TICK_MS);
    setRunning(true);
  }, [schedule, volume]);

  const toggle = useCallback(() => {
    if (running) stop();
    else void start();
  }, [running, start, stop]);

  // 언마운트 시 소리와 타이머 정리
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      flashRef.current.forEach(clearTimeout);
      void ctxRef.current?.close();
    };
  }, []);

  // 스페이스바로 시작/정지 (입력 중일 때는 제외)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const el = e.target as HTMLElement;
      if (el.closest("input, select, textarea, button")) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const tap = () => {
    const now = performance.now();
    const taps = tapsRef.current;
    if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
    taps.push(now);
    if (taps.length > 6) taps.shift();
    if (taps.length >= 2) {
      const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
      setBpm(clamp(60000 / avg));
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-6 md:p-8">
      <p className="text-center text-sm font-semibold text-forest-light">
        {tempoName(bpm)}
      </p>
      <p
        className="mt-2 text-center text-7xl font-bold tabular-nums text-ink md:text-8xl"
        aria-live="off"
      >
        {bpm}
      </p>
      <p className="text-center text-xs tracking-widest text-ink/40">BPM</p>

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={() => setBpm((b) => clamp(b - 1))}
          aria-label="BPM 1 내리기"
          className={btn}
        >
          −
        </button>
        <input
          type="range"
          min={MIN_BPM}
          max={MAX_BPM}
          value={bpm}
          onChange={(e) => setBpm(clamp(Number(e.target.value)))}
          aria-label="BPM"
          className="h-2 flex-1 cursor-pointer accent-forest"
        />
        <button
          onClick={() => setBpm((b) => clamp(b + 1))}
          aria-label="BPM 1 올리기"
          className={btn}
        >
          +
        </button>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {[-10, -5, 5, 10].map((d) => (
          <button key={d} onClick={() => setBpm((b) => clamp(b + d))} className={btn}>
            {d > 0 ? `+${d}` : d}
          </button>
        ))}
      </div>

      <div
        className="mt-8 flex justify-center gap-3"
        role="img"
        aria-label={running ? `${current + 1}박` : "정지됨"}
      >
        {Array.from({ length: beats }, (_, i) => (
          <span
            key={i}
            className={`h-5 w-5 rounded-full transition-colors duration-75 ${
              current === i
                ? isStrong(i, beats)
                  ? "bg-forest"
                  : "bg-forest-light"
                : isStrong(i, beats)
                  ? "bg-mist ring-2 ring-forest/30"
                  : "bg-mist ring-1 ring-line"
            }`}
          />
        ))}
      </div>

      <div className="mt-8 flex gap-3">
        <button
          onClick={toggle}
          className="flex-1 rounded-lg bg-forest py-3.5 font-semibold text-white transition-colors hover:bg-forest-light"
        >
          {running ? "❚❚ 정지" : "▶ 시작"}
        </button>
        <button onClick={tap} className={`${btn} px-6`}>
          탭 템포
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-ink/40">
        스페이스바로 시작/정지 · 탭 템포는 박자에 맞춰 여러 번 눌러 보세요
      </p>

      <div className="mt-8 border-t border-line pt-6">
        <p className="mb-2 text-xs font-semibold text-ink/60">박자</p>
        <div className="grid grid-cols-4 gap-2">
          {beatOptions.map((n) => (
            <button
              key={n}
              onClick={() => setBeats(n)}
              aria-pressed={beats === n}
              className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                beats === n
                  ? "bg-mist text-forest ring-2 ring-forest/30"
                  : "border border-line text-ink/50 hover:text-ink"
              }`}
            >
              {n}박
            </button>
          ))}
        </div>

        <p className="mt-5 mb-2 text-xs font-semibold text-ink/60">박 분할</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {subdivisions.map((o) => (
            <button
              key={o.value}
              onClick={() => setSub(o.value)}
              aria-pressed={sub === o.value}
              className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                sub === o.value
                  ? "bg-mist text-forest ring-2 ring-forest/30"
                  : "border border-line text-ink/50 hover:text-ink"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>

        <label className="mt-5 block">
          <span className="mb-2 flex justify-between text-xs font-semibold text-ink/60">
            <span>소리 크기</span>
            <span className="tabular-nums">{Math.round(volume * 100)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-forest"
          />
        </label>
      </div>
    </div>
  );
}
