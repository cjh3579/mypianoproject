// 피아노 소리 합성 (Web Audio). 코드/스케일 페이지에서도 재사용한다.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function getAudio() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { ctx, master: master! };
}

export const midiToFreq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const noteName = (midi: number) => names[midi % 12];
export const noteLabel = (midi: number) =>
  `${noteName(midi)}${Math.floor(midi / 12) - 1}`;
export const isBlack = (midi: number) => noteName(midi).includes("#");

/** 음을 울리고, 건반을 뗄 때 호출할 release 함수를 돌려준다 */
export function playNote(midi: number): () => void {
  const { ctx, master } = getAudio();
  const now = ctx.currentTime;
  const freq = midiToFreq(midi);

  const gain = ctx.createGain();
  // 어택 후 서서히 줄어드는 피아노 형태의 엔벨로프
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(1, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.25, now + 0.6);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 3);
  gain.connect(master);

  const oscs = [
    { type: "triangle" as const, mult: 1, level: 0.8 },
    { type: "sine" as const, mult: 2, level: 0.25 },
    { type: "sine" as const, mult: 3, level: 0.08 },
  ].map(({ type, mult, level }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq * mult;
    g.gain.value = level;
    osc.connect(g).connect(gain);
    osc.start(now);
    return osc;
  });

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    oscs.forEach((o) => o.stop(t + 0.35));
  };
}
