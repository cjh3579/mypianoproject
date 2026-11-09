"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  actions,
  dateKey,
  formatMinutes,
  statuses,
  statusStyle,
  useHydrated,
  useStore,
  type Session,
  type Song,
} from "../lib/store";
import LoadingPanel from "../components/LoadingPanel";

const card =
  "rounded-2xl border border-line bg-white p-6 md:p-7";
const input =
  "w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";

export default function PracticeTracker() {
  if (!useHydrated()) return <LoadingPanel />;
  return <PracticeTrackerInner />;
}

function PracticeTrackerInner() {
  const { songs, sessions } = useStore();
  // 아카이브·홈의 '연습 시작'에서 넘어오면 ?song=<id>로 곡이 미리 선택된다
  const params = useSearchParams();
  const [songId, setSongId] = useState(() => params.get("song") ?? "");
  const selectedId = songs.some((s) => s.id === songId) ? songId : songs[0]?.id ?? "";
  const selected = songs.find((s) => s.id === selectedId);

  if (songs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line p-16 text-center text-ink/60">
        먼저{" "}
        <Link href="/archive" className="font-semibold text-forest underline">
          곡 아카이브
        </Link>
        에서 연습할 곡을 등록해 주세요.
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-8">
        <div className={card}>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink/60">
              연습할 곡
            </span>
            <select
              value={selectedId}
              onChange={(e) => setSongId(e.target.value)}
              className={input}
            >
              {songs.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.genre}] {s.title}
                </option>
              ))}
            </select>
          </label>
          {selected && <StatusPicker song={selected} />}
        </div>

        <Timer song={selected} />
        <ManualEntry songId={selectedId} />
      </div>

      <div className="space-y-8">
        <TodayLog songs={songs} sessions={sessions} />
        <RecentLog songs={songs} sessions={sessions} />
      </div>
    </div>
  );
}

