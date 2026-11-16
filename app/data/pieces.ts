export type Difficulty = "초급" | "중급" | "고급";

export type Piece = {
  rank: number;
  slug: string;
  title: string;
  koreanTitle: string;
  composer: string;
  year: string;
  era: string;
  duration: string;
  difficulty: Difficulty;
  note: string;
};

export const pieces: Piece[] = [
  {
    rank: 1,
    slug: "fur-elise",
    title: "Für Elise",
    koreanTitle: "엘리제를 위하여",
    composer: "Ludwig van Beethoven",
    year: "1810",
    era: "고전주의",
    duration: "3:00",
    difficulty: "초급",
    note: "짧지만 가장 친근한 피아노 명곡으로 널리 사랑받습니다.",
  },
  {
    rank: 2,
    slug: "moonlight-sonata",
    title: "Moonlight Sonata",
    koreanTitle: "월광 소나타",
    composer: "Ludwig van Beethoven",
    year: "1801",
    era: "고전주의",
    duration: "6:00",
    difficulty: "중급",
    note: "서정적인 선율과 감성적인 분위기로 전 세계적인 인기를 끌었습니다.",
  },
  {
    rank: 3,
    slug: "clair-de-lune",
    title: "Clair de Lune",
    koreanTitle: "달빛",
    composer: "Claude Debussy",
    year: "1905",
    era: "인상주의",
    duration: "5:00",
    difficulty: "중급",
    note: "꿈같은 색채와 부드러운 화음이 특징인 대표적인 현대적 피아노곡입니다.",
  },
  {
    rank: 4,
    slug: "hungarian-rhapsody-no-2",
    title: "Hungarian Rhapsody No. 2",
    koreanTitle: "헝가리 광시곡 2번",
    composer: "Franz Liszt",
    year: "1847",
    era: "낭만주의",
    duration: "10:00",
    difficulty: "고급",
    note: "강렬한 에너지와 화려한 연주 기교로 유명합니다.",
  },
  {
    rank: 5,
    slug: "river-flows-in-you",
    title: "River Flows in You",
    koreanTitle: "강물처럼 흐르는 당신",
    composer: "Yiruma",
    year: "2001",
    era: "현대",
    duration: "3:10",
    difficulty: "초급",
    note: "현대 감성 피아노곡 중 가장 인기 있는 곡으로 사랑받고 있습니다.",
  },
];

export const composers = [
  {
    name: "Ludwig van Beethoven",
    life: "1770 – 1827",
    country: "독일",
    bio: "고전주의에서 낭만주의로 넘어가는 다리를 놓은 거장. 32개의 피아노 소나타를 남겼습니다.",
  },
  {
    name: "Claude Debussy",
    life: "1862 – 1918",
    country: "프랑스",
    bio: "빛과 색채를 소리로 표현한 인상주의 음악의 창시자로 불립니다.",
  },
  {
    name: "Franz Liszt",
    life: "1811 – 1886",
    country: "헝가리",
    bio: "당대 최고의 비르투오소 피아니스트. 현대 피아노 리사이틀의 형식을 만들었습니다.",
  },
  {
    name: "Yiruma",
    life: "1978 –",
    country: "대한민국",
    bio: "서정적이고 따뜻한 선율로 전 세계에서 사랑받는 한국의 피아니스트이자 작곡가입니다.",
  },
];

export function listenUrl(piece: Piece) {
  const query = encodeURIComponent(`${piece.title} ${piece.composer} piano`);
  return `https://www.youtube.com/results?search_query=${query}`;
}
