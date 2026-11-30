"use client";

import { useSyncExternalStore } from "react";

/** 곡 등록 창에서 고르는 기본 장르. 이 밖의 장르는 직접 입력할 수 있다 */
export const genres = [
  "클래식",
  "뉴에이지",
  "OST",
  "K-POP",
  "J-POP",
  "재즈",
  "교본/연습곡",
  "기타",
] as const;
/** 기본 장르 또는 사용자가 직접 입력한 장르 */
export type Genre = string;

/** 곡 소개(pieces)의 장르 이름을 연습 노트 장르로 바꾼다 */
export const toNoteGenre = (g: string) => (g === "애니 OST" ? "OST" : g);

export const isPresetGenre =(g: string) => (genres as readonly string[]).includes(g);

/** 장르 정렬: 기본 장르는 목록 순서대로, 직접 입력한 장르는 그 뒤에 가나다순 */
export function compareGenres(a: string, b: string) {
  const ia = (genres as readonly string[]).indexOf(a);
  const ib = (genres as readonly string[]).indexOf(b);
  if (ia !== -1 || ib !== -1) return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib);
  return a.localeCompare(b, "ko");
}

/** 곡 목록에 실제로 있는 장르와 곡 수 */
export function genreCounts(songs: Song[]) {
  const map = new Map<string, number>();
  for (const s of songs) map.set(s.genre, (map.get(s.genre) ?? 0) + 1);
  return [...map].sort(([a], [b]) => compareGenres(a, b));
}

export const levels = ["초급", "중급", "고급"] as const;
export type Level = (typeof levels)[number];

/** 곡 진행 단계. 사용자가 고르지 않고 구간 완료·템포 진행률에서 계산한다 (songProgress) */
export const statuses = ["시작 전", "익히는 중", "다듬는 중", "완성"] as const;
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
  /** 구간·목표 템포로 판단할 수 없는 곡을 직접 '완성'으로 표시했는지 */
  completed?: boolean;
  /** 목표 템포 (BPM) */
  targetBpm?: number;
  /** 따로 연습할 어려운 구간 */
  sections?: Section[];
};

export const sectionStates = ["todo", "doing", "done"] as const;
export type SectionState = (typeof sectionStates)[number];
export const sectionStateStyle: Record<SectionState, { icon: string; label: string; chip: string }> = {
  todo: { icon: "○", label: "시작 전", chip: "bg-mist text-ink/60 ring-line" },
  doing: { icon: "◔", label: "연습 중", chip: "bg-amber-50 text-amber-800 ring-amber-200" },
  done: { icon: "●", label: "완료", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
};

export type Section = {
  id: string;
  range: string; // 예: "17~24마디"
  note: string; // 예: "양손 교차"
  state: SectionState;
};

export type Session = {
  id: string;
  songId: string;
  date: string; // YYYY-MM-DD (로컬 날짜)
  minutes: number;
  memo: string;
  bpm?: number;
  sectionId?: string;
  rating?: number; // 1~5
};

/** 진행 중인 연습. 저장해 두므로 페이지를 옮기거나 새로고침해도 이어진다 */
export type ActiveTimer = {
  songId: string;
  sectionId?: string;
  bpm?: number;
  /** 재생 중이면 마지막으로 시작한 시각(ms), 일시정지면 null */
  startedAt: number | null;
  /** 일시정지 전까지 쌓인 시간(ms) */
  accumulated: number;
};

type State = {
  songs: Song[];
  sessions: Session[];
  timer?: ActiveTimer | null;
  /** 연습 노트 첫 화면의 사용 안내를 닫았는지 */
  guideHidden?: boolean;
};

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
  },
];

const KEY = "pianissimo:v1";
const serverState: State = { songs: seedSongs, sessions: [], timer: null };
let state: State | null = null;
const listeners = new Set<() => void>();

