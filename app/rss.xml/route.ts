import { siteUrl } from "../components/siteLinks";
import { pieces } from "../data/pieces";

export const dynamic = "force-static";

const pages = [
  {
    path: "/archive",
    title: "취향 맞춤 곡 아카이브",
    description:
      "뉴에이지, OST, 클래식까지. 좋아하는 곡을 등록하고 난이도·특징·연주 팁·악보를 카드로 모아보세요.",
  },
  {
    path: "/practice",
    title: "오늘의 연습 일지",
    description:
      "타이머로 연습 시간을 재고, 오늘 연습한 곡과 메모를 기록하세요. 곡마다 진행 상태도 관리할 수 있어요.",
  },
  {
    path: "/stats",
    title: "연습 통계",
    description:
      "최근 연습 흐름과 장르별·곡별 연습 시간, 곡 진행 현황을 한눈에 확인하세요.",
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
    <description>취향 맞춤 피아노 곡 아카이브와 연습 일지·통계 트래커</description>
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
