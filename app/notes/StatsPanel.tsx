"use client";

import Link from "next/link";
import { useState } from "react";
import {
  actions,
  dateKey,
  daysAgo,
  formatMinutes,
  practiceStreak,
  songProgress,
  songStats,
  statuses,
  statusStyle,
  useStore,
} from "../lib/store";

// 차트 색상 (dataviz 검증기 통과: 명도·채도·색각이상 구분)
// 강조색은 흰 배경 대비가 3:1 미만이라 값 라벨과 표 보기를 함께 제공합니다.
export const SERIES = "#1f7a55";
export const ACCENT = "#d08a00";

const card =
  "rounded-2xl border border-line bg-white p-6 md:p-7";

/** 연습 노트의 '통계' 탭. hydration 이후에만 렌더링된다 */
export default function StatsPanel() {
  const { songs, sessions } = useStore();
  const stats = songStats(sessions);

  if (sessions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line p-16 text-center">
        <p className="text-lg font-semibold text-ink">아직 연습 기록이 없어요</p>
        <p className="mt-2 text-sm text-ink/50">
          곡 카드의 ▶ 연습으로 연습하고 기록을 남기면 이곳에 통계가 나타납니다.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/notes"
            className="rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-light"
          >
            곡 고르러 가기
          </Link>
          <button
            onClick={actions.loadSampleSessions}
            className="rounded-lg border border-line px-5 py-2.5 text-sm font-medium text-ink hover:border-ink/30"
          >
            샘플 데이터로 미리보기
          </button>
        </div>
      </div>
    );
  }

  const todayKey = dateKey(new Date());
  const days = Array.from({ length: 14 }, (_, i) => {
    const key = dateKey(daysAgo(13 - i));
    const minutes = sessions
      .filter((s) => s.date === key)
      .reduce((sum, s) => sum + s.minutes, 0);
    return { key, minutes, isToday: key === todayKey };
  });

  const week = days.slice(7);
  const prevWeek = days.slice(0, 7);
  const weekTotal = week.reduce((s, d) => s + d.minutes, 0);
  const prevTotal = prevWeek.reduce((s, d) => s + d.minutes, 0);
  const total = sessions.reduce((s, x) => s + x.minutes, 0);
  const practiceDays = new Set(sessions.map((s) => s.date)).size;

  const streak = practiceStreak(sessions);

  const songName = new Map(songs.map((s) => [s.id, s]));
  // 연습 기록이 있는 장르만, 많이 연습한 순서로
  const genreMinutes = new Map<string, number>();
  for (const s of sessions) {
    const g = songName.get(s.songId)?.genre;
    if (g) genreMinutes.set(g, (genreMinutes.get(g) ?? 0) + s.minutes);
  }
  const byGenre = [...genreMinutes]
    .map(([label, minutes]) => ({ label, minutes }))
    .filter((x) => x.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
  const bySong = songs
    .map((song) => ({
      label: song.title,
      minutes: sessions
        .filter((s) => s.songId === song.id)
        .reduce((sum, s) => sum + s.minutes, 0),
    }))
    .filter((x) => x.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 5);

  const delta = weekTotal - prevTotal;

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="rounded-2xl border border-line bg-mist p-6 md:p-7">
          <p className="text-sm text-ink/60">최근 7일 연습 시간</p>
          <p className="mt-2 text-5xl font-bold tracking-tight whitespace-nowrap text-ink lg:text-[2.75rem] xl:text-5xl">
            {formatMinutes(weekTotal)}
          </p>
          <p className="mt-3 text-sm text-ink/60">
            지난 7일 대비{" "}
            <span className={delta >= 0 ? "font-semibold text-emerald-700" : "font-semibold text-rose-700"}>
              {delta >= 0 ? "▲" : "▼"} {formatMinutes(Math.abs(delta))}
            </span>
          </p>
        </div>
        <StatTile label="누적 연습 시간" value={formatMinutes(total)} />
        <StatTile label="연습한 날" value={`${practiceDays}일`} />
        <StatTile label="연속 연습" value={`${streak}일`} sub="오늘 포함 최근 연속" />
      </div>

      <div className={card}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-ink">최근 14일 연습 시간</h2>
            <p className="text-sm text-ink/50">일별 총 연습 시간 (분)</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-ink/60">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES }} />
              지난 날
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: ACCENT }} />
              오늘
            </span>
          </div>
        </div>
        <DailyChart days={days} />
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-ink/50 hover:text-ink">표로 보기</summary>
          <table className="mt-3 w-full text-left">
            <thead className="text-xs text-ink/50">
              <tr>
                <th className="py-1 font-medium">날짜</th>
                <th className="py-1 text-right font-medium">연습 시간</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {days.map((d) => (
                <tr key={d.key}>
                  <td className="py-1.5 text-ink/70">
                    {d.key}
                    {d.isToday && " (오늘)"}
                  </td>
                  <td className="py-1.5 text-right tabular-nums text-ink">{d.minutes}분</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className={card}>
          <h2 className="text-lg font-bold text-ink">장르별 연습 시간</h2>
          <p className="text-sm text-ink/50">전체 기간 누적</p>
          <HBars rows={byGenre} />
        </div>
        <div className={card}>
          <h2 className="text-lg font-bold text-ink">가장 많이 연습한 곡</h2>
          <p className="text-sm text-ink/50">누적 연습 시간 TOP 5</p>
          <HBars rows={bySong} />
        </div>
      </div>

      <div className={card}>
        <h2 className="text-lg font-bold text-ink">곡 진행 현황</h2>
        <p className="text-sm text-ink/50">아카이브에 등록된 {songs.length}곡의 상태</p>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statuses.map((st) => {
            const list = songs.filter((s) => songProgress(s, stats.get(s.id)).status === st);
            return (
              <div key={st} className="rounded-xl border border-line p-5">
                <p className="flex items-center gap-2 text-sm font-medium text-ink/70">
                  <span className={`h-2.5 w-2.5 rounded-full ${statusStyle[st].dot}`} />
                  {st}
                </p>
                <p className="mt-2 text-4xl font-bold text-ink">{list.length}곡</p>
                <p className="mt-2 line-clamp-2 text-xs text-ink/50">
                  {list.map((s) => s.title).join(", ") || "—"}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className={card}>
      <p className="text-sm text-ink/50">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink/40">{sub}</p>}
    </div>
  );
}

function niceMax(v: number) {
  if (v <= 0) return 30;
  const step = v <= 60 ? 15 : v <= 120 ? 30 : 60;
  return Math.ceil(v / step) * step;
}

function DailyChart({
  days,
}: {
  days: { key: string; minutes: number; isToday: boolean }[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((d) => d.minutes)));
  const ticks = [0, max / 3, (max * 2) / 3, max].map(Math.round);
  const H = 220;

  return (
    <div className="mt-6 flex gap-3">
      <div className="relative w-8 shrink-0 text-right text-xs text-ink/40" style={{ height: H }}>
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute right-0 -translate-y-1/2 tabular-nums"
            style={{ top: H - (t / max) * H }}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="flex-1">
        <div className="relative" style={{ height: H }}>
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute inset-x-0 h-px bg-line"
              style={{ top: H - (t / max) * H }}
            />
          ))}
          <div className="absolute inset-0 flex items-end">
            {days.map((d, i) => {
              const h = (d.minutes / max) * H;
              return (
                <div
                  key={d.key}
                  className="relative flex h-full flex-1 cursor-default items-end justify-center"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                >
                  {hover === i && <div className="absolute inset-y-0 inset-x-0.5 rounded-md bg-mist" />}
                  <div
                    className="relative w-full max-w-6 rounded-t-[4px] transition-opacity"
                    style={{
                      height: Math.max(h, d.minutes ? 2 : 0),
                      background: d.isToday ? ACCENT : SERIES,
                      opacity: hover === null || hover === i ? 1 : 0.55,
                    }}
                  />
                  {d.isToday && d.minutes > 0 && hover !== i && (
                    <span
                      className="absolute left-1/2 -translate-x-1/2 text-xs font-semibold whitespace-nowrap text-ink"
                      style={{ bottom: h + 6 }}
                    >
                      {d.minutes}분
                    </span>
                  )}
                  {hover === i && (
                    <div
                      className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg"
                      style={{ bottom: h + 8 }}
                    >
                      <p className="text-white/60">{d.key.slice(5).replace("-", "/")}{d.isToday && " · 오늘"}</p>
                      <p className="font-semibold">{formatMinutes(d.minutes)}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex text-center text-[11px] text-ink/40">
          {days.map((d, i) => (
            <span key={d.key} className="flex-1">
              {i % 2 === 1 || d.isToday ? `${Number(d.key.slice(8))}일` : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function HBars({ rows }: { rows: { label: string; minutes: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.minutes));
  if (rows.length === 0) return <p className="mt-6 text-sm text-ink/50">기록이 없습니다.</p>;
  return (
    <ul className="mt-6 space-y-4">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[7rem_1fr] items-center gap-3 text-sm" title={`${r.label}: ${formatMinutes(r.minutes)}`}>
          <span className="truncate text-ink/70">{r.label}</span>
          <div className="flex items-center gap-2">
            <div
              className="h-5 rounded-r-[4px]"
              style={{ width: `${(r.minutes / max) * 80}%`, minWidth: r.minutes ? 2 : 0, background: SERIES }}
            />
            <span className="shrink-0 text-xs font-semibold text-ink tabular-nums">
              {formatMinutes(r.minutes)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
