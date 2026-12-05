import { siteUrl } from "../components/siteLinks";
import { guides } from "../data/guides";
import { pieces } from "../data/pieces";
import { pieceGuides } from "../data/pieceGuides";

export const dynamic = "force-static";

const pages = [
  {
    path: "/reading",
    title: "악보 읽기 트레이너",
    description:
      "오선 위에 나오는 음표를 보고 건반을 눌러 맞히는 악보 읽기 연습. 높은음자리표·낮은음자리표, 음역 선택, 점수와 연속 정답 기록을 지원합니다.",
  },
];

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function item(title: string, link: string, description: string) {
  return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="false">${escapeXml(`${link}|${title}`)}</guid>
      <description>${escapeXml(description)}</description>
    </item>`;
}

export function GET() {
  const items = [
    ...pages.map((page) =>
      item(page.title, `${siteUrl}${page.path}`, page.description),
    ),
    ...guides.map((g) => item(g.title, `${siteUrl}/guide/${g.slug}`, g.description)),
    ...pieces.map((piece) =>
      item(
        `${piece.koreanTitle} (${piece.title}) 해설 — ${piece.composer}`,
        pieceGuides[piece.slug]
          ? `${siteUrl}/pieces/${piece.slug}`
          : `${siteUrl}/#ranking`,
        pieceGuides[piece.slug]?.summary ??
          `${piece.era} · ${piece.year} · 난이도 ${piece.difficulty}. ${piece.note}`,
      ),
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Pianote — 무료 피아노 연습 도구</title>
    <link>${siteUrl}</link>
    <description>악보 읽기·메트로놈·온라인 피아노·코드 찾기와 피아노 연습 가이드</description>
    <language>ko</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
