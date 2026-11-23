// 코드 구성음 계산. 음 이름은 조에 맞게 표기한다 (예: D♭ 메이저 = D♭ F A♭).

const letters = ["C", "D", "E", "F", "G", "A", "B"] as const;
const letterPc = [0, 2, 4, 5, 7, 9, 11];

type Spelling = { letter: number; acc: number };

const accSymbol: Record<number, string> = {
  [-2]: "♭♭",
  [-1]: "♭",
  0: "",
  1: "♯",
  2: "♯♯",
};

/** 근음 12개. 검은 건반은 두 가지 표기가 있고, 기본 표기를 `main`으로 둔다 */
export const roots: { pc: number; main: Spelling; alt?: Spelling }[] = [
  { pc: 0, main: { letter: 0, acc: 0 } },
  { pc: 1, main: { letter: 1, acc: -1 }, alt: { letter: 0, acc: 1 } },
  { pc: 2, main: { letter: 1, acc: 0 } },
  { pc: 3, main: { letter: 2, acc: -1 }, alt: { letter: 1, acc: 1 } },
  { pc: 4, main: { letter: 2, acc: 0 } },
  { pc: 5, main: { letter: 3, acc: 0 } },
  { pc: 6, main: { letter: 3, acc: 1 }, alt: { letter: 4, acc: -1 } },
  { pc: 7, main: { letter: 4, acc: 0 } },
  { pc: 8, main: { letter: 5, acc: -1 }, alt: { letter: 4, acc: 1 } },
  { pc: 9, main: { letter: 5, acc: 0 } },
  { pc: 10, main: { letter: 6, acc: -1 }, alt: { letter: 5, acc: 1 } },
  { pc: 11, main: { letter: 6, acc: 0 } },
];

const spellingName = (s: Spelling) => letters[s.letter] + accSymbol[s.acc];

/** URL 등에 쓰는 근음 표기: "C", "Db", "F#" */
export function rootToken(s: Spelling) {
  return letters[s.letter] + (s.acc === 1 ? "#" : s.acc === -1 ? "b" : "");
}

