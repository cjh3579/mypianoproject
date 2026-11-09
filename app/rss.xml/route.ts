import { siteUrl } from "../components/siteLinks";
import { pieces } from "../data/pieces";

export const dynamic = "force-static";

const pages = [
  {
    path: "/notes",
    title: "연습 노트",
    description:
      "곡마다 어려운 구간, 템포 변화, 연습 기록과 녹음을 한곳에 모으는 피아노 연습 노트. 연습 시간 달력과 통계도 함께 확인하세요.",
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
    ...pieces.map((piece) =>
      item(
        `${piece.rank}위 ${piece.koreanTitle} (${piece.title}) — ${piece.composer}`,
        `${siteUrl}/#ranking`,
        `${piece.era} · ${piece.year} · 난이도 ${piece.difficulty}. ${piece.note}`,
      ),
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Pianote — 나만의 피아노 연습 노트</title>
    <link>${siteUrl}</link>
    <description>피아노 연습 도구와 곡별 연습 노트</description>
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
