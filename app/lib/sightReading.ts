// 악보 읽기 트레이너: 문제 음 만들기, 오선 위치 계산, 음 이름

export type Clef = "treble" | "bass";
export type ClefOption = Clef | "both";
export type Accidental = "" | "#" | "b";

export const clefOptions: { value: ClefOption; label: string }[] = [
  { value: "treble", label: "높은음자리표" },
  { value: "bass", label: "낮은음자리표" },
  { value: "both", label: "둘 다" },
];

/** 음역: 맨 아래 줄을 0으로 셌을 때 위치(줄·칸 하나가 1) 범위. 오선은 0~8 */
export const rangeOptions = [
  { value: "staff", label: "오선 안", min: 0, max: 8 },
  { value: "ledger1", label: "덧줄 1개", min: -2, max: 10 },
  { value: "ledger2", label: "덧줄 2개", min: -4, max: 12 },
] as const;
export type RangeOption = (typeof rangeOptions)[number]["value"];

/** 각 음자리표의 맨 아래 줄 (온음 번호 = 옥타브 × 7 + 도레미 순서). 높은음: E4, 낮은음: G2 */
const bottomLine: Record<Clef, number> = { treble: 4 * 7 + 2, bass: 2 * 7 + 4 };

/** 화면 건반의 첫 도. 두 옥타브를 보여준다 (높은음: C4~B5, 낮은음: C2~B3) */
export const keyboardFrom: Record<Clef, number> = { treble: 60, bass: 36 };

const semitoneOfLetter = [0, 2, 4, 5, 7, 9, 11]; // C D E F G A B
const letters = ["C", "D", "E", "F", "G", "A", "B"];
const solfege = ["도", "레", "미", "파", "솔", "라", "시"];

export type Note = {
  clef: Clef;
  /** 맨 아래 줄을 0으로 한 오선 위치. 짝수는 줄, 홀수는 칸 */
  pos: number;
  accidental: Accidental;
  midi: number;
};

export function makeNote(clef: Clef, pos: number, accidental: Accidental): Note {
  const diatonic = bottomLine[clef] + pos;
  const octave = Math.floor(diatonic / 7);
  const letter = diatonic % 7;
  const natural = (octave + 1) * 12 + semitoneOfLetter[letter];
  const shift = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return { clef, pos, accidental, midi: natural + shift };
}

const letterOf = (note: Note) => (bottomLine[note.clef] + note.pos) % 7;
const octaveOf = (note: Note) => Math.floor((bottomLine[note.clef] + note.pos) / 7);
const accidentalSign = (a: Accidental) => (a === "#" ? "♯" : a === "b" ? "♭" : "");

/** "솔" / "파♯" */
export const solfegeName = (note: Note) => solfege[letterOf(note)] + accidentalSign(note.accidental);
/** "G4" / "F♯4" */
export const letterName = (note: Note) =>
  letters[letterOf(note)] + accidentalSign(note.accidental) + octaveOf(note);

export const noteKey = (note: Note) => `${note.clef}:${note.pos}:${note.accidental}`;

/** 같은 건반을 눌렀는지 (옥타브는 따지지 않고 음 이름으로 채점) */
export const isCorrect = (note: Note, midi: number) => (note.midi - midi) % 12 === 0;

/** 미♯·시♯·도♭·파♭처럼 흰 건반과 겹치는 표기는 문제로 내지 않는다 */
function allowedAccidentals(letter: number): Accidental[] {
  const list: Accidental[] = [];
  if (letter !== 2 && letter !== 6) list.push("#"); // E, B 제외
  if (letter !== 0 && letter !== 3) list.push("b"); // C, F 제외
  return list;
}

const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

export type QuizSettings = {
  clef: ClefOption;
  range: RangeOption;
  accidentals: boolean;
};

/**
 * 한 줄에 놓을 음들을 만든다.
 * 틀렸던 음(review)을 앞쪽에 섞어 다시 내고, 바로 앞 음과 같은 음은 피한다.
 */
export function makeLine(settings: QuizSettings, length: number, review: Note[]): Note[] {
  const clef: Clef = settings.clef === "both" ? pick<Clef>(["treble", "bass"]) : settings.clef;
  const { min, max } = rangeOptions.find((r) => r.value === settings.range) ?? rangeOptions[0];

  const randomNote = (): Note => {
    const pos = min + Math.floor(Math.random() * (max - min + 1));
    const options = settings.accidentals ? allowedAccidentals((bottomLine[clef] + pos) % 7) : [];
    // 임시표는 셋 중 하나 정도만
    const accidental: Accidental = options.length > 0 && Math.random() < 0.35 ? pick(options) : "";
    return makeNote(clef, pos, accidental);
  };

  const fromReview = review.filter((n) => n.clef === clef).slice(0, 2);
  const line: Note[] = [];
  for (let i = 0; i < length; i++) {
    const prev = line.at(-1);
    // 다시 낼 음은 첫 자리를 피해 줄 중간에 끼워 넣는다
    const again = i >= 1 && fromReview.length > 0 && Math.random() < 0.5 ? fromReview.shift() : undefined;
    let note = again ?? randomNote();
    for (let tries = 0; prev && noteKey(note) === noteKey(prev) && tries < 20; tries++) {
      note = randomNote();
    }
    line.push(note);
  }
  return line;
}

// ── 설정과 최고 기록 저장 ──

const STORAGE_KEY = "pianote:reading:v1";

export type BestRecord = { score: number; accuracy: number };
type Saved = { settings: QuizSettings; noteNames: boolean; best: Record<string, BestRecord> };

export const defaultSettings: QuizSettings = { clef: "treble", range: "staff", accidentals: false };

export const recordKey = (s: QuizSettings) => `${s.clef}-${s.range}-${s.accidentals ? "acc" : "nat"}`;

export function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Saved>;
      return {
        settings: { ...defaultSettings, ...parsed.settings },
        noteNames: parsed.noteNames ?? false,
        best: parsed.best ?? {},
      };
    }
  } catch {
    // 저장된 값을 읽을 수 없으면 기본값으로 시작한다
  }
  return { settings: defaultSettings, noteNames: false, best: {} };
}

export function save(data: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 저장 공간이 막혀 있어도 연습은 계속할 수 있다
  }
}
