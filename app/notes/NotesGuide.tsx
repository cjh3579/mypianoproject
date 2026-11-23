"use client";

import { actions, sampleSongIds, sectionStateStyle, statusStyle, useStore } from "../lib/store";

const steps = [
  { title: "곡 등록", body: "“+ 새 곡 등록”으로 연습할 곡과 목표 템포를 적어요." },
  { title: "▶ 연습", body: "타이머가 화면 아래에 붙어 다녀요. 치는 템포를 적고, 필요하면 ● 녹음." },
  { title: "끝내기에서 기록", body: "시간·템포·메모가 쌓여 템포 그래프와 통계가 됩니다." },
];

/**
 * 연습 노트 첫 화면의 사용 안내.
 * 예시 곡이 남아 있는 동안(=처음 쓰는 동안)만 보이고, 닫거나 예시 곡을 정리하면 사라진다.
 */
export default function NotesGuide() {
  const { songs, sessions, guideHidden } = useStore();
  // '예시 곡 정리하기'와 같은 기준: 연습 기록이 없는 예시 곡이 남아 있을 때만
  const practiced = new Set(sessions.map((s) => s.songId));
  const unusedSamples = songs.some((s) => sampleSongIds.has(s.id) && !practiced.has(s.id));
  if (guideHidden || !unusedSamples) return null;

  return (
    <section className="relative rounded-2xl border border-forest/20 bg-mist p-5 md:p-6" aria-label="연습 노트 사용법">
      <button
        type="button"
        onClick={actions.hideGuide}
        aria-label="안내 닫기"
        className="absolute top-3 right-3 rounded-md px-2 py-1 text-ink/40 hover:bg-white hover:text-ink"
      >
        ✕
      </button>
      <h2 className="text-lg font-bold text-ink">연습 노트는 이렇게 써요</h2>

      <ol className="mt-4 grid gap-3 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-3 rounded-xl bg-white p-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-white">
              {i + 1}
            </span>
            <div>
              <p className="font-semibold text-ink">{s.title}</p>
              <p className="mt-0.5 text-sm leading-6 text-ink/60">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-5 border-t border-line pt-4">
        <p className="text-sm font-semibold text-ink/70">진행 표시 읽는 법</p>
        <dl className="mt-2 grid gap-3 text-sm md:grid-cols-3">
          <div>
            <dt className="font-semibold text-ink">곡 상태</dt>
            <dd className="mt-1 flex flex-wrap gap-1">
              {(Object.keys(statusStyle) as (keyof typeof statusStyle)[]).map((st) => (
                <span key={st} className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${statusStyle[st].chip}`}>
                  {statusStyle[st].icon} {st}
                </span>
              ))}
            </dd>
            <dd className="mt-1.5 leading-6 text-ink/60">
              곡 전체가 얼마나 손에 익었는지 직접 골라 두는 표시. 목표 템포를 넘기면 마스터 완료를 제안해요.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">구간 상태</dt>
            <dd className="mt-1 flex flex-wrap gap-1">
              {Object.values(sectionStateStyle).map((st) => (
                <span key={st.label} className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${st.chip}`}>
                  {st.icon} {st.label}
                </span>
              ))}
            </dd>
            <dd className="mt-1.5 leading-6 text-ink/60">
              곡 노트에 등록한 어려운 마디별 진도. 칩을 누를 때마다 다음 단계로 바뀌어요.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">템포 진행률</dt>
            <dd className="mt-1 text-xs font-semibold text-ink/70 tabular-nums">90 / 120 BPM ▰▰▰▱</dd>
            <dd className="mt-1.5 leading-6 text-ink/60">
              가장 최근에 기록한 템포가 목표 템포의 몇 %인지 보여줘요.
            </dd>
          </div>
        </dl>
      </div>

      <p className="mt-4 text-xs text-ink/45">예시 곡을 정리하거나 ✕를 누르면 이 안내는 사라져요.</p>
    </section>
  );
}