/** 예전에는 곡 상태를 직접 골랐다. 직접 '마스터 완료'로 고른 곡만 완성 표시로 옮긴다 */
type LegacySong = Song & { status?: string };
function migrate(s: State): State {
  if (!s.songs.some((song) => "status" in song)) return s;
  return {
    ...s,
    songs: s.songs.map((song) => {
      const { status, ...rest } = song as LegacySong;
      // 예시 곡의 '마스터 완료'는 처음부터 들어 있던 값이라 옮기지 않는다
      return status === "마스터 완료" && !sampleSongIds.has(song.id)
        ? { ...rest, completed: true }
        : rest;
    }),
  };
}

function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? migrate(JSON.parse(raw) as State) : serverState;
  } catch {
    state = serverState;
  }
  return state;
}

function setState(update: (s: State) => State) {
  state = update(load());
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 저장 공간이 없거나 막혀 있어도 이번 화면에서는 계속 쓸 수 있게 둔다
  }
  listeners.forEach((l) => l());
}

// 다른 탭에서 바꾼 내용을 받아 와서 서로 덮어쓰지 않게 한다
function onStorage(e: StorageEvent) {
  if (e.key !== KEY) return;
  state = null;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function useStore() {
  return useSyncExternalStore(subscribe, load, () => serverState);
}

export const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const mapSong = (s: State, id: string, fn: (song: Song) => Song): State => ({
  ...s,
  songs: s.songs.map((song) => (song.id === id ? fn(song) : song)),
});

/** 이보다 짧게 진행된 연습은 다른 곡으로 바꿀 때 그냥 버린다 */
const REPLACEABLE_MS = 60_000;

export const actions = {
  addSong: (song: Omit<Song, "id">) => {
    const id = newId();
    setState((s) => ({ ...s, songs: [{ ...song, id }, ...s.songs] }));
    return id;
  },
  updateSong: (id: string, patch: Partial<Song>) =>
    setState((s) => mapSong(s, id, (song) => ({ ...song, ...patch }))),
  removeSong: (id: string) =>
    setState((s) => ({
      ...s,
      songs: s.songs.filter((song) => song.id !== id),
      sessions: s.sessions.filter((x) => x.songId !== id),
      timer: s.timer?.songId === id ? null : s.timer,
    })),

  addSection: (songId: string, section: Omit<Section, "id" | "state">) =>
    setState((s) =>
      mapSong(s, songId, (song) => ({
        ...song,
        sections: [...(song.sections ?? []), { ...section, id: newId(), state: "todo" }],
      })),
    ),
  updateSection: (songId: string, sectionId: string, patch: Partial<Section>) =>
    setState((s) =>
      mapSong(s, songId, (song) => ({
        ...song,
        sections: song.sections?.map((x) => (x.id === sectionId ? { ...x, ...patch } : x)),
      })),
    ),
  removeSection: (songId: string, sectionId: string) =>
    setState((s) =>
      mapSong(s, songId, (song) => ({
        ...song,
        sections: song.sections?.filter((x) => x.id !== sectionId),
      })),
    ),

  addSession: (session: Omit<Session, "id">) =>
    setState((s) => ({
      ...s,
      sessions: [{ ...session, id: newId() }, ...s.sessions],
    })),
  updateSession: (id: string, patch: Partial<Session>) =>
    setState((s) => ({
      ...s,
      sessions: s.sessions.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    })),
  removeSession: (id: string) =>
    setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) })),

  /**
   * 연습을 시작한다. 다른 곡의 연습이 1분 넘게 진행 중이면 시작하지 않고 false를 돌려준다.
   * 같은 곡이면 구간만 바꾼다.
   */
  startPractice: (songId: string, sectionId?: string): boolean => {
    const cur = load().timer;
    if (cur && cur.songId === songId) {
      if (sectionId) actions.updateTimer({ sectionId });
      return true;
    }
    if (cur && timerElapsed(cur, Date.now()) >= REPLACEABLE_MS) return false;
    const s = load();
    setState((st) => ({
      ...st,
      timer: {
        songId,
        sectionId,
        bpm: lastBpm(s.sessions, songId, sectionId),
        startedAt: Date.now(),
        accumulated: 0,
      },
    }));
    return true;
  },
  updateTimer: (patch: Partial<Pick<ActiveTimer, "sectionId" | "bpm">>) =>
    setState((s) => (s.timer ? { ...s, timer: { ...s.timer, ...patch } } : s)),
  pauseTimer: () =>
    setState((s) => {
      const t = s.timer;
      if (!t || t.startedAt === null) return s;
      return { ...s, timer: { ...t, accumulated: timerElapsed(t, Date.now()), startedAt: null } };
    }),
  resumeTimer: () =>
    setState((s) =>
      s.timer && s.timer.startedAt === null
        ? { ...s, timer: { ...s.timer, startedAt: Date.now() } }
        : s,
    ),
  cancelTimer: () => setState((s) => ({ ...s, timer: null })),
  /** 연습을 끝내고 기록으로 남긴다 */
  finishTimer: (session: Omit<Session, "id" | "songId" | "date">) =>
    setState((s) => {
      if (!s.timer) return s;
      return {
        ...s,
        timer: null,
        sessions: [
          { ...session, id: newId(), songId: s.timer.songId, date: dateKey(new Date()) },
          ...s.sessions,
        ],
      };
    }),

  hideGuide: () => setState((s) => ({ ...s, guideHidden: true })),

  /** 처음 들어 있던 예시 곡 중 연습 기록이 없는 곡만 지운다 */
  removeUnusedSampleSongs: () =>
    setState((s) => {
      const practiced = new Set(s.sessions.map((x) => x.songId));
      return {
        ...s,
        songs: s.songs.filter((song) => !sampleSongIds.has(song.id) || practiced.has(song.id)),
      };
    }),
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

