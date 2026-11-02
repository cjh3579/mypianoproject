"use client";

import { isBlack, noteLabel, noteName } from "../lib/pianoAudio";

type Props = {
  /** 표시할 첫 음과 끝 음 (MIDI 번호, 60 = 가운데 도) */
  from: number;
  to: number;
  /** 지금 눌려 있는 음 */
  active?: ReadonlySet<number>;
  /** 코드/스케일 구성음처럼 강조해서 보여줄 음 */
  highlighted?: ReadonlySet<number>;
  /** 건반 위에 보여줄 보조 글자 (예: 컴퓨터 키보드 매핑) */
  hints?: ReadonlyMap<number, string>;
  onNoteDown?: (midi: number) => void;
  onNoteUp?: (midi: number) => void;
};

export default function PianoKeyboard({
  from,
  to,
  active,
  highlighted,
  hints,
  onNoteDown,
  onNoteUp,
}: Props) {
  const midis = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const whites = midis.filter((m) => !isBlack(m));
  const whiteWidth = 100 / whites.length;

  const handlers = (midi: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      onNoteDown?.(midi);
    },
    onPointerUp: () => onNoteUp?.(midi),
    onPointerCancel: () => onNoteUp?.(midi),
  });

  const state = (midi: number) => ({
    on: active?.has(midi) ?? false,
    mark: highlighted?.has(midi) ?? false,
  });

  return (
    <div
      className="relative h-48 w-full touch-none select-none sm:h-56"
      role="group"
      aria-label="피아노 건반"
    >
      <div className="flex h-full">
        {whites.map((midi) => {
          const { on, mark } = state(midi);
          const hint = hints?.get(midi);
          return (
            <button
              key={midi}
              {...handlers(midi)}
              aria-label={noteLabel(midi)}
              aria-pressed={on}
              style={{ width: `${whiteWidth}%` }}
              className={`relative flex flex-col items-center justify-end gap-1 rounded-b-md border border-line pb-3 text-[11px] transition-colors ${
                on
                  ? "bg-forest/20"
                  : mark
                    ? "bg-gold/30"
                    : "bg-white hover:bg-mist"
              }`}
            >
              {hint && (
                <span className="rounded bg-mist px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink/60">
                  {hint}
                </span>
              )}
              {noteName(midi) === "C" && (
                <span className="font-semibold text-ink/50">
                  {noteLabel(midi)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {midis.filter(isBlack).map((midi) => {
        // 이 검은 건반 바로 왼쪽에 있는 흰 건반의 순서
        const leftWhite = whites.filter((w) => w < midi).length;
        const blackWidth = whiteWidth * 0.6;
        const { on, mark } = state(midi);
        const hint = hints?.get(midi);
        return (
          <button
            key={midi}
            {...handlers(midi)}
            aria-label={noteLabel(midi)}
            aria-pressed={on}
            style={{
              left: `${leftWhite * whiteWidth - blackWidth / 2}%`,
              width: `${blackWidth}%`,
            }}
            className={`absolute top-0 z-10 flex h-[62%] items-end justify-center rounded-b-md pb-2 transition-colors ${
              on ? "bg-forest-light" : mark ? "bg-gold" : "bg-ink"
            }`}
          >
            {hint && (
              <span className="font-mono text-[10px] font-semibold text-white/70">
                {hint}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
