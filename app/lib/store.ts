"use client";

import { useSyncExternalStore } from "react";

export const genres = ["뉴에이지", "OST", "클래식"] as const;
export type Genre = (typeof genres)[number];

export const levels = ["초급", "중급", "고급"] as const;
export type Level = (typeof levels)[number];

export const statuses = ["연습 중", "부분 암기", "마스터 완료"] as const;
export type Status = (typeof statuses)[number];

export type Song = {
  id: string;
  title: string;
  composer: string;
  genre: Genre;
  level: Level;
  features: string;
  tips: string;
  sheetUrl: string;
  status: Status;
};

export type Session = {
  id: string;
  songId: string;
  date: string; // YYYY-MM-DD (로컬 날짜)
  minutes: number;
  memo: string;
};

type State = { songs: Song[]; sessions: Session[] };

const seedSongs: Song[] = [
  {
    id: "secret",
    title: "Secret",
    composer: "Jay Chou (말할 수 없는 비밀 OST)",
    genre: "OST",
    level: "고급",
    features: "영화 속 '피아노 배틀' 장면으로 유명한 곡. 빠른 아르페지오와 양손 교차가 많습니다.",
    tips: "처음엔 메트로놈 60으로 양손을 따로 연습하고, 오른손 16분음표 구간은 리듬 변형 연습이 효과적입니다.",
    sheetUrl: "",
    status: "연습 중",
  },
  {
    id: "flower-dance",
    title: "Flower Dance",
    composer: "DJ Okawari",
    genre: "뉴에이지",
    level: "중급",
    features: "경쾌한 왼손 반주 위에 반짝이는 오른손 멜로디가 흐르는 곡입니다.",
    tips: "왼손 도약 반주가 흔들리지 않도록 왼손만 먼저 외워 두면 훨씬 수월합니다.",
    sheetUrl: "",
    status: "부분 암기",
  },
  {
    id: "reminiscence",
    title: "Reminiscence",
    composer: "",
    genre: "뉴에이지",
    level: "중급",
    features: "잔잔하고 회상적인 분위기의 서정적인 곡입니다.",
    tips: "페달을 화성이 바뀌는 지점마다 깔끔하게 갈아 밟아 소리가 탁해지지 않게 하세요.",
    sheetUrl: "",
    status: "연습 중",
  },
  {
    id: "river-flows",
    title: "River Flows in You",
    composer: "Yiruma",
    genre: "뉴에이지",
    level: "초급",
    features: "반복되는 선율 패턴이 많아 입문자도 도전하기 좋은 곡입니다.",
    tips: "멜로디 음을 반주보다 한 단계 크게 쳐서 노래하듯 들리게 연습하세요.",
    sheetUrl: "",
    status: "마스터 완료",
  },
  {
    id: "summer",
    title: "Summer",
    composer: "Joe Hisaishi (기쿠지로의 여름 OST)",
    genre: "OST",
    level: "중급",
    features: "밝고 통통 튀는 리듬감이 매력적인 여름 분위기의 곡입니다.",
    tips: "스타카토와 레가토의 대비를 확실하게 살리면 곡이 훨씬 생기 있게 들립니다.",
    sheetUrl: "",
    status: "연습 중",
  },
  {
    id: "clair-de-lune",
    title: "Clair de Lune",
    composer: "Claude Debussy",
    genre: "클래식",
    level: "고급",
    features: "인상주의 특유의 몽환적인 화성과 섬세한 셈여림이 특징입니다.",
    tips: "템포를 자유롭게 흔드는 루바토가 핵심. 녹음해서 들어보며 흐름을 다듬으세요.",
    sheetUrl: "",
    status: "연습 중",
  },
];

const KEY = "pianissimo:v1";
const serverState: State = { songs: seedSongs, sessions: [] };
let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? (JSON.parse(raw) as State) : serverState;
  } catch {
    state = serverState;
  }
  return state;
}

function setState(update: (s: State) => State) {
  state = update(load());
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore() {
  return useSyncExternalStore(subscribe, load, () => serverState);
}

export const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const actions = {
  addSong: (song: Omit<Song, "id">) =>
    setState((s) => ({ ...s, songs: [{ ...song, id: newId() }, ...s.songs] })),
  updateSong: (id: string, patch: Partial<Song>) =>
    setState((s) => ({
      ...s,
      songs: s.songs.map((song) => (song.id === id ? { ...song, ...patch } : song)),
    })),
  removeSong: (id: string) =>
    setState((s) => ({
      songs: s.songs.filter((song) => song.id !== id),
      sessions: s.sessions.filter((x) => x.songId !== id),
    })),
  addSession: (session: Omit<Session, "id">) =>
    setState((s) => ({
      ...s,
      sessions: [{ ...session, id: newId() }, ...s.sessions],
    })),
  removeSession: (id: string) =>
    setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) })),
  loadSampleSessions: () =>
    setState((s) => {
      const minutes = [25, 40, 0, 30, 55, 20, 0, 45, 35, 60, 15, 30, 50, 40];
      const sample: Session[] = [];
      minutes.forEach((m, i) => {
        if (!m || s.songs.length === 0) return;
        const song = s.songs[i % s.songs.length];
        sample.push({
          id: newId(),
          songId: song.id,
          date: dateKey(daysAgo(13 - i)),
          minutes: m,
          memo: "샘플 기록",
        });
      });
      return { ...s, sessions: [...sample, ...s.sessions] };
    }),
};

export function dateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

export function sheetLink(song: Song) {
  if (song.sheetUrl) return song.sheetUrl;
  const q = encodeURIComponent(`${song.title} ${song.composer} piano`.trim());
  return `https://musescore.com/sheetmusic?text=${q}`;
}

export function formatMinutes(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m}분`;
  return m ? `${h}시간 ${m}분` : `${h}시간`;
}

export const statusStyle: Record<Status, { dot: string; chip: string; icon: string }> = {
  "연습 중": { dot: "bg-amber-500", chip: "bg-amber-50 text-amber-800 ring-amber-200", icon: "◔" },
  "부분 암기": { dot: "bg-sky-500", chip: "bg-sky-50 text-sky-800 ring-sky-200", icon: "◑" },
  "마스터 완료": { dot: "bg-emerald-600", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200", icon: "●" },
};

export const levelStyle: Record<Level, string> = {
  초급: "bg-emerald-100 text-emerald-800",
  중급: "bg-amber-100 text-amber-800",
  고급: "bg-rose-100 text-rose-800",
};

const noopSubscribe = () => () => {};

/** 서버 렌더링 중에는 false, 브라우저에서 hydration이 끝나면 true */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
