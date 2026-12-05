import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "../components/PageHero";
import { guides } from "../data/guides";
import { pieces } from "../data/pieces";

export const metadata: Metadata = {
  title: "피아노 연습 가이드 — Pianote",
  description:
    "메트로놈 템포 연습법, 코드 기초, 하루 30분 연습 루틴 등 피아노 연습 팁과 엘리제를 위하여·월광 소나타·달빛 같은 명곡 해설을 모았습니다.",
  alternates: { canonical: "/guide" },
};

export default function GuideIndexPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Guide"
        title="피아노 연습 가이드"
        description="연습이 막힐 때 읽어 보는 피아노 연습 팁과 명곡 해설. 각 글에서 바로 Pianote 도구로 연습해 볼 수 있어요."
      />
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-ink">연습 팁</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guide/${g.slug}`}
                  className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition-colors hover:border-forest/40"
                >
                  <p className="text-xs font-medium text-ink/50">
                    읽는 데 {g.readMinutes}분
                  </p>
                  <h3 className="mt-2 text-lg leading-7 font-bold text-ink">{g.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-ink/60">{g.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="pieces" className="mt-16 scroll-mt-28 sm:scroll-mt-20">
          <h2 className="text-2xl font-bold tracking-tight text-ink">명곡 해설</h2>
          <p className="mt-2 text-sm text-ink/50">
            곡이 만들어진 배경과 작곡가 이야기, 연습할 때 주의할 점을 정리했어요.
          </p>
          <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {pieces.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/pieces/${p.slug}`}
                  className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-mist"
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-ink/50">
                      {p.genre} · {p.composer} · {p.year}
                    </span>
                    <span className="mt-1 block font-display text-lg font-bold text-ink">
                      {p.koreanTitle}
                      <span className="ml-2 text-sm font-normal text-ink/50">{p.title}</span>
                    </span>
                  </span>
                  <span className="shrink-0 text-forest">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