function StatusPicker({ song }: { song: Song }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-semibold text-ink/60">진행 상태</p>
      <div className="grid grid-cols-3 gap-2">
        {statuses.map((st, i) => {
          const active = song.status === st;
          return (
            <button
              key={st}
              onClick={() => actions.updateSong(song.id, { status: st })}
              className={`rounded-xl px-2.5 py-3 text-left sm:px-3 text-sm transition-all ${
                active
                  ? `${statusStyle[st].chip} ring-2`
                  : "border border-line text-ink/50 hover:text-ink"
              }`}
            >
              <span className="block text-xs opacity-70">STEP {i + 1}</span>
              <span className="block text-xs font-semibold whitespace-nowrap sm:text-sm">
                {statusStyle[st].icon} {st}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Timer({ song }: { song?: Song }) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [accumulated, setAccumulated] = useState(0);
  const [now, setNow] = useState(0);
  const [memo, setMemo] = useState("");

  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [startedAt]);

  const running = startedAt !== null;
  const elapsed = accumulated + (running ? Math.max(0, now - startedAt) : 0);
  const totalSec = Math.floor(elapsed / 1000);
  const hh = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");

  const start = () => {
    const t = Date.now();
    setNow(t);
    setStartedAt(t);
  };
  const pause = () => {
    setAccumulated(elapsed);
    setStartedAt(null);
  };
  const reset = () => {
    setAccumulated(0);
    setStartedAt(null);
    setMemo("");
  };
  const save = () => {
    if (!song) return;
    actions.addSession({
      songId: song.id,
      date: dateKey(new Date()),
      minutes: Math.max(1, Math.round(elapsed / 60000)),
      memo: memo.trim(),
    });
    reset();
  };

  return (
    <div className="rounded-2xl border border-line bg-white p-6 md:p-7">
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-forest-light">
            Practice Timer
          </p>
          {running && (
            <span className="flex items-center gap-2 text-xs text-ink/60">
              <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
              연습 중
            </span>
          )}
        </div>
        <p className="mt-1 truncate text-ink/60">{song?.title}</p>
        <p className="mt-6 text-center font-mono text-6xl font-bold tabular-nums tracking-tight text-ink md:text-7xl">
          {hh}:{mm}:{ss}
        </p>

        <div className="mt-8 flex justify-center gap-3">
          {running ? (
            <button onClick={pause} className="rounded-lg border border-forest px-7 py-3 font-semibold text-forest hover:bg-mist">
              ❚❚ 일시정지
            </button>
          ) : (
            <button onClick={start} className="rounded-lg bg-forest px-7 py-3 font-semibold text-white hover:bg-forest-light">
              ▶ {elapsed ? "이어서" : "시작"}
            </button>
          )}
          <button
            onClick={reset}
            disabled={!elapsed}
            className="rounded-lg border border-line px-6 py-3 font-medium text-ink/70 hover:border-ink/30 disabled:opacity-40"
          >
            초기화
          </button>
        </div>

        {elapsed > 0 && !running && (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="오늘 연습 메모 (선택)"
              className="flex-1 rounded-lg border border-line px-4 py-3 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15"
            />
            <button onClick={save} className="rounded-lg bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-light">
              일지에 저장 ({Math.max(1, Math.round(elapsed / 60000))}분)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ManualEntry({ songId }: { songId: string }) {
  const [minutes, setMinutes] = useState("30");
  const [date, setDate] = useState(() => dateKey(new Date()));
  const [memo, setMemo] = useState("");

  return (
    <form
      className={card}
      onSubmit={(e) => {
        e.preventDefault();
        const m = parseInt(minutes, 10);
        if (!songId || !m || m < 1) return;
        actions.addSession({ songId, date, minutes: m, memo: memo.trim() });
        setMemo("");
      }}
    >
      <h2 className="text-lg font-bold text-ink">직접 기록하기</h2>
      <p className="mt-1 text-sm text-ink/50">타이머 없이 연습했다면 시간을 직접 입력하세요.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_7rem]">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} required />
        <div className="relative">
          <input
            type="number"
            min={1}
            max={600}
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            className={`${input} pr-9`}
            required
          />
          <span className="absolute top-1/2 right-4 -translate-y-1/2 text-sm text-ink/40">분</span>
        </div>
        <input
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="메모 (예: 8~16마디 양손 맞추기)"
          className={`${input} sm:col-span-2`}
        />
      </div>
      <button type="submit" className="mt-4 w-full rounded-lg bg-forest py-3 text-sm font-semibold text-white hover:bg-forest-light">
        기록 추가
      </button>
    </form>
  );
}

function TodayLog({ songs, sessions }: { songs: Song[]; sessions: Session[] }) {
  const today = sessions.filter((s) => s.date === dateKey(new Date()));
  const total = today.reduce((sum, s) => sum + s.minutes, 0);

  return (
    <div className={card}>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold text-ink/60">오늘 총 연습 시간</p>
          <p className="mt-1 text-5xl font-bold text-ink">{formatMinutes(total)}</p>
        </div>
        <p className="text-sm text-ink/50">{today.length}개 기록</p>
      </div>
      {today.length === 0 ? (
        <p className="mt-6 rounded-xl bg-mist p-6 text-center text-sm text-ink/50">
          아직 오늘의 연습 기록이 없어요. 타이머를 시작해 보세요!
        </p>
      ) : (
        <SessionList songs={songs} sessions={today} />
      )}
    </div>
  );
}

function RecentLog({ songs, sessions }: { songs: Song[]; sessions: Session[] }) {
  const todayKey = dateKey(new Date());
  const past = sessions.filter((s) => s.date !== todayKey);
  const byDate = new Map<string, Session[]>();
  [...past]
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach((s) => byDate.set(s.date, [...(byDate.get(s.date) ?? []), s]));
  const days = [...byDate.entries()].slice(0, 7);

  return (
    <div className={card}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink">지난 연습 기록</h2>
        <Link href="/stats" className="text-sm font-semibold text-forest hover:underline">
          통계 보기 →
        </Link>
      </div>
      {days.length === 0 ? (
        <p className="mt-4 text-sm text-ink/50">지난 기록이 없습니다.</p>
      ) : (
        <div className="mt-4 space-y-6">
          {days.map(([date, list]) => (
            <div key={date}>
              <p className="flex justify-between text-xs font-semibold text-ink/50">
                <span>{formatDate(date)}</span>
                <span>{formatMinutes(list.reduce((s, x) => s + x.minutes, 0))}</span>
              </p>
              <SessionList songs={songs} sessions={list} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SessionList({ songs, sessions }: { songs: Song[]; sessions: Session[] }) {
  return (
    <ul className="mt-3 divide-y divide-line">
      {sessions.map((s) => {
        const song = songs.find((x) => x.id === s.songId);
        return (
          <li key={s.id} className="group flex items-center gap-3 py-3">
            {song && (
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusStyle[song.status].dot}`}
                title={song.status}
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink">{song?.title ?? "삭제된 곡"}</p>
              {s.memo && <p className="truncate text-xs text-ink/50">{s.memo}</p>}
            </div>
            <span className="text-sm font-semibold text-forest tabular-nums">{s.minutes}분</span>
            <button
              onClick={() => actions.removeSession(s.id)}
              aria-label="기록 삭제"
              className="text-ink/30 transition-opacity md:opacity-0 md:group-hover:opacity-100 hover:text-rose-600 focus:opacity-100"
            >
              ✕
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function formatDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const week = ["일", "월", "화", "수", "목", "금", "토"][date.getDay()];
  return `${m}월 ${d}일 (${week})`;
}
