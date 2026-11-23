"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import LoadingPanel from "../components/LoadingPanel";
import {
  dateKey,
  daysAgo,
  formatMinutes,
  practiceStreak,
  useHydrated,
  useStore,
} from "../lib/store";
import NotesGuide from "./NotesGuide";
import PracticeHeatmap from "./PracticeHeatmap";
import SongBoard from "./SongBoard";
import StatsPanel from "./StatsPanel";

const tabs = [
  { id: "songs", label: "곡", href: "/notes" },
  { id: "stats", label: "통계", href: "/notes?tab=stats" },
] as const;

export default function NotesView() {
  if (!useHydrated()) return <LoadingPanel />;
  return <Notes />;
}

function Notes() {
  const params = useSearchParams();
  const tab = params.get("tab") === "stats" ? "stats" : "songs";
  const { sessions } = useStore();

  const today = dateKey(new Date());
  const weekStart = dateKey(daysAgo(6));
  const sum = (from: string) =>
    sessions.filter((s) => s.date >= from && s.date <= today).reduce((n, s) => n + s.minutes, 0);
  const streak = practiceStreak(sessions);

  return (
    <div className="space-y-10">
      <NotesGuide />
      <div className="grid gap-4 rounded-2xl border border-line bg-white p-5 md:grid-cols-[auto_1fr] md:gap-10 md:p-6">
        <dl className="grid grid-cols-3 gap-4 md:grid-cols-1 md:gap-3 md:border-r md:border-line md:pr-10">
          <Tile label="오늘" value={formatMinutes(sum(today))} />
          <Tile label="최근 7일" value={formatMinutes(sum(weekStart))} />
          <Tile label="연속 연습" value={`${streak}일`} highlight={streak > 0} />
        </dl>
        <div className="min-w-0 border-t border-line pt-4 md:border-t-0 md:pt-0">
          <PracticeHeatmap sessions={sessions} />
        </div>
      </div>

      <div>
        <div className="mb-6 flex gap-1 border-b border-line" role="tablist">
          {tabs.map((t) => (
            <Link
              key={t.id}
              href={t.href}
              scroll={false}
              replace
              role="tab"
              aria-selected={tab === t.id}
              className={`-mb-px border-b-2 px-5 py-2.5 text-sm font-semibold transition-colors ${
                tab === t.id
                  ? "border-forest text-forest"
                  : "border-transparent text-ink/50 hover:text-ink"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
        {tab === "stats" ? <StatsPanel /> : <SongBoard />}
      </div>
    </div>
  );
}

function Tile({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-ink/50">{label}</dt>
      <dd
        className={`mt-0.5 text-xl font-bold whitespace-nowrap tabular-nums md:text-2xl ${
          highlight ? "text-forest" : "text-ink"
        }`}
      >
        {highlight && <span aria-hidden>🔥 </span>}
        {value}
      </dd>
    </div>
  );
}
