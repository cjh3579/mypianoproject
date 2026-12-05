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

/** 맞는 건반인지. 옥타브 모드가 아니면 음 이름만 같으면 정답 */
export const isCorrect = (note: Note, midi: number, exactOctave: boolean) =>
  exactOctave ? note.midi === midi : (note.midi - midi) % 12 === 0;

/** "D#5" 같은 음 이름 → 그 음자리표의 오선 위 음 */
export function noteFromName(clef: Clef, name: string): Note {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`잘못된 음 이름: ${name}`);
  const diatonic = Number(m[3]) * 7 + letters.indexOf(m[1]);
  return makeNote(clef, diatonic - bottomLine[clef], m[2] as Accidental);
}

/** "treble:3:#" → 음 */
export function parseNoteKey(key: string): Note | null {
  const [clef, pos, accidental = ""] = key.split(":");
  if ((clef !== "treble" && clef !== "bass") || !/^-?\d+$/.test(pos)) return null;
  if (accidental !== "" && accidental !== "#" && accidental !== "b") return null;
  return makeNote(clef, Number(pos), accidental);
}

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
  /** 옥타브까지 정확히 맞혀야 정답 */
  exactOctave: boolean;
};

const rangeOf = (range: RangeOption) => rangeOptions.find((r) => r.value === range) ?? rangeOptions[0];

/**
 * 화면 건반 범위와 컴퓨터 키보드의 기준 도.
 * 음 이름만 맞히면 두 옥타브(높은음 C4~B5, 낮은음 C2~B3)로 충분하고,
 * 옥타브 모드에서는 나올 수 있는 음이 모두 들어가도록 넓힌다.
 */
export function keyboardLayout(clef: Clef, settings: QuizSettings) {
  const keyBase = clef === "treble" ? 60 : 48;
  if (!settings.exactOctave) {
    const from = clef === "treble" ? 60 : 36;
    return { from, to: from + 23, keyBase: from };
  }
  const { min, max } = rangeOf(settings.range);
  const pad = settings.accidentals ? 1 : 0;
  let from = makeNote(clef, min, "").midi - pad;
  let to = makeNote(clef, max, "").midi + pad;
  // 건반이 도·파에서 시작해 미·시에서 끝나게 맞춘다
  while (from % 12 !== 0 && from % 12 !== 5) from--;
  while (to % 12 !== 4 && to % 12 !== 11) to++;
  return { from, to, keyBase };
}

/**
 * 한 줄에 놓을 음들을 만든다.
 * 틀렸던 음(review)을 앞쪽에 섞어 다시 내고, 바로 앞 음과 같은 음은 피한다.
 */
export function makeLine(settings: QuizSettings, length: number, review: Note[]): Note[] {
  const clef: Clef = settings.clef === "both" ? pick<Clef>(["treble", "bass"]) : settings.clef;
  const { min, max } = rangeOf(settings.range);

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
/** 1분 도전 한 번의 결과 */
export type Run = { at: number; key: string; score: number; accuracy: number };
export type Saved = {
  settings: QuizSettings;
  noteNames: boolean;
  best: Record<string, BestRecord>;
  history: Run[];
  /** 음별 '약한 정도': 틀리면 +1, 한 번에 맞히면 -1 */
  weak: Record<string, number>;
};

export const HISTORY_LIMIT = 300;

export const defaultSettings: QuizSettings = {
  clef: "treble",
  range: "staff",
  accidentals: false,
  exactOctave: false,
};

export const recordKey = (s: QuizSettings) =>
  `${s.clef}-${s.range}-${s.accidentals ? "acc" : "nat"}${s.exactOctave ? "-oct" : ""}`;

export function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Saved>;
      return {
        settings: { ...defaultSettings, ...parsed.settings },
        noteNames: parsed.noteNames ?? false,
        best: parsed.best ?? {},
        history: Array.isArray(parsed.history) ? parsed.history : [],
        weak: parsed.weak ?? {},
      };
    }
  } catch {
    // 저장된 값을 읽을 수 없으면 기본값으로 시작한다
  }
  return { settings: defaultSettings, noteNames: false, best: {}, history: [], weak: {} };
}

export function save(data: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 저장 공간이 막혀 있어도 연습은 계속할 수 있다
  }
}
