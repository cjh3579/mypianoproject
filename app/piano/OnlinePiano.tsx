"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PianoKeyboard from "../components/PianoKeyboard";
import { noteLabel, playNote } from "../lib/pianoAudio";

const FROM = 48; // C3
const TO = 84; // C6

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
  const [octave, setOctave] = useState(4); // 컴퓨터 키보드 A가 울리는 도의 옥타브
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

  // 키를 누른 시점의 음을 기억해 두어야 옥타브를 바꿔도 뗄 때 같은 음이 멈춘다
  const heldKeys = useRef(new Map<string, number>());

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, select, textarea")) return;
      if (e.code === "KeyZ") return setOctave((o) => Math.max(2, o - 1));
      if (e.code === "KeyX") return setOctave((o) => Math.min(5, o + 1));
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
  }, [noteOn, noteOff, allOff]);

  const hints = useMemo(() => {
    const map = new Map<number, string>();
    for (const [code, offset] of Object.entries(keyMap)) {
      map.set(
        (octave + 1) * 12 + offset,
        keyLabel[code] ?? code.replace("Key", ""),
      );
    }
    return map;
  }, [octave]);

  return (
    <div className="rounded-2xl border border-line bg-white p-4 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="min-h-6 text-lg font-bold text-ink tabular-nums">
          {lastNote === null ? "건반을 눌러 보세요" : noteLabel(lastNote)}
        </p>
        <div className="flex items-center gap-2 text-sm text-ink/60">
          <button
            onClick={() => setOctave((o) => Math.max(2, o - 1))}
            disabled={octave <= 2}
            aria-label="옥타브 내리기"
            className={`${btn} disabled:opacity-40`}
          >
            ◀ 옥타브
          </button>
          <span className="w-20 text-center tabular-nums">
            키보드 C{octave}
          </span>
          <button
            onClick={() => setOctave((o) => Math.min(5, o + 1))}
            disabled={octave >= 5}
            aria-label="옥타브 올리기"
            className={`${btn} disabled:opacity-40`}
          >
            옥타브 ▶
          </button>
        </div>
      </div>

      {/* 좁은 화면에서는 건반이 찌그러지지 않도록 가로 스크롤 */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[760px]">
          <PianoKeyboard
            from={FROM}
            to={TO}
            active={active}
            hints={hints}
            onNoteDown={noteOn}
            onNoteUp={noteOff}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-ink/40">
        컴퓨터 키보드 A S D F G H J K L 이 흰 건반, W E T Y U O P 가 검은
        건반입니다. Z / X 로 옥타브를 바꿀 수 있어요.
      </p>
    </div>
  );
}
