import { solfegeName, type Clef, type Note } from "../lib/sightReading";

// 오선 좌표: 줄 간격 10, 맨 윗줄 y=40, 맨 아랫줄 y=80. 위치(pos) 하나가 5
const WIDTH = 360;
const HEIGHT = 124;
const TOP = 40;
const BOTTOM = 80;
const NOTES_LEFT = 64;
const NOTES_RIGHT = WIDTH - 12;

const yOf = (pos: number) => BOTTOM - pos * 5;

type Props = {
  clef: Clef;
  notes: Note[];
  /** 지금 맞혀야 하는 음의 순서 */
  current: number;
  /** 지금 음을 한 번 틀렸는지 */
  missed: boolean;
  /** 명곡 모드에서 소절을 들려줄 때 지금 울리는 음 */
  playing?: number | null;
};

export default function Staff({ clef, notes, current, missed, playing = null }: Props) {
  const step = (NOTES_RIGHT - NOTES_LEFT) / notes.length;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full"
      role="img"
      aria-label={`${clef === "treble" ? "높은음자리표" : "낮은음자리표"} 오선, 음표 ${notes.length}개 중 ${current + 1}번째 차례`}
    >
      {/* 지금 차례인 음표의 배경. 오선보다 먼저 그려야 줄이 가려지지 않는다 */}
      {current < notes.length && (
        <rect
          x={NOTES_LEFT + step * current + 4}
          y={6}
          width={step - 8}
          height={HEIGHT - 12}
          rx={8}
          className={missed ? "fill-red-50" : "fill-mist"}
        />
      )}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={4}
          x2={WIDTH - 4}
          y1={TOP + i * 10}
          y2={TOP + i * 10}
          className="stroke-ink/70"
          strokeWidth={1}
        />
      ))}
      <line x1={4} x2={4} y1={TOP} y2={BOTTOM} className="stroke-ink/70" strokeWidth={1} />
      <line x1={WIDTH - 4} x2={WIDTH - 4} y1={TOP} y2={BOTTOM} className="stroke-ink/70" strokeWidth={1.5} />

      <g transform={`translate(14 ${TOP})`}>{clef === "treble" ? <TrebleClef /> : <BassClef />}</g>

      {notes.map((note, i) => {
        const cx = NOTES_LEFT + step * (i + 0.5);
        const state =
          i === playing ? "playing" : i < current ? "done" : i === current ? (missed ? "missed" : "now") : "next";
        return (
          <g key={i}>
            <NoteMark note={note} cx={cx} state={state} />
            {(state === "done" || state === "playing") && (
              <text
                x={cx}
                y={HEIGHT - 4}
                textAnchor="middle"
                className="fill-forest text-[11px] font-semibold"
              >
                {solfegeName(note)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const noteColor = {
  done: "fill-forest/35 stroke-forest/35",
  now: "fill-ink stroke-ink",
  missed: "fill-red-600 stroke-red-600",
  next: "fill-ink/75 stroke-ink/75",
  playing: "fill-gold stroke-gold",
} as const;

function NoteMark({ note, cx, state }: { note: Note; cx: number; state: keyof typeof noteColor }) {
  const cy = yOf(note.pos);
  const stemUp = note.pos < 4;

  // 오선 밖의 음은 오선까지 덧줄을 긋는다
  const ledgers: number[] = [];
  for (let p = -2; p >= note.pos; p -= 2) ledgers.push(p);
  for (let p = 10; p <= note.pos; p += 2) ledgers.push(p);

  return (
    <g className={noteColor[state]}>
      {ledgers.map((p) => (
        <line key={p} x1={cx - 11} x2={cx + 11} y1={yOf(p)} y2={yOf(p)} strokeWidth={1.2} />
      ))}
      <ellipse cx={cx} cy={cy} rx={6.2} ry={4.5} transform={`rotate(-20 ${cx} ${cy})`} stroke="none" />
      <line
        x1={stemUp ? cx + 5.6 : cx - 5.6}
        x2={stemUp ? cx + 5.6 : cx - 5.6}
        y1={stemUp ? cy - 1 : cy + 1}
        y2={stemUp ? cy - 34 : cy + 34}
        strokeWidth={1.4}
      />
      {note.accidental && (
        <text
          x={cx - 17}
          y={cy + (note.accidental === "b" ? -2 : 0)}
          textAnchor="middle"
          dominantBaseline="central"
          stroke="none"
          className="text-[19px]"
        >
          {note.accidental === "#" ? "♯" : "♭"}
        </text>
      )}
    </g>
  );
}

/** 높은음자리표. 맨 윗줄이 y=0, 소용돌이는 솔 줄(y=30)을 감싼다 */
function TrebleClef() {
  return (
    <g className="fill-ink stroke-ink" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M15 31 C11 31 10 27 13 25 C17 23 22 26 21 31 C20 37 9 38 6 32 C3 25 10 18 16 12 C21 7 22 -2 19 -8 C17 -12 13 -8 13 -2 L17 48 C18 54 12 57 9 53"
        fill="none"
        strokeWidth={2.4}
      />
      <circle cx={10} cy={52} r={2.6} stroke="none" />
    </g>
  );
}

/** 낮은음자리표. 머리와 두 점이 파 줄(위에서 둘째 줄, y=10)에 걸친다 */
function BassClef() {
  return (
    <g className="fill-ink stroke-ink" strokeLinecap="round">
      <circle cx={6} cy={10} r={3.6} stroke="none" />
      <path d="M4 9 C5 1 20 -1 22 10 C24 22 14 31 3 37" fill="none" strokeWidth={2.6} />
      <circle cx={29} cy={5} r={1.9} stroke="none" />
      <circle cx={29} cy={15} r={1.9} stroke="none" />
    </g>
  );
}