export function timerElapsed(t: ActiveTimer, now: number) {
  return t.accumulated + (t.startedAt === null ? 0 : Math.max(0, now - t.startedAt));
}

/** 가장 최근 기록의 템포. 구간을 주면 그 구간 기록을 먼저 찾는다 */
export function lastBpm(sessions: Session[], songId: string, sectionId?: string) {
  const mine = sessionsByRecent(sessions.filter((s) => s.songId === songId && s.bpm));
  return (sectionId && mine.find((s) => s.sectionId === sectionId)?.bpm) || mine[0]?.bpm;
}

/** 날짜 최신순. 같은 날은 나중에 남긴 기록이 먼저 (저장 순서 유지) */
export function sessionsByRecent(sessions: Session[]) {
  return [...sessions].sort((a, b) => b.date.localeCompare(a.date));
}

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

/** 처음 방문할 때 들어 있는 예시 곡 id */
export const sampleSongIds: ReadonlySet<string> = new Set(seedSongs.map((s) => s.id));

export type SongStat = {
  minutes: number;
  count: number;
  first: string;
  last: string;
  /** 가장 최근에 기록한 템포 */
  bpm?: number;
};

/** 곡별 누적 연습 시간, 횟수, 처음·마지막 연습 날짜, 최근 템포 */
export function songStats(sessions: Session[]) {
  const map = new Map<string, SongStat>();
  for (const s of sessionsByRecent(sessions)) {
    const cur = map.get(s.songId);
    if (!cur) {
      map.set(s.songId, { minutes: s.minutes, count: 1, first: s.date, last: s.date, bpm: s.bpm });
    } else {
      map.set(s.songId, {
        minutes: cur.minutes + s.minutes,
        count: cur.count + 1,
        first: s.date,
        last: cur.last,
        bpm: cur.bpm ?? s.bpm,
      });
    }
  }
  return map;
}

