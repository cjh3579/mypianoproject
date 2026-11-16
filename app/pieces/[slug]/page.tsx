import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "../../components/ArticleBody";
import { composers, listenUrl, pieces } from "../../data/pieces";
import { pieceGuides } from "../../data/pieceGuides";

export const dynamicParams = false;

export function generateStaticParams() {
  return pieces.filter((p) => pieceGuides[p.slug]).map((p) => ({ slug: p.slug }));
}

function findPiece(slug: string) {
  const piece = pieces.find((p) => p.slug === slug);
  const guide = pieceGuides[slug];
  return piece && guide ? { piece, guide } : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<"/pieces/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = findPiece(slug);
  if (!found) return {};
  const { piece, guide } = found;
  const title = `${piece.koreanTitle}(${piece.title}) 해설 — ${piece.composer}`;
  return {
    title: `${title} — Pianote`,
    description: guide.summary,
    alternates: { canonical: `/pieces/${piece.slug}` },
    openGraph: { type: "article", title, description: guide.summary },
  };
}

export default async function PiecePage({ params }: PageProps<"/pieces/[slug]">) {
  const { slug } = await params;
  const found = findPiece(slug);
  if (!found) notFound();
  const { piece, guide } = found;
  const composer = composers.find((c) => c.name === piece.composer);
  const others = pieces.filter((p) => p.slug !== piece.slug && pieceGuides[p.slug]);

  const isPop = piece.genre === "K-POP" || piece.genre === "J-POP";
  const facts = [
    [isPop ? "아티스트" : "작곡가", piece.composer],
    [isPop ? "발표 연도" : "작곡 연도", piece.year],
    piece.genre === "클래식" ? ["시대", piece.era] : ["장르", piece.genre],
    ["연주 시간", `약 ${piece.duration}`],
    ["난이도", piece.difficulty],
  ];

  return (
    <main className="flex-1">
      <article className="mx-auto max-w-3xl px-6 py-12 md:px-10 md:py-16">
        <Link href="/guide#pieces" className="text-sm font-semibold text-forest hover:underline">
          ← 명곡 해설
        </Link>
        <p className="mt-6 text-sm font-medium text-ink/50">{piece.title}</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-ink md:text-5xl">
          {piece.koreanTitle}
        </h1>
        <p className="mt-5 text-lg leading-8 text-ink/70">{guide.summary}</p>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border border-line bg-white p-6 sm:grid-cols-5">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-ink/45">{k}</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12">
          <ArticleBody sections={guide.sections} />
        </div>

        {composer && (
          <section className="mt-12 rounded-2xl border border-line bg-mist p-6">
            <p className="text-xs font-semibold text-forest">작곡가</p>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">{composer.name}</h2>
            <p className="mt-1 text-xs text-ink/50">
              {composer.country} · {composer.life}
            </p>
            <p className="mt-3 leading-7 text-ink/75">{composer.bio}</p>
          </section>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href={listenUrl(piece)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-forest hover:text-forest"
          >
            연주 듣기 (YouTube)
          </a>
          <Link
            href="/notes"
            className="rounded-lg bg-forest px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-light"
          >
            연습 노트에서 연습하기
          </Link>
          <Link
            href="/metronome"
            className="rounded-lg border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-forest hover:text-forest"
          >
            메트로놈 열기
          </Link>
        </div>

        {others.length > 0 && (
          <nav className="mt-14" aria-label="다른 명곡 해설">
            <h2 className="text-lg font-bold text-ink">다른 명곡 해설</h2>
            <ul className="mt-4 space-y-3">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link href={`/pieces/${p.slug}`} className="text-forest hover:underline">
                    {p.koreanTitle} — {p.composer}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
    </main>
  );
}
