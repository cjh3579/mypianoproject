"use client";

import { useState } from "react";
import {
  clefOptions,
  letterName,
  noteKey,
  rangeOptions,
  recordKey,
  solfegeName,
  type Note,
  type QuizSettings,
  type Run,
} from "../lib/sightReading";

const RECENT = 20;

type Props = {
  history: Run[];
  settings: QuizSettings;
  weak: { note: Note; count: number }[];
  onClear: () => void;
};

function settingsLabel(s: QuizSettings) {
  return [
    clefOptions.find((o) => o.value === s.clef)?.label,
    rangeOptions.find((o) => o.value === s.range)?.label,
    s.accidentals ? "♯♭ 포함" : null,
    s.exactOctave ? "옥타브까지" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

const when = (at: number) =>
  new Date(at).toLocaleString("ko-KR", {
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
const day = (at: number) => new Date(at).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" });

/** 0부터 시작하는 깔끔한 눈금 (최대 4칸) */
function ticksFor(max: number) {
  const step = [1, 2, 5, 10, 20, 25, 50].find((n) => max / n <= 4) ?? 100;
  const top = Math.max(step, Math.ceil(max / step) * step);
  return Array.from({ length: top / step + 1 }, (_, i) => i * step);
}

const average = (runs: Run[]) =>
  runs.length ? Math.round((runs.reduce((sum, r) => sum + r.score, 0) / runs.length) * 10) / 10 : 0;

export default function History({ history, settings, weak, onClear }: Props) {
  const key = recordKey(settings);
  const all = history.filter((r) => r.key === key);
  const runs = all.slice(-RECENT);
  const [hover, setHover] = useState<number | null>(null);

  const best = all.reduce<Run | null>((b, r) => (!b || r.score > b.score ? r : b), null);
  const ticks = ticksFor(Math.max(...runs.map((r) => r.score), 4));
  const top = ticks[ticks.length - 1];
  const bestInView = runs.reduce((bi, r, i) => (r.score > runs[bi].score ? i : bi), 0);
  const recent = average(all.slice(-5));
  const early = average(all.slice(0, 5));

  return (
    <section className="rounded-2xl border border-line bg-white p-4 md:p-6" aria-labelledby="history-title">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="history-title" className="text-lg font-bold text-ink">
            1분 도전 기록
          </h2>
          <p className="mt-0.5 text-sm text-ink/55">{settingsLabel(settings)} · 최근 {RECENT}회 정답 수</p>
        </div>
        {(history.length > 0 || weak.length > 0) && (
          <button onClick={onClear} className="text-xs font-medium text-ink/45 hover:text-red-700">
            기록 지우기
          </button>
        )}
      </div>

      {all.length === 0 ? (
        <p className="mt-6 rounded-xl bg-mist px-4 py-8 text-center text-sm text-ink/55">
          이 설정으로 1분 도전을 하면 여기에 기록이 쌓여요.
        </p>
      ) : (
        <>
          <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
            <Figure label="도전 횟수" value={`${all.length}회`} />
            <Figure label="최고 기록" value={`${best?.score ?? 0}개`} />
            <Figure
              label="최근 5회 평균"
              value={`${recent}개`}
              note={
                all.length >= 10 && recent !== early
                  ? `처음 5회보다 ${recent > early ? "+" : ""}${Math.round((recent - early) * 10) / 10}`
                  : undefined
              }
            />
          </dl>

          {/* 막대 차트: 회차마다 정답 수 */}
          <div className="mt-6 flex gap-2">
            <div className="relative h-40 w-6 shrink-0 text-right text-[10px] text-ink/45 tabular-nums" aria-hidden>
              {ticks.map((t) => (
                <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>
                  {t}
                </span>
              ))}
            </div>
            <div className="relative h-40 flex-1">
              {ticks.map((t) => (
                <div
                  key={t}
                  className="absolute inset-x-0 border-t border-line"
                  style={{ bottom: `${(t / top) * 100}%` }}
                  aria-hidden
                />
              ))}
              <ol className="absolute inset-0 flex items-end" aria-label="회차별 정답 수">
                {runs.map((r, i) => (
                  <li key={r.at} className="relative flex h-full flex-1 items-end justify-center">
                    <button
                      type="button"
                      onPointerEnter={() => setHover(i)}
                      onPointerLeave={() => setHover(null)}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                      aria-label={`${when(r.at)}, 정답 ${r.score}개, 정확도 ${r.accuracy}%`}
                      className="flex h-full w-full items-end justify-center outline-none"
                    >
                      <span
                        className={`block w-full max-w-6 rounded-t-[4px] transition-colors ${
                          hover === i ? "bg-forest-light" : "bg-forest"
                        }`}
                        style={{ height: `${Math.max((r.score / top) * 100, 1)}%` }}
                      />
                    </button>
                    {i === bestInView && runs.length > 1 && hover === null && (
                      <span
                        className="pointer-events-none absolute -translate-y-full pb-1 text-[11px] font-semibold text-ink tabular-nums"
                        style={{ bottom: `${(r.score / top) * 100}%` }}
                      >
                        {r.score}
                      </span>
                    )}
                    {hover === i && (
                      <span
                        className={`pointer-events-none absolute z-10 -translate-y-full rounded-lg bg-ink px-2.5 py-1.5 text-[11px] whitespace-nowrap text-white shadow-lg ${
                          i < runs.length / 2 ? "left-0" : "right-0"
                        }`}
                        style={{ bottom: `calc(${(r.score / top) * 100}% + 6px)` }}
                        role="tooltip"
                      >
                        {when(r.at)}
                        <br />
                        <b>{r.score}개</b> · 정확도 {r.accuracy}%
                      </span>
                    )}
                  </li>
                ))}
                {/* 기록이 적을 때 막대가 너무 넓게 퍼지지 않도록 빈 칸을 채운다 */}
                {Array.from({ length: Math.max(0, 8 - runs.length) }, (_, i) => (
                  <li key={`empty-${i}`} className="flex-1" aria-hidden />
                ))}
              </ol>
            </div>
          </div>
          <div className="mt-1 flex justify-between pl-8 text-[10px] text-ink/45">
            <span>{day(runs[0].at)}</span>
            {runs.length > 1 && <span>{day(runs[runs.length - 1].at)}</span>}
          </div>

          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-xs font-medium text-ink/55 hover:text-ink">표로 보기</summary>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs text-ink/50">
                <tr>
                  <th className="py-1 font-medium">날짜</th>
                  <th className="py-1 text-right font-medium">정답</th>
                  <th className="py-1 text-right font-medium">정확도</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {[...runs].reverse().map((r) => (
                  <tr key={r.at} className="border-t border-line">
                    <td className="py-1.5 text-ink/70">{when(r.at)}</td>
                    <td className="py-1.5 text-right font-semibold text-ink">{r.score}개</td>
                    <td className="py-1.5 text-right text-ink/70">{r.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}

      <div className="mt-6 border-t border-line pt-5">
        <h3 className="text-sm font-bold text-ink">자주 틀리는 음</h3>
        {weak.length === 0 ? (
          <p className="mt-2 text-sm text-ink/55">
            아직 없어요. 같은 음을 여러 번 틀리면 여기에 모이고, 연습을 시작할 때 먼저 섞여 나와요.
          </p>
        ) : (
          <>
            <p className="mt-1 text-xs text-ink/50">
              연습을 시작하면 이 음들이 먼저 섞여 나오고, 한 번에 맞힐 때마다 목록에서 줄어들어요.
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {weak.slice(0, 10).map(({ note, count }) => (
                <li key={noteKey(note)} className="rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-800">
                  {note.clef === "treble" ? "높은음" : "낮은음"} · {solfegeName(note)} ({letterName(note)})
                  <span className="ml-1 text-xs text-red-800/70">×{count}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

function Figure({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl bg-mist px-2 py-3">
      <dt className="text-[11px] font-semibold text-ink/50">{label}</dt>
      <dd className="mt-1 text-lg font-bold text-ink tabular-nums">{value}</dd>
      {note && <dd className="text-[11px] text-ink/55">{note}</dd>}
    </div>
  );
}
