"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { actions, useHydrated, useStore } from "../lib/store";
import {
  beatOptions,
  clampBpm,
  isStrongBeat,
  MAX_BPM,
  metronome,
  MIN_BPM,
  subdivisions,
  useMetronome,
} from "../lib/metronome";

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
  const { bpm, beats, sub, volume, running, beat: current } = useMetronome();
  const { timer } = useStore();
  const timerRef = useRef(timer);
  useEffect(() => {
    timerRef.current = timer;
  }, [timer]);
  const tapsRef = useRef<number[]>([]);

  // 주소에 ?bpm= 이 있으면 저장된 템포보다 우선한다 (화면에 그리기 전에 적용)
  useLayoutEffect(() => {
    const v = parseInt(new URLSearchParams(window.location.search).get("bpm") ?? "", 10);
    if (Number.isFinite(v)) metronome.set({ bpm: v });
  }, []);

  // 페이지를 떠날 때: 연습 기록 중이면 연습 바에서 계속 울리게 두고, 아니면 멈춘다
  useEffect(
    () => () => {
      if (!timerRef.current) metronome.stop();
    },
    [],
  );

  /** 템포를 바꾸면 진행 중인 연습의 템포에도 함께 기록한다 */
  const setBpm = (n: number) => {
    const next = clampBpm(n);
    metronome.set({ bpm: next });
    if (timerRef.current) actions.updateTimer({ bpm: next });
  };

  // 스페이스바로 시작/정지 (입력 중일 때는 제외)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const el = e.target as HTMLElement;
      if (el.closest("input, select, textarea, button")) return;
      e.preventDefault();
      metronome.toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tap = () => {
    const now = performance.now();
    const taps = tapsRef.current;
    if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
    taps.push(now);
    if (taps.length > 6) taps.shift();
    if (taps.length >= 2) {
      const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
      setBpm(60000 / avg);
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
      {timer && (
        <p className="mt-2 text-center text-xs text-forest">
          기록 중 · 바꾼 템포가 연습 기록에도 들어가요
        </p>
      )}

      <div className="mt-6 flex items-center gap-3">
        <button onClick={() => setBpm(bpm - 1)} aria-label="BPM 1 내리기" className={btn}>
          −
        </button>
        <input
          type="range"
          min={MIN_BPM}
          max={MAX_BPM}
          value={bpm}
          onChange={(e) => setBpm(Number(e.target.value))}
          aria-label="BPM"
          className="h-2 flex-1 cursor-pointer accent-forest"
        />
        <button onClick={() => setBpm(bpm + 1)} aria-label="BPM 1 올리기" className={btn}>
          +
        </button>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {[-10, -5, 5, 10].map((d) => (
          <button key={d} onClick={() => setBpm(bpm + d)} className={btn}>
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
                ? isStrongBeat(i, beats)
                  ? "bg-forest"
                  : "bg-forest-light"
                : isStrongBeat(i, beats)
                  ? "bg-mist ring-2 ring-forest/30"
                  : "bg-mist ring-1 ring-line"
            }`}
          />
        ))}
      </div>

      <div className="mt-8 flex gap-3">
        <button
          onClick={metronome.toggle}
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
              onClick={() => metronome.set({ beats: n })}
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
              onClick={() => metronome.set({ sub: o.value })}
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
            onChange={(e) => metronome.set({ volume: Number(e.target.value) })}
            className="h-2 w-full cursor-pointer accent-forest"
          />
        </label>
      </div>
    </div>
  );
}