export function parseRoot(token: string | null): Spelling {
  const m = token?.match(/^([A-G])([#b]?)$/);
  if (!m) return roots[0].main;
  return {
    letter: letters.indexOf(m[1] as (typeof letters)[number]),
    acc: m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0,
  };
}

export const rootPc = (s: Spelling) => (letterPc[s.letter] + s.acc + 12) % 12;

/** 같은 음의 다른 표기(C♯ ↔ D♭). 흰 건반이면 undefined */
export function enharmonic(s: Spelling): Spelling | undefined {
  const entry = roots.find((r) => r.pc === rootPc(s));
  if (!entry?.alt) return undefined;
  return spellingName(s) === spellingName(entry.main) ? entry.alt : entry.main;
}

type Interval = readonly [degree: number, semitones: number];

export type ChordType = {
  id: string;
  suffix: string;
  name: string;
  intervals: readonly Interval[];
  feel: string;
  usage: string;
};

const MAJ: Interval[] = [[1, 0], [3, 4], [5, 7]];
const MIN: Interval[] = [[1, 0], [3, 3], [5, 7]];

export const chordTypes: ChordType[] = [
  {
    id: "maj", suffix: "", name: "메이저", intervals: MAJ,
    feel: "밝고 안정적인 소리",
    usage: "근음 위에 장3도와 완전5도를 쌓은 가장 기본적인 화음입니다. 대부분의 곡에서 으뜸이 되는 코드로 쓰입니다.",
  },
  {
    id: "m", suffix: "m", name: "마이너", intervals: MIN,
    feel: "어둡고 서정적인 소리",
    usage: "메이저에서 3음을 반음 내린 화음입니다. 슬프거나 잔잔한 분위기의 곡에서 자주 쓰입니다.",
  },
  {
    id: "7", suffix: "7", name: "도미넌트 7", intervals: [...MAJ, [7, 10]],
    feel: "해결을 원하는 긴장감",
    usage: "메이저 화음에 단7도를 더한 코드입니다. 으뜸 코드로 돌아가려는 힘이 강해서 곡의 끝맺음이나 블루스에 많이 쓰입니다.",
  },
  {
    id: "maj7", suffix: "maj7", name: "메이저 7", intervals: [...MAJ, [7, 11]],
    feel: "부드럽고 세련된 소리",
    usage: "메이저 화음에 장7도를 더한 코드입니다. 재즈, 뉴에이지, 시티팝 등 몽글몽글한 분위기에 잘 어울립니다.",
  },
  {
    id: "m7", suffix: "m7", name: "마이너 7", intervals: [...MIN, [7, 10]],
    feel: "차분하고 따뜻한 소리",
    usage: "마이너 화음에 단7도를 더한 코드입니다. 마이너보다 덜 무겁고 부드러워서 발라드와 재즈에서 자주 쓰입니다.",
  },
  {
    id: "mMaj7", suffix: "mMaj7", name: "마이너 메이저 7", intervals: [...MIN, [7, 11]],
    feel: "어둡고 긴장감 있는 소리",
    usage: "마이너 화음에 장7도를 더한 코드입니다. 영화음악과 재즈에서 미스터리하거나 서늘한 분위기를 낼 때 쓰이고, 단조에서 Cm → CmMaj7 → Cm7처럼 한 음씩 내려가는 진행에 자주 나옵니다.",
  },
  {
    id: "m7b5", suffix: "m7♭5", name: "하프 디미니시", intervals: [[1, 0], [3, 3], [5, 6], [7, 10]],
    feel: "불안하고 몽환적인 소리",
    usage: "마이너 7 코드의 5음을 반음 내린 코드입니다. 단조의 ii 코드로 자주 나오며 V7 코드로 이어지는 진행에 쓰입니다.",
  },
  {
    id: "dim", suffix: "dim", name: "디미니시", intervals: [[1, 0], [3, 3], [5, 6]],
    feel: "긴장되고 불안정한 소리",
    usage: "단3도를 두 번 쌓은 화음입니다. 코드와 코드 사이를 이어주는 경과 화음으로 자주 쓰입니다.",
  },
  {
    id: "dim7", suffix: "dim7", name: "디미니시 7", intervals: [[1, 0], [3, 3], [5, 6], [7, 9]],
    feel: "극적이고 불안한 소리",
    usage: "단3도를 세 번 쌓아 옥타브를 똑같이 나눈 코드입니다. 클래식에서 극적인 순간이나 조를 바꿀 때 아주 많이 쓰이고, 어느 음을 근음으로 봐도 같은 모양이라 이름이 여러 개입니다(Cdim7 = E♭dim7 = G♭dim7 = Adim7).",
  },
  {
    id: "aug", suffix: "aug", name: "오그멘티드", intervals: [[1, 0], [3, 4], [5, 8]],
    feel: "떠 있는 듯한 신비로운 소리",
    usage: "메이저 화음의 5음을 반음 올린 화음입니다. 다음 코드로 넘어가기 전 잠깐 분위기를 바꾸는 효과로 쓰입니다.",
  },
  {
    id: "sus2", suffix: "sus2", name: "서스펜디드 2", intervals: [[1, 0], [2, 2], [5, 7]],
    feel: "열려 있고 맑은 소리",
    usage: "3음 대신 2음을 넣은 코드입니다. 메이저도 마이너도 아니라서 중립적이고 투명한 느낌을 줍니다.",
  },
  {
    id: "sus4", suffix: "sus4", name: "서스펜디드 4", intervals: [[1, 0], [4, 5], [5, 7]],
    feel: "해결을 기다리는 소리",
    usage: "3음 대신 4음을 넣은 코드입니다. 다음에 같은 근음의 메이저 코드로 풀리는 경우가 많아서 도입부나 전환에 쓰입니다.",
  },
  {
    id: "7sus4", suffix: "7sus4", name: "7 서스 4", intervals: [[1, 0], [4, 5], [5, 7], [7, 10]],
    feel: "떠 있다가 풀리는 소리",
    usage: "sus4 코드에 단7도를 더한 코드입니다. G7sus4 → G7 → C처럼 도미넌트 7 앞에서 긴장을 한 번 더 미뤄 주며, 팝과 가스펠, 퓨전 재즈에서 많이 쓰입니다.",
  },
  {
    id: "6", suffix: "6", name: "6 코드", intervals: [...MAJ, [6, 9]],
    feel: "편안하고 고전적인 소리",
    usage: "메이저 화음에 장6도를 더한 코드입니다. 맑고 안정적이어서 옛 팝이나 재즈의 마무리 코드로 쓰입니다.",
  },
  {
    id: "m6", suffix: "m6", name: "마이너 6", intervals: [...MIN, [6, 9]],
    feel: "쓸쓸하고 세련된 소리",
    usage: "마이너 화음에 장6도를 더한 코드입니다. 보사노바와 재즈, 탱고에서 단조의 으뜸 코드로 즐겨 쓰입니다. 구성음이 하프 디미니시와 같아서 Cm6는 Am7♭5/C로 부르기도 합니다.",
  },
  {
    id: "add9", suffix: "add9", name: "애드 9", intervals: [...MAJ, [9, 14]],
    feel: "반짝이고 넓은 소리",
    usage: "메이저 화음에 9음을 더한 코드입니다. 7음 없이 화려한 느낌만 더해서 팝, 뉴에이지에서 인기가 많습니다.",
  },
  {
    id: "9", suffix: "9", name: "도미넌트 9", intervals: [...MAJ, [7, 10], [9, 14]],
    feel: "풍성하고 그루브 있는 소리",
    usage: "도미넌트 7 코드에 9음을 더한 코드입니다. 펑크, 블루스, 재즈에서 V7 대신 자주 쓰이며, 다섯 음이라 보통 왼손이 근음을 맡고 오른손이 나머지를 나눠 칩니다.",
  },
];

export const findType = (id: string | null) =>
  chordTypes.find((t) => t.id === id) ?? chordTypes[0];

const intervalNames: Record<number, string> = {
  0: "근음", 2: "장2도", 3: "단3도", 4: "장3도", 5: "완전4도", 6: "감5도",
  7: "완전5도", 8: "증5도", 9: "장6도", 10: "단7도", 11: "장7도", 14: "장9도",
};

/** 근음에서 (degree, semitones)만큼 떨어진 음의 이름과 반음 위치 */
function spell(root: Spelling, [degree, semitones]: Interval) {
  const li = (root.letter + degree - 1) % 7;
  const pc = (rootPc(root) + semitones) % 12;
  let acc = (pc - letterPc[li] + 12) % 12;
  if (acc > 6) acc -= 12;
  return letters[li] + accSymbol[acc];
}

export type ChordNote = { midi: number; name: string; interval: string };

export type Chord = {
  symbol: string;
  /** 전위일 때 "C/E" 형태 */
  display: string;
  type: ChordType;
  notes: ChordNote[];
};

/** 화면 건반(C3~C6) 안에 들어오도록 근음의 MIDI 번호를 잡는다 */
const baseMidi = (pc: number) => (pc >= 6 ? 48 + pc : 60 + pc);

export function buildChord(root: Spelling, type: ChordType, inversion: number): Chord {
  const base = baseMidi(rootPc(root));
  const inv = Math.min(Math.max(inversion, 0), type.intervals.length - 1);
  const notes = type.intervals
    .map((iv, i) => ({
      midi: base + iv[1] + (i < inv ? 12 : 0),
      name: spell(root, iv),
      // dim7의 7음은 반음 9개지만 장6도가 아니라 감7도다
      interval: iv[0] === 7 && iv[1] === 9 ? "감7도" : intervalNames[iv[1]],
    }))
    .sort((a, b) => a.midi - b.midi);
  // 9코드처럼 넓은 화음의 높은 전위가 화면 건반(C6)을 넘으면 한 옥타브 내려 그린다
  if (notes[notes.length - 1].midi > 84) notes.forEach((n) => (n.midi -= 12));
  const symbol = spellingName(root) + type.suffix;
  return {
    symbol,
    display: inv ? `${symbol}/${notes[0].name}` : symbol,
    type,
    notes,
  };
}

export const inversionLabels = ["원위치", "1전위", "2전위", "3전위", "4전위"];

/** 근음에서 (degree, semitones)만큼 떨어진 음 위에 suffix를 붙인 코드 이름 */
const nameAt = (root: Spelling, iv: Interval, suffix: string) => spell(root, iv) + suffix;

export type Progression = { label: string; chords: string[] };

/** 이 코드가 쓰이는 대표 진행. 메이저, 마이너, 도미넌트 7만 제공한다 */
export function progressionsFor(root: Spelling, type: ChordType): Progression[] {
  const at = (iv: Interval, suffix: string) => nameAt(root, iv, suffix);
  const me = spellingName(root);
  switch (type.id) {
    case "maj":
      return [
        { label: "I – V – vi – IV (팝에서 가장 흔한 진행)", chords: [me, at([5, 7], ""), at([6, 9], "m"), at([4, 5], "")] },
        { label: "I – IV – V (기본 3화음 진행)", chords: [me, at([4, 5], ""), at([5, 7], "")] },
        { label: "ii – V – I (재즈의 기본 진행)", chords: [at([2, 2], "m7"), at([5, 7], "7"), me + "maj7"] },
      ];
    case "m":
      return [
        { label: "i – VI – III – VII (단조 팝 진행)", chords: [me + "m", at([6, 8], ""), at([3, 3], ""), at([7, 10], "")] },
        { label: "i – iv – V (단조의 기본 진행)", chords: [me + "m", at([4, 5], "m"), at([5, 7], "")] },
      ];
    case "7":
      return [
        { label: "V7 – I (끝맺음)", chords: [me + "7", at([4, 5], "")] },
        { label: "I7 – IV7 – V7 (12마디 블루스의 뼈대)", chords: [me + "7", at([4, 5], "7"), at([5, 7], "7")] },
      ];
    default:
      return [];
  }
}

// ── 누른 음으로 코드 이름 찾기 ──

const intervalFullNames = [
  "완전1도", "단2도", "장2도", "단3도", "장3도", "완전4도",
  "증4도(감5도)", "완전5도", "단6도", "장6도", "단7도", "장7도",
];

/** 이 단조 계열 코드는 D♭·A♭보다 C♯·G♯로 더 많이 부른다 (C♯m, G♯m) */
const sharpMinorTypes = new Set(["m", "m6", "m7", "mMaj7", "m7b5", "dim", "dim7"]);

export type ChordMatch = {
  /** 전위를 포함한 이름 (예: "C/E") */
  display: string;
  typeName: string;
  /** /chords 주소에 쓰는 값 */
  rootToken: string;
  typeId: string;
  inversion: number;
};

export type Identified =
  | { kind: "chord"; matches: ChordMatch[] }
  | { kind: "interval"; name: string }
  | { kind: "unknown" };

/**
 * 누른 음(MIDI 번호)들이 어떤 코드인지 찾는다. 음이 2개 미만이면 null.
 * 같은 음으로 여러 이름이 가능하면(C6 = Am7/C) 가장 낮은 음이 근음인 이름을 앞에 둔다.
 */
export function identifyChord(midis: Iterable<number>): Identified | null {
  const sorted = [...new Set(midis)].sort((a, b) => a - b);
  const pcs = new Set(sorted.map((m) => m % 12));
  if (pcs.size < 2) return null;
  const bassPc = sorted[0] % 12;

  if (pcs.size === 2) {
    const other = [...pcs].find((p) => p !== bassPc)!;
    return { kind: "interval", name: intervalFullNames[(other - bassPc + 12) % 12] };
  }

  const matches: ChordMatch[] = [];
  for (const r of roots) {
    if (!pcs.has(r.pc)) continue;
    for (const type of chordTypes) {
      const tpcs = type.intervals.map((iv) => (r.pc + iv[1]) % 12);
      if (tpcs.length !== pcs.size || !tpcs.every((p) => pcs.has(p))) continue;
      const root = r.alt && sharpMinorTypes.has(type.id) && (r.pc === 1 || r.pc === 8) ? r.alt : r.main;
      const inversion = tpcs.indexOf(bassPc);
      const symbol = spellingName(root) + type.suffix;
      matches.push({
        display: inversion ? `${symbol}/${spell(root, type.intervals[inversion])}` : symbol,
        typeName: type.name,
        rootToken: rootToken(root),
        typeId: type.id,
        inversion,
      });
    }
  }
  if (matches.length === 0) return { kind: "unknown" };
  matches.sort((a, b) => (a.inversion === 0 ? 0 : 1) - (b.inversion === 0 ? 0 : 1));
  return { kind: "chord", matches };
}

/** 찾은 코드를 코드 찾기 페이지 주소로 */
export const chordHref = (m: ChordMatch) =>
  `/chords?root=${encodeURIComponent(m.rootToken)}&type=${m.typeId}${m.inversion ? `&inv=${m.inversion}` : ""}`;

/**
 * 실제 구성음(낮은 음부터) 사이의 간격으로 기본 운지를 정한다.
 * 전위하면 간격이 바뀌므로 운지도 함께 바뀐다.
 * - 3화음: 위(왼손은 아래) 간격이 4도 이상이면 가운데를 2번, 2도면 4번, 그 밖엔 3번
 *   → 원위치 1-3-5 / 1전위 1-2-5 / 2전위 오른손 1-3-5·왼손 5-2-1
 * - 4화음: 붙어 있는 두 음(2도)이 맨 위(왼손은 맨 아래)에 있으면 4번 손가락을 쓴다
 */
export function fingering(notes: readonly ChordNote[]): { right: string; left: string; note?: string } {
  const midi = notes.map((n) => n.midi).sort((a, b) => a - b);
  const gaps = midi.slice(1).map((m, i) => m - midi[i]);
  const top = gaps[gaps.length - 1];
  const bottom = gaps[0];
  const join = (f: number[]) => f.join(" – ");

  if (midi.length === 3) {
    const mid = (gap: number) => (gap >= 5 ? 2 : gap <= 2 ? 4 : 3);
    return { right: join([1, mid(top), 5]), left: join([5, mid(bottom), 1]) };
  }
  if (midi.length >= 5) {
    return {
      right: join([1, 2, 3, 4, 5]),
      left: join([5, 4, 3, 2, 1]),
      note: "다섯 음은 한 손에 넓게 걸치므로, 보통 왼손이 근음을 치고 오른손이 나머지 네 음을 나눠 칩니다.",
    };
  }
  return {
    right: join(top <= 2 ? [1, 2, 4, 5] : [1, 2, 3, 5]),
    left: join(bottom <= 2 ? [5, 4, 2, 1] : [5, 3, 2, 1]),
  };
}