/** 오늘(아직 안 했으면 어제)부터 거슬러 올라간 연속 연습 일수 */
export function practiceStreak(sessions: Session[]) {
  const days = new Set(sessions.filter((s) => s.minutes > 0).map((s) => s.date));
  const d = new Date();
  if (!days.has(dateKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (days.has(dateKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** "오늘", "어제", "3일 전" */
export function relativeDay(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const today = new Date();
  const diff = Math.round(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() -
      new Date(y, m - 1, d).getTime()) /
      86_400_000,
  );
  if (diff <= 0) return "오늘";
  if (diff === 1) return "어제";
  return `${diff}일 전`;
}

/** 최근 연습한 곡 → 없으면 아직 완성하지 않은 첫 곡 */
export function nextSongToPractice(songs: Song[], sessions: Session[]) {
  const ids = new Set(songs.map((s) => s.id));
  const recent = sessionsByRecent(sessions.filter((s) => ids.has(s.songId)))[0];
  if (recent) return songs.find((s) => s.id === recent.songId);
  return songs.find((s) => songProgress(s).status !== "완성") ?? songs[0];
}

export const noteHref = (songId: string) => `/notes/${encodeURIComponent(songId)}`;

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

export const statusStyle: Record<Status, { dot: string; chip: string; bar: string }> = {
  "시작 전": { dot: "bg-ink/25", chip: "bg-mist text-ink/60 ring-line", bar: "bg-ink/25" },
  "익히는 중": { dot: "bg-amber-500", chip: "bg-amber-50 text-amber-800 ring-amber-200", bar: "bg-amber-500" },
  "다듬는 중": { dot: "bg-sky-500", chip: "bg-sky-50 text-sky-800 ring-sky-200", bar: "bg-sky-500" },
  완성: { dot: "bg-emerald-600", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200", bar: "bg-emerald-600" },
};

export type SongProgress = {
  status: Status;
  /** 0~100. 구간도 목표 템포도 없으면 undefined */
  percent?: number;
  /** 구간 완료율 (0~1). 구간이 없으면 undefined */
  sections?: { done: number; total: number };
  /** 템포 진행률 재료. 목표 템포와 최근 템포가 모두 있을 때만 */
  tempo?: { bpm: number; target: number };
  /** 구간·템포가 모두 채워져 저절로 완성된 곡인지 (직접 표시한 완성과 구분) */
  autoComplete: boolean;
};

/**
 * 곡 진행 상태 계산.
 * 진행률 = 구간 완료율과 템포 진행률(최근 BPM ÷ 목표 BPM)의 평균. 둘 중 있는 것만 쓴다.
 * 시작 전: 기록·진행 없음 / 익히는 중: 50% 미만 / 다듬는 중: 50% 이상 / 완성: 100% 또는 직접 표시
 */
export function songProgress(song: Song, stat?: SongStat): SongProgress {
  const list = song.sections ?? [];
  const sections = list.length
    ? { done: list.filter((x) => x.state === "done").length, total: list.length }
    : undefined;
  const tempo =
    song.targetBpm && stat?.bpm ? { bpm: stat.bpm, target: song.targetBpm } : undefined;

  const parts: number[] = [];
  if (sections) parts.push(sections.done / sections.total);
  if (tempo) parts.push(Math.min(1, tempo.bpm / tempo.target));
  const percent = parts.length
    ? Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100)
    : undefined;

  const autoComplete = percent === 100;
  const status: Status =
    autoComplete || song.completed
      ? "완성"
      : !stat && !percent
        ? "시작 전"
        : (percent ?? 0) >= 50
          ? "다듬는 중"
          : "익히는 중";
  return { status, percent, sections, tempo, autoComplete };
}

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

/** 경과 시간(ms) → "12:05" 또는 "1:02:05" */
export function formatClock(ms: number) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** "2026-11-06" → "11월 6일 (금)" */
export function formatDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const week = ["일", "월", "화", "수", "목", "금", "토"][date.getDay()];
  return `${m}월 ${d}일 (${week})`;
}

export function sectionLabel(song: Song | undefined, sectionId?: string) {
  if (!sectionId) return undefined;
  const sec = song?.sections?.find((x) => x.id === sectionId);
  return sec ? sec.range || sec.note : "삭제된 구간";
}
