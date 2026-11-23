import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PageHero from "../components/PageHero";
import LoadingPanel from "../components/LoadingPanel";
import ChordFinder from "./ChordFinder";
import { buildChord, findType, rootToken, roots } from "../lib/chords";

export const metadata: Metadata = {
  title: "피아노 코드 찾기 — Pianote",
  description:
    "근음과 코드 종류를 고르면 피아노 건반에 구성음이 표시되고 소리를 들을 수 있습니다. 메이저, 마이너, 7th, 9th, 6th, sus, dim7, aug 코드의 구성음과 전위, 운지법을 확인하세요.",
  alternates: { canonical: "/chords" },
};

const guide = [
  {
    q: "코드는 어떻게 만들어지나요?",
    a: "근음 위에 3도, 5도처럼 일정한 간격으로 음을 쌓아 만듭니다. 메이저 코드는 근음에서 반음 4개, 이어서 3개를 쌓고(도–미–솔), 마이너 코드는 3개, 이어서 4개를 쌓습니다(라–도–미).",
  },
  {
    q: "전위(inversion)란 무엇인가요?",
    a: "같은 구성음을 유지한 채 가장 낮은 음을 바꾸는 방법입니다. C 코드(도–미–솔)에서 도를 한 옥타브 위로 올리면 미–솔–도가 되고 이를 1전위라고 부릅니다. 코드를 바꿀 때 손의 이동을 줄이는 데 유용합니다.",
  },
  {
    q: "C♯과 D♭은 같은 건반인데 왜 표기가 다른가요?",
    a: "건반 위치는 같지만 조에 따라 음 이름이 달라집니다. D♭ 메이저의 구성음은 D♭–F–A♭이고, C♯ 메이저는 C♯–E♯–G♯입니다. 보통 쓰기 편한 쪽으로 표기하며, 위 화면에서 두 표기를 모두 확인할 수 있습니다.",
  },
  {
    q: "7th 코드는 언제 쓰나요?",
    a: "메이저, 마이너 코드에 7음을 더하면 소리가 풍부해집니다. maj7과 m7은 부드럽고 세련된 분위기를, 도미넌트 7(예: G7)은 으뜸 코드로 돌아가려는 긴장감을 줍니다.",
  },
];

// 12개 근음의 메이저/마이너 구성음을 본문 표로 보여준다 (선택 도구로 바로 이동)
const quick = roots.map((r) => {
  const maj = buildChord(r.main, findType("maj"), 0);
  const min = buildChord(r.main, findType("m"), 0);
  return { root: r.main, maj, min };
});

export default function ChordsPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Chord Finder"
        title="피아노 코드 찾기"
        description="코드를 고르면 건반에 구성음이 표시되고 소리를 들을 수 있어요. 전위와 운지법, 대표 코드 진행까지 한 화면에서 확인하세요."
      />
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <Suspense fallback={<LoadingPanel />}>
          <ChordFinder />
        </Suspense>

        <section className="mx-auto mt-20 max-w-3xl">
          <h2 className="text-2xl font-bold text-ink">
            메이저·마이너 코드 구성음 한눈에 보기
          </h2>
          <p className="mt-2 text-sm text-ink/50">
            코드 이름을 누르면 위 화면에서 건반과 소리로 확인할 수 있어요.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead className="text-left text-xs text-ink/50">
                <tr>
                  <th className="pb-2 font-semibold">메이저</th>
                  <th className="pb-2 font-semibold">구성음</th>
                  <th className="pb-2 font-semibold">마이너</th>
                  <th className="pb-2 font-semibold">구성음</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {quick.map(({ root, maj, min }) => (
                  <tr key={maj.symbol}>
                    <td className="py-2.5">
                      <Link
                        href={`/chords?root=${encodeURIComponent(rootToken(root))}&type=maj`}
                        className="font-semibold text-forest hover:underline"
                      >
                        {maj.symbol}
                      </Link>
                    </td>
                    <td className="py-2.5 text-ink/70">
                      {maj.notes.map((n) => n.name).join(" ")}
                    </td>
                    <td className="py-2.5">
                      <Link
                        href={`/chords?root=${encodeURIComponent(rootToken(root))}&type=m`}
                        className="font-semibold text-forest hover:underline"
                      >
                        {min.symbol}
                      </Link>
                    </td>
                    <td className="py-2.5 text-ink/70">
                      {min.notes.map((n) => n.name).join(" ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mx-auto mt-16 max-w-2xl">
          <h2 className="text-2xl font-bold text-ink">코드 기초 가이드</h2>
          <dl className="mt-6 space-y-6">
            {guide.map((g) => (
              <div key={g.q}>
                <dt className="font-semibold text-ink">{g.q}</dt>
                <dd className="mt-2 leading-7 text-ink/70">{g.a}</dd>
              </div>
            ))}
          </dl>
        </section>
        <p className="mx-auto mt-10 max-w-2xl rounded-2xl border border-line bg-mist px-5 py-4 text-sm text-ink/70">
          더 알아보기:{" "}
          <Link href="/guide/chord-basics" className="font-semibold text-forest hover:underline">
            피아노 코드 기초: 3화음과 전위 →
          </Link>
        </p>
      </div>
    </main>
  );
}
