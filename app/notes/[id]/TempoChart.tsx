"use client";

import type { Session } from "../../lib/store";
import { ACCENT, SERIES } from "../StatsPanel";

const W = 560;
const H = 210;
const PAD = { l: 38, r: 16, t: 18, b: 30 };

/** 날짜별 최고 템포를 이은 선 그래프. 목표 템포는 점선 */
export default function TempoChart({
  sessions,
  target,
}: {
  sessions: Session[];
  target?: number;
}) {
  const byDate = new Map<string, number>();
  for (const s of sessions) {
    if (s.bpm) byDate.set(s.date, Math.max(byDate.get(s.date) ?? 0, s.bpm));
  }
  const points = [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, bpm]) => ({ date, bpm }));

  if (points.length === 0) {
    return (
      <p className="mt-4 rounded-xl bg-mist p-6 text-center text-sm leading-6 text-ink/50">
        연습을 끝낼 때 템포(BPM)를 적으면
        <br />
        날짜별 템포 변화가 그래프로 그려져요.
      </p>
    );
  }

  const values = points.map((p) => p.bpm).concat(target ? [target] : []);
  const lo = Math.max(0, Math.floor((Math.min(...values) - 8) / 10) * 10);
  const hi = Math.ceil((Math.max(...values) + 8) / 10) * 10;
  const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  const x = (i: number) =>
    points.length === 1
      ? (PAD.l + W - PAD.r) / 2
      : PAD.l + (i / (points.length - 1)) * (W - PAD.l - PAD.r);
  const ticks = [lo, Math.round((lo + hi) / 2), hi];
  const last = points[points.length - 1];
  const label = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
  const xLabels = points.length <= 2 ? points.map((_, i) => i) : [0, points.length - 1];

  return (
    <div className="mt-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`템포 변화: ${points[0].bpm}에서 ${last.bpm} BPM${target ? `, 목표 ${target}` : ""}`}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="#e7e9e8" />
            <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#1b242066">
              {t}
            </text>
          </g>
        ))}
        {target && (
          <g>
            <line
              x1={PAD.l}
              x2={W - PAD.r}
              y1={y(target)}
              y2={y(target)}
              stroke={ACCENT}
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <text x={W - PAD.r} y={y(target) - 6} textAnchor="end" fontSize="11" fontWeight="600" fill="#8a5c00">
              목표 {target}
            </text>
          </g>
        )}
        <polyline
          points={points.map((p, i) => `${x(i)},${y(p.bpm)}`).join(" ")}
          fill="none"
          stroke={SERIES}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {points.map((p, i) => (
          <circle key={p.date} cx={x(i)} cy={y(p.bpm)} r="4" fill="#fff" stroke={SERIES} strokeWidth="2">
            <title>{`${label(p.date)} · ${p.bpm} BPM`}</title>
          </circle>
        ))}
        <text
          x={x(points.length - 1)}
          y={y(last.bpm) - 10}
          textAnchor={points.length === 1 ? "middle" : "end"}
          fontSize="12"
          fontWeight="700"
          fill="#1b2420"
        >
          {last.bpm}
        </text>
        {xLabels.map((i) => (
          <text
            key={i}
            x={x(i)}
            y={H - 8}
            textAnchor={points.length === 1 ? "middle" : i === 0 ? "start" : "end"}
            fontSize="11"
            fill="#1b242080"
          >
            {label(points[i].date)}
          </text>
        ))}
      </svg>
    </div>
  );
}
