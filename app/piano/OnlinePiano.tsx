"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PianoKeyboard from "../components/PianoKeyboard";
import { chordHref, chordTypes, identifyChord, inversionLabels, type Identified } from "../lib/chords";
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

  // ── 코드 이름 찾기 ──
  // 화음 쌓기: 마우스는 한 번에 한 건반만 눌리므로, 누를 때마다 음을 켜고 끄며 화음을 만든다
  const [stackMode, setStackMode] = useState(false);
  const [stacked, setStacked] = useState<ReadonlySet<number>>(new Set());
  const stackedRef = useRef<ReadonlySet<number>>(stacked);
  const held = useRef(new Set<number>());
  /** 마지막으로 찾은 화음. 건반을 떼도 남겨 둔다 */
  const [chord, setChord] = useState<Identified | null>(null);

  const setStack = useCallback((next: ReadonlySet<number>) => {
    stackedRef.current = next;
    setStacked(next);
    setChord(identifyChord(next));
  }, []);

  const toggleStacked = useCallback(
    (midi: number) => {
      const next = new Set(stackedRef.current);
      if (next.has(midi)) {
        next.delete(midi);
      } else {
        next.add(midi);
        setTimeout(playNote(midi), 700);
        setLastNote(midi);
      }
      setStack(next);
    },
    [setStack],
  );

  const playStacked = () => {
    const releases = [...stackedRef.current].map((m) => playNote(m));
    setTimeout(() => releases.forEach((r) => r()), 1500);
  };

  const noteOn = useCallback((midi: number) => {
    if (releasers.current.has(midi)) return;
    releasers.current.set(midi, playNote(midi));
    setActive((s) => new Set(s).add(midi));
    setLastNote(midi);
    held.current.add(midi);
    // 함께 누른 음(+쌓아 둔 음)이 화음이면 이름을 갱신한다. 한 음만 누르면 이전 화음을 남겨 둔다
    const found = identifyChord([...held.current, ...stackedRef.current]);
    if (found) setChord(found);
  }, []);

  const noteOff = useCallback((midi: number) => {
    held.current.delete(midi);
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
      // 쌓아 둔 음은 화면 밖으로 나가 보이지 않게 되므로 함께 비운다
      if (stackedRef.current.size) setStack(new Set());
      setOctave((o) => Math.min(MAX_OCTAVE, Math.max(MIN_OCTAVE, o + delta)));
    },
    [allOff, setStack],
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

      {/* 코드 이름 */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mist px-4 py-3">
        <div className="min-w-0" aria-live="polite">
          <p className="text-xs text-ink/50">{stackMode ? "쌓은 화음" : "마지막으로 누른 화음"}</p>
          <ChordResult
            chord={chord}
            empty={
              stackMode
                ? "건반을 하나씩 눌러 음을 쌓아 보세요. 다시 누르면 빠져요."
                : "여러 건반을 함께 누르면 코드 이름이 나와요."
            }
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {stackMode && stacked.size > 0 && (
            <>
              <button onClick={playStacked} className={btn}>
                ▶ 듣기
              </button>
              <button onClick={() => setStack(new Set())} className={btn}>
                지우기
              </button>
            </>
          )}
          <button
            onClick={() => {
              setStack(new Set());
              setStackMode((v) => !v);
            }}
            aria-pressed={stackMode}
            className={
              stackMode
                ? "rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white"
                : btn
            }
          >
            {stackMode ? "✓ 화음 쌓기" : "화음 쌓기"}
          </button>
        </div>
      </div>

      {/* 좁은 화면에서는 건반이 찌그러지지 않도록 가로 스크롤 */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[760px]">
          <PianoKeyboard
            from={from}
            to={to}
            active={active}
            highlighted={stacked}
            hints={hints}
            onNoteDown={stackMode ? toggleStacked : noteOn}
            onNoteUp={stackMode ? undefined : noteOff}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-ink/40">
        컴퓨터 키보드 A S D F G H J K L 이 흰 건반, W E T Y U O P 가 검은
        건반입니다. 건반 모양은 그대로이고, ◀ 낮게 / 높게 ▶ 버튼(또는 Z / X
        키)으로 건반 전체의 음높이를 한 옥타브씩 옮깁니다.
      </p>
      <p className="mt-1 text-xs text-ink/40">
        키보드나 여러 손가락 터치로 함께 누르면 바로 코드 이름이 나옵니다. 마우스는 한 번에
        한 건반만 눌리므로 ‘화음 쌓기’를 켜고 하나씩 눌러 보세요.
      </p>
    </div>
  );
}

function ChordResult({ chord, empty }: { chord: Identified | null; empty: string }) {
  if (!chord) return <p className="mt-0.5 text-sm text-ink/50">{empty}</p>;
  if (chord.kind === "interval") {
    return (
      <p className="mt-0.5 text-ink">
        <span className="text-xl font-bold">{chord.name}</span>
        <span className="ml-2 text-xs text-ink/50">두 음 사이의 음정 · 음을 하나 더하면 코드가 돼요</span>
      </p>
    );
  }
  if (chord.kind === "unknown") {
    return (
      <p className="mt-0.5 text-sm text-ink/60">
        기본 코드 {chordTypes.length}종 중에 맞는 코드가 없어요.
      </p>
    );
  }
  const [main, ...others] = chord.matches;
  return (
    <div className="mt-0.5">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-3xl font-bold text-ink">{main.display}</span>
        <span className="text-sm text-ink/60">
          {main.typeName}
          {main.inversion > 0 && ` · ${inversionLabels[main.inversion]}`}
        </span>
        <Link href={chordHref(main)} className="text-sm font-semibold text-forest hover:underline">
          자세히 보기 →
        </Link>
      </p>
      {others.length > 0 && (
        <p className="mt-1 text-xs text-ink/50">
          다르게 부르면:{" "}
          {others.map((m, i) => (
            <span key={m.display}>
              {i > 0 && ", "}
              <Link href={chordHref(m)} className="font-semibold text-ink/70 hover:text-forest hover:underline">
                {m.display}
              </Link>
            </span>
          ))}
        </p>
      )}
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
