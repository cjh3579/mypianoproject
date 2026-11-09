"use client";

import { dateKey, formatDate, formatMinutes, type Session } from "../lib/store";

const WEEKS = 18;
const levels = [
  { min: 60, alpha: 1 },
  { min: 30, alpha: 0.72 },
  { min: 15, alpha: 0.48 },
  { min: 1, alpha: 0.26 },
];
const color = (alpha: number) => `rgba(31, 122, 85, ${alpha})`; // 통계 차트와 같은 초록

/** 최근 18주 연습 달력. 칸이 진할수록 오래 연습한 날 */
export default function PracticeHeatmap({ sessions }: { sessions: Session[] }) {
  const byDate = new Map<string, number>();
  for (const s of sessions) byDate.set(s.date, (byDate.get(s.date) ?? 0) + s.minutes);

  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  start.setDate(start.getDate() - (WEEKS - 1) * 7 - start.getDay()); // 첫 주 일요일

  const days: { key: string; minutes: number }[] = [];
  for (const d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const key = dateKey(d);
    days.push({ key, minutes: byDate.get(key) ?? 0 });
  }
  const activeDays = days.filter((d) => d.minutes > 0).length;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-ink">연습 달력</p>
        <p className="text-xs text-ink/50">최근 {WEEKS}주 중 {activeDays}일 연습</p>
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        <div className="grid shrink-0 grid-rows-7 gap-[3px] text-[10px] leading-3 text-ink/40" aria-hidden>
          {["", "월", "", "수", "", "금", ""].map((d, i) => (
            <span key={i} className="h-3">{d}</span>
          ))}
        </div>
        <div
          className="grid grid-flow-col grid-rows-7 gap-[3px]"
          role="img"
          aria-label={`최근 ${WEEKS}주 동안 ${activeDays}일 연습`}
        >
          {days.map((d) => {
            const level = levels.find((l) => d.minutes >= l.min);
            return (
              <span
                key={d.key}
                title={`${formatDate(d.key)} · ${d.minutes ? formatMinutes(d.minutes) : "연습 없음"}`}
                className={`h-3 w-3 rounded-[3px] ${level ? "" : "bg-mist ring-1 ring-line ring-inset"}`}
                style={level ? { background: color(level.alpha) } : undefined}
              />
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-ink/40" aria-hidden>
        적음
        <span className="h-2.5 w-2.5 rounded-[2px] bg-mist ring-1 ring-line ring-inset" />
        {[...levels].reverse().map((l) => (
          <span key={l.min} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: color(l.alpha) }} />
        ))}
        많음
      </div>
    </div>
  );
}
