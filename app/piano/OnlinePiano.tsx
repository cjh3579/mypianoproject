"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PianoKeyboard from "../components/PianoKeyboard";
import { noteLabel, playNote } from "../lib/pianoAudio";

const MIN_OCTAVE = 1;
const MAX_OCTAVE = 5;
const SPAN = 36; // 화면 건반은 도에서 시작해 3옥타브 + 도 하나
// 실제 피아노 88건반 범위 (A0 ~ C8)
const PIANO_LOW = 21;
const PIANO_HIGH = 108;

// 컴퓨터 키보드 → 기준 도(C)로부터의 반음 수. 가운데 줄이 흰 건반, 윗줄이 검은 건반
const keyMap: Record<string, number> = {
  KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6,
  KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13,
  KeyL: 14, KeyP: 15, Semicolon: 16, Quote: 17,
};
const keyLabel: Record<string, string> = {
  Semicolon: ";",
  Quote: "'",
};

const btn =
  "rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink/70 transition-colors hover:border-ink/30 hover:text-ink";

export default function OnlinePiano() {
  const [octave, setOctave] = useState(4); // 화면 건반 맨 왼쪽 도의 옥타브
  const [active, setActive] = useState<ReadonlySet<number>>(new Set());
  const [lastNote, setLastNote] = useState<number | null>(null);

  const releasers = useRef(new Map<number, () => void>());
  const baseRef = useRef(octave);
  useEffect(() => {
    baseRef.current = octave;
  }, [octave]);

  const noteOn = useCallback((midi: number) => {
    if (releasers.current.has(midi)) return;
    releasers.current.set(midi, playNote(midi));
    setActive((s) => new Set(s).add(midi));
    setLastNote(midi);
  }, []);

  const noteOff = useCallback((midi: number) => {
    releasers.current.get(midi)?.();
    releasers.current.delete(midi);
    setActive((s) => {
      const next = new Set(s);
      next.delete(midi);
      return next;
    });
  }, []);

  const allOff = useCallback(() => {
    [...releasers.current.keys()].forEach(noteOff);
  }, [noteOff]);

  // 키를 누른 시점의 음을 기억해 두어야 뗄 때 같은 음이 멈춘다
  const heldKeys = useRef(new Map<string, number>());

  // 건반 범위가 바뀌면 눌려 있던 음은 모두 끄고 새 범위로 이동한다
  const shiftOctave = useCallback(
    (delta: number) => {
      allOff();
      heldKeys.current.clear();
      setOctave((o) => Math.min(MAX_OCTAVE, Math.max(MIN_OCTAVE, o + delta)));
    },
    [allOff],
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, select, textarea")) return;
      if (e.code === "KeyZ") return shiftOctave(-1);
      if (e.code === "KeyX") return shiftOctave(1);
      const offset = keyMap[e.code];
      if (offset === undefined) return;
      const midi = (baseRef.current + 1) * 12 + offset;
      heldKeys.current.set(e.code, midi);
      noteOn(midi);
    };
    const up = (e: KeyboardEvent) => {
      const midi = heldKeys.current.get(e.code);
      if (midi === undefined) return;
      heldKeys.current.delete(e.code);
      noteOff(midi);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", allOff);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", allOff);
      allOff();
    };
  }, [noteOn, noteOff, allOff, shiftOctave]);

  const from = (octave + 1) * 12;
  const to = from + SPAN;

  const hints = useMemo(() => {
    const map = new Map<number, string>();
    for (const [code, offset] of Object.entries(keyMap)) {
      map.set(from + offset, keyLabel[code] ?? code.replace("Key", ""));
    }
    return map;
  }, [from]);

  return (
    <div className="rounded-2xl border border-line bg-white p-4 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="min-h-6 text-lg font-bold text-ink tabular-nums">
          {lastNote === null ? "건반을 눌러 보세요" : noteLabel(lastNote)}
        </p>
        <div className="flex items-center gap-2 text-sm text-ink/60">
          <button
            onClick={() => shiftOctave(-1)}
            disabled={octave <= MIN_OCTAVE}
            aria-label="한 옥타브 낮추기"
            className={`${btn} disabled:opacity-40`}
          >
            ◀ 낮게
          </button>
          <span className="w-28 text-center tabular-nums">
            {noteLabel(from)} ~ {noteLabel(to)}
          </span>
          <button
            onClick={() => shiftOctave(1)}
            disabled={octave >= MAX_OCTAVE}
            aria-label="한 옥타브 높이기"
            className={`${btn} disabled:opacity-40`}
          >
            높게 ▶
          </button>
        </div>
      </div>

      <RangeMap from={from} to={to} />

      {/* 좁은 화면에서는 건반이 찌그러지지 않도록 가로 스크롤 */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[760px]">
          <PianoKeyboard
            from={from}
            to={to}
            active={active}
            hints={hints}
            onNoteDown={noteOn}
            onNoteUp={noteOff}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-ink/40">
        컴퓨터 키보드 A S D F G H J K L 이 흰 건반, W E T Y U O P 가 검은
        건반입니다. 건반 모양은 그대로이고, ◀ 낮게 / 높게 ▶ 버튼(또는 Z / X
        키)으로 건반 전체의 음높이를 한 옥타브씩 옮깁니다.
      </p>
    </div>
  );
}

/** 88건반 피아노 전체에서 지금 화면 건반이 어디인지 보여주는 지도 */
function RangeMap({ from, to }: { from: number; to: number }) {
  const total = PIANO_HIGH - PIANO_LOW + 1;
  return (
    <div className="mb-4" aria-hidden>
      <div className="relative h-3 overflow-hidden rounded bg-mist ring-1 ring-line">
        <div
          className="absolute inset-y-0 rounded bg-forest/70 transition-all"
          style={{
            left: `${((from - PIANO_LOW) / total) * 100}%`,
            width: `${((to - from + 1) / total) * 100}%`,
          }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-ink/40">
        <span>A0 (가장 낮은 음)</span>
        <span>C8 (가장 높은 음)</span>
      </div>
    </div>
  );
}
