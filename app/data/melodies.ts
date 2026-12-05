// 명곡 모드: 저작권이 끝난 곡의 멜로디(오른손)를 소절 단위로 나눠 둔다.
// 표기: "음이름/박" — 박은 4분음표 = 1 (생략하면 1). 예: "D#5/.25" = 16분음표 레♯
import { noteFromName, type Clef, type Note } from "../lib/sightReading";

export type SongNote = Note & { beats: number };

export type Song = {
  slug: string;
  title: string;
  composer: string;
  level: "초급" | "중급" | "고급";
  /** 4분음표 기준 빠르기 */
  bpm: number;
  /** 곡 해설 페이지가 있으면 그 slug */
  pieceSlug?: string;
  phrases: SongNote[][];
};

type SongSource = Omit<Song, "phrases"> & { clef?: Clef; phrases: string[] };

function parsePhrase(clef: Clef, phrase: string): SongNote[] {
  return phrase
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [name, beats] = token.split("/");
      return { ...noteFromName(clef, name), beats: beats ? Number(beats) : 1 };
    });
}

const sources: SongSource[] = [
  {
    slug: "twinkle",
    title: "작은 별",
    composer: "프랑스 민요 · 모차르트 변주곡 주제",
    level: "초급",
    bpm: 100,
    phrases: [
      "C4 C4 G4 G4 A4 A4 G4/2",
      "F4 F4 E4 E4 D4 D4 C4/2",
      "G4 G4 F4 F4 E4 E4 D4/2",
      "G4 G4 F4 F4 E4 E4 D4/2",
      "C4 C4 G4 G4 A4 A4 G4/2",
      "F4 F4 E4 E4 D4 D4 C4/2",
    ],
  },
  {
    slug: "ode-to-joy",
    title: "환희의 송가",
    composer: "베토벤 · 교향곡 9번",
    level: "초급",
    bpm: 108,
    phrases: [
      "E4 E4 F4 G4 G4 F4 E4 D4",
      "C4 C4 D4 E4 E4/1.5 D4/.5 D4/2",
      "E4 E4 F4 G4 G4 F4 E4 D4",
      "C4 C4 D4 E4 D4/1.5 C4/.5 C4/2",
      "D4 D4 E4 C4 D4 E4/.5 F4/.5 E4 C4",
      "D4 E4/.5 F4/.5 E4 D4 C4 D4 G3/2",
      "E4 E4 F4 G4 G4 F4 E4 D4",
      "C4 C4 D4 E4 D4/1.5 C4/.5 C4/2",
    ],
  },
  {
    slug: "happy-birthday",
    title: "생일 축하 노래",
    composer: "힐 자매 · Good Morning to All",
    level: "초급",
    bpm: 96,
    phrases: [
      "G4/.75 G4/.25 A4 G4 C5 B4/2",
      "G4/.75 G4/.25 A4 G4 D5 C5/2",
      "G4/.75 G4/.25 G5 E5 C5 B4 A4/2",
      "F5/.75 F5/.25 E5 C5 D5 C5/2",
    ],
  },
  {
    slug: "jingle-bells",
    title: "징글벨",
    composer: "제임스 피어폰트",
    level: "초급",
    bpm: 132,
    phrases: [
      "E4 E4 E4/2 E4 E4 E4/2",
      "E4 G4 C4/1.5 D4/.5 E4/4",
      "F4 F4 F4/1.5 F4/.5 F4 E4 E4 E4/.5 E4/.5",
      "E4 D4 D4 E4 D4/2 G4/2",
      "E4 E4 E4/2 E4 E4 E4/2",
      "E4 G4 C4/1.5 D4/.5 E4/4",
      "F4 F4 F4/1.5 F4/.5 F4 E4 E4 E4/.5 E4/.5",
      "G4 G4 F4 D4 C4/4",
    ],
  },
  {
    slug: "minuet-in-g",
    title: "미뉴에트 G장조",
    composer: "페촐트 · 안나 막달레나 바흐를 위한 음악 노트",
    level: "중급",
    bpm: 112,
    phrases: [
      "D5 G4/.5 A4/.5 B4/.5 C5/.5 D5 G4 G4",
      "E5 C5/.5 D5/.5 E5/.5 F#5/.5 G5 G4 G4",
      "C5 D5/.5 C5/.5 B4/.5 A4/.5 B4 C5/.5 B4/.5 A4/.5 G4/.5",
      "F#4 G4/.5 A4/.5 B4/.5 G4/.5 A4/3",
      "D5 G4/.5 A4/.5 B4/.5 C5/.5 D5 G4 G4",
      "E5 C5/.5 D5/.5 E5/.5 F#5/.5 G5 G4 G4",
      "C5 D5/.5 C5/.5 B4/.5 A4/.5 B4 C5/.5 B4/.5 A4/.5 G4/.5",
      "A4 B4/.5 A4/.5 G4/.5 F#4/.5 G4/3",
    ],
  },
  {
    slug: "canon",
    title: "캐논",
    composer: "파헬벨",
    level: "중급",
    bpm: 66,
    phrases: [
      "F#5/2 E5/2 D5/2 C#5/2 B4/2 A4/2 B4/2 C#5/2",
      "D5/2 C#5/2 B4/2 A4/2 G4/2 F#4/2 G4/2 E4/2",
      "D4 F#4 A4 G4 F#4 D4 F#4 E4",
      "D4 B3 D4 A4 G4 B4 A4 G4/2",
    ],
  },
  {
    slug: "fur-elise",
    title: "엘리제를 위하여",
    composer: "베토벤",
    level: "중급",
    bpm: 60,
    pieceSlug: "fur-elise",
    phrases: [
      "E5/.25 D#5/.25 E5/.25 D#5/.25 E5/.25 B4/.25 D5/.25 C5/.25",
      "A4/.75 C4/.25 E4/.25 A4/.25 B4/.75",
      "E4/.25 G#4/.25 B4/.25 C5/.75 E4/.25",
      "E5/.25 D#5/.25 E5/.25 D#5/.25 E5/.25 B4/.25 D5/.25 C5/.25",
      "A4/.75 C4/.25 E4/.25 A4/.25 B4/.75",
      "E4/.25 C5/.25 B4/.25 A4/.5 B4/.25 C5/.25 D5/.25",
      "E5/.75 G4/.25 F5/.25 E5/.25 D5/.75 F4/.25",
      "E5/.25 D5/.25 C5/.75 E4/.25 D5/.25 C5/.25",
      "B4/.75 E4/.25 E5/.25 D#5/.25",
      "E5/.25 D#5/.25 E5/.25 B4/.25 D5/.25 C5/.25",
      "A4/.75 C4/.25 E4/.25 A4/.25 B4/.75",
      "E4/.25 C5/.25 B4/.25 A4/1.5",
    ],
  },
  {
    slug: "turkish-march",
    title: "터키 행진곡",
    composer: "모차르트",
    level: "고급",
    bpm: 112,
    pieceSlug: "turkish-march",
    phrases: [
      "B4/.25 A4/.25 G#4/.25 A4/.25 C5/1",
      "D5/.25 C5/.25 B4/.25 C5/.25 E5/1",
      "F5/.25 E5/.25 D#5/.25 E5/.25 B5/.25 A5/.25 G#5/.25 A5/.25",
      "B5/.25 A5/.25 G#5/.25 A5/.25 C6/2",
    ],
  },
];

export const songs: Song[] = sources.map(({ clef = "treble", phrases, ...rest }) => ({
  ...rest,
  phrases: phrases.map((p) => parsePhrase(clef, p)),
}));

export const findSong = (slug: string) => songs.find((s) => s.slug === slug) ?? songs[0];
