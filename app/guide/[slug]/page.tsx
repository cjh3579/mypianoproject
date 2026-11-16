import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "../../components/ArticleBody";
import { findGuide, guides } from "../../data/guides";

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/guide/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} — Pianote`,
    description: guide.description,
    alternates: { canonical: `/guide/${guide.slug}` },
    openGraph: { type: "article", title: guide.title, description: guide.description },
  };
}

export default async function GuidePage({ params }: PageProps<"/guide/[slug]">) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();

  const others = guides.filter((g) => g.slug !== guide.slug);

  return (
    <main className="flex-1">
      <article className="mx-auto max-w-3xl px-6 py-12 md:px-10 md:py-16">
        <Link href="/guide" className="text-sm font-semibold text-forest hover:underline">
          ← 연습 가이드
        </Link>
        <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-ink md:text-4xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-lg leading-8 text-ink/60">{guide.description}</p>
        <p className="mt-4 text-xs text-ink/45">
          <time dateTime={guide.published}>{guide.published.replaceAll("-", ". ")}</time>
          {" · "}읽는 데 {guide.readMinutes}분
        </p>

        <div className="mt-10 border-t border-line pt-10">
          <ArticleBody sections={guide.sections} />
        </div>

        <div className="mt-14 flex flex-col items-start gap-4 rounded-2xl bg-forest px-6 py-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold">읽은 내용을 바로 연습해 보세요.</p>
          <Link
            href={guide.tool.href}
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-forest transition-colors hover:bg-mist"
          >
            {guide.tool.label} →
          </Link>
        </div>

        {others.length > 0 && (
          <nav className="mt-14" aria-label="다른 가이드">
            <h2 className="text-lg font-bold text-ink">다른 가이드</h2>
            <ul className="mt-4 space-y-3">
              {others.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guide/${g.slug}`} className="text-forest hover:underline">
                    {g.title}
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
