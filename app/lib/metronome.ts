"use client";

import { useSyncExternalStore } from "react";

/**
 * 사이트 전체가 함께 쓰는 메트로놈 하나.
 * 메트로놈 페이지와 연습 바가 같은 소리를 조작하므로, 페이지를 옮겨도 박자가 끊기지 않는다.
 */

export const MIN_BPM = 30;
export const MAX_BPM = 240;
export const beatOptions = [2, 3, 4, 6] as const;
export const subdivisions = [
  { value: 1, label: "4분음표" },
  { value: 2, label: "8분음표" },
  { value: 3, label: "셋잇단" },
  { value: 4, label: "16분음표" },
] as const;

export const clampBpm = (n: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(n)));

/** 6박(6/8)은 1박과 4박에 강세 */
export const isStrongBeat = (index: number, beats: number) =>
  index === 0 || (beats === 6 && index === 3);

export type MetronomeSettings = { bpm: number; beats: number; sub: number; volume: number };
export type MetronomeState = MetronomeSettings & {
  running: boolean;
  /** 지금 울린 박 (0부터). 정지 중이면 -1 */
  beat: number;
};

const SETTINGS_KEY = "pianote:metronome";
const defaults: MetronomeSettings = { bpm: 100, beats: 4, sub: 1, volume: 0.8 };
const serverSnapshot: MetronomeState = { ...defaults, running: false, beat: -1 };

// 스케줄러: 25ms마다 깨어나 앞으로 100ms 안에 울릴 박을 미리 예약한다
const TICK_MS = 25;
const LOOKAHEAD_S = 0.1;

function readSaved(): MetronomeSettings {
  let saved: Partial<Record<keyof MetronomeSettings, unknown>> = {};
  try {
    saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}") ?? {};
  } catch {
    // 저장소를 못 쓰면 기본값으로 시작
  }
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
  const bpm = num(saved.bpm);
  const beats = num(saved.beats);
  const sub = num(saved.sub);
  const volume = num(saved.volume);
  return {
    bpm: bpm !== undefined ? clampBpm(bpm) : defaults.bpm,
    beats: beats && (beatOptions as readonly number[]).includes(beats) ? beats : defaults.beats,
    sub: sub && subdivisions.some((o) => o.value === sub) ? sub : defaults.sub,
    volume: volume !== undefined ? Math.min(1, Math.max(0, volume)) : defaults.volume,
  };
}

let snapshot: MetronomeState | null = null;
const listeners = new Set<() => void>();

function get(): MetronomeState {
  if (!snapshot) snapshot = { ...readSaved(), running: false, beat: -1 };
  return snapshot;
}

function emit(patch: Partial<MetronomeState>) {
  snapshot = { ...get(), ...patch };
  listeners.forEach((l) => l());
}

// ── 소리 ──
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let interval: ReturnType<typeof setInterval> | null = null;
let starting = false;
let nextTime = 0;
let tick = 0;
const flashes = new Set<ReturnType<typeof setTimeout>>();

type Level = "accent" | "second" | "beat" | "sub";

function click(audio: AudioContext, time: number, level: Level) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  // 첫 박이 가장 높고 크게, 6박의 4박째는 그보다 조금 낮고 작게
  osc.frequency.value = level === "accent" ? 1568 : level === "second" ? 1319 : 1046;
  const peak = level === "accent" ? 0.9 : level === "second" ? 0.75 : level === "beat" ? 0.55 : 0.25;
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(peak, time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
  osc.connect(gain).connect(master ?? audio.destination);
  osc.start(time);
  osc.stop(time + 0.08);
}

function schedule() {
  const audio = ctx;
  if (!audio) return;
  const s = get();
  while (nextTime < audio.currentTime + LOOKAHEAD_S) {
    const perBeat = s.sub;
    const subIndex = tick % perBeat;
    const index = Math.floor(tick / perBeat) % s.beats;
    const when = nextTime;
    click(
      audio,
      when,
      subIndex > 0 ? "sub" : index === 0 ? "accent" : isStrongBeat(index, s.beats) ? "second" : "beat",
    );
    if (subIndex === 0) {
      const id = setTimeout(
        () => {
          flashes.delete(id);
          if (get().running) emit({ beat: index });
        },
        Math.max(0, (when - audio.currentTime) * 1000),
      );
      flashes.add(id);
    }
    // 박자가 바뀌어도 마디 경계에서 어긋나지 않도록 한 마디 길이로 순환시킨다
    tick = (tick + 1) % (s.beats * perBeat);
    nextTime += 60 / s.bpm / perBeat;
  }
}

function saveSettings() {
  const { bpm, beats, sub, volume } = get();
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ bpm, beats, sub, volume }));
  } catch {
    // 저장소가 막혀 있어도 메트로놈은 그대로 쓸 수 있다
  }
}

export const metronome = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: get,

  /** 버튼을 누른 그 순간(사용자 동작 안)에 불러야 브라우저가 소리를 허용한다 */
  async start() {
    if (get().running || starting) return;
    starting = true;
    try {
      if (!ctx) {
        ctx = new AudioContext();
        master = ctx.createGain();
        master.gain.value = get().volume;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended") await ctx.resume();
      tick = 0;
      nextTime = ctx.currentTime + 0.05;
      emit({ running: true });
      schedule();
      interval = setInterval(schedule, TICK_MS);
    } finally {
      starting = false;
    }
  },

  stop() {
    if (interval) clearInterval(interval);
    interval = null;
    flashes.forEach(clearTimeout);
    flashes.clear();
    const s = get();
    if (s.running || s.beat !== -1) emit({ running: false, beat: -1 });
  },

  toggle() {
    if (get().running) metronome.stop();
    else void metronome.start();
  },

  /** 설정을 바꾸고 저장한다. 울리는 중이면 다음 박부터 바로 반영된다 */
  set(patch: Partial<MetronomeSettings>) {
    const next = { ...patch };
    if (next.bpm !== undefined) next.bpm = clampBpm(next.bpm);
    emit(next);
    if (master && next.volume !== undefined) master.gain.value = next.volume;
    saveSettings();
  },
};

export function useMetronome() {
  return useSyncExternalStore(metronome.subscribe, metronome.getSnapshot, () => serverSnapshot);
}
