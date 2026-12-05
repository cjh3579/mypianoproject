import { playNote } from "./pianoAudio";

/**
 * 음들을 실제 리듬대로 차례로 울린다. onNote는 각 음이 울릴 때 순서(i)와 함께 불린다.
 * 돌려준 함수를 부르면 바로 멈춘다.
 */
export function playMelody(
  notes: readonly { midi: number; beats: number }[],
  bpm: number,
  { onNote, onEnd }: { onNote?: (i: number) => void; onEnd?: () => void } = {},
) {
  const beatMs = 60_000 / bpm;
  const timers: number[] = [];
  const releases: (() => void)[] = [];
  let at = 0;

  notes.forEach((note, i) => {
    const length = note.beats * beatMs;
    timers.push(
      window.setTimeout(() => {
        const release = playNote(note.midi);
        releases.push(release);
        onNote?.(i);
        // 음 길이의 90%만 울려 같은 음이 이어질 때도 구분되게 한다
        timers.push(window.setTimeout(release, Math.max(length * 0.9, 120)));
      }, at),
    );
    at += length;
  });
  timers.push(window.setTimeout(() => onEnd?.(), at));

  return () => {
    timers.forEach((t) => window.clearTimeout(t));
    releases.forEach((r) => r());
  };
}
