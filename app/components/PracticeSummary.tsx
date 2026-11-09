"use client";

import Link from "next/link";
import StartPracticeButton from "./StartPracticeButton";
import {
  dateKey,
  daysAgo,
  formatMinutes,
  nextSongToPractice,
  noteHref,
  practiceStreak,
  relativeDay,
  songStats,
  statusStyle,
  useHydrated,
  useStore,
} from "../lib/store";

/** 홈 화면의 '내 연습' 요약. 기록은 브라우저에만 있으므로 hydration 후에 그린다. */
export default function PracticeSummary() {
  if (!useHydrated()) {
    return <div className="h-[13.5rem] animate-pulse rounded-2xl bg-mist" />;
  }
  return <Summary />;
}

function Summary() {
  const { songs, sessions } = useStore();

  const today = dateKey(new Date());
  const weekStart = dateKey(daysAgo(6));
  const todayMinutes = sessions
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + s.minutes, 0);
  const weekMinutes = sessions
    .filter((s) => s.date >= weekStart && s.date <= today)
    .reduce((sum, s) => sum + s.minutes, 0);
  const streak = practiceStreak(sessions);

  const next = nextSongToPractice(songs, sessions);
  const nextStat = next ? songStats(sessions).get(next.id) : undefined;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
      <div className="grid grid-cols-3 gap-3 rounded-2xl border border-line bg-white p-5 md:p-6">
        <Stat label="오늘" value={formatMinutes(todayMinutes)} />
        <Stat label="최근 7일" value={formatMinutes(weekMinutes)} />
        <Stat label="연속 연습" value={`${streak}일`} highlight={streak > 0} />
        <p className="col-span-3 border-t border-line pt-4 text-sm text-ink/60">
          {sessions.length === 0
            ? "아직 연습 기록이 없어요. 오늘 첫 기록을 남겨 보세요."
            : todayMinutes > 0
              ? "오늘도 연습했어요. 잘하고 있어요!"
              : streak > 0
                ? `오늘 연습하면 ${streak + 1}일 연속이에요.`
                : "오늘 짧게라도 연습해 볼까요?"}{" "}
          <Link href="/notes?tab=stats" className="font-semibold text-forest hover:underline">
            통계 보기 →
          </Link>
        </p>
      </div>

      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-line bg-mist p-5 md:p-6">
        {next ? (
          <>
            <div>
              <p className="text-xs font-semibold text-forest-light">
                {nextStat ? "이어서 연습할 곡" : "연습을 시작해 볼 곡"}
              </p>
              <p className="mt-2 truncate font-display text-2xl font-bold text-ink md:text-3xl">
                {next.title}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/60">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${statusStyle[next.status].chip}`}>
                  {statusStyle[next.status].icon} {next.status}
                </span>
                {nextStat ? (
                  <span>
                    누적 {formatMinutes(nextStat.minutes)} · 마지막 연습{" "}
                    {relativeDay(nextStat.last)}
                  </span>
                ) : (
                  <span>{next.genre} · {next.level}</span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StartPracticeButton songId={next.id} />
              <Link
                href={noteHref(next.id)}
                className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/30"
              >
                곡 노트 보기
              </Link>
              <Link
                href="/notes"
                className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/30"
              >
                다른 곡 고르기
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-ink/60">
              연습할 곡이 아직 없어요. 연습 노트에 좋아하는 곡을 등록해 보세요.
            </p>
            <Link
              href="/notes"
              className="self-start rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-light"
            >
              + 곡 등록하기
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-ink/50">{label}</p>
      <p
        className={`mt-1 text-xl font-bold whitespace-nowrap tabular-nums md:text-2xl ${
          highlight ? "text-forest" : "text-ink"
        }`}
      >
        {highlight && <span aria-hidden>🔥 </span>}
        {value}
      </p>
    </div>
  );
}
