import type { MetadataRoute } from "next";
import { infoLinks, siteLinks, siteUrl } from "./components/siteLinks";
import { guides } from "./data/guides";
import { pieces } from "./data/pieces";
import { pieceGuides } from "./data/pieceGuides";

export default function sitemap(): MetadataRoute.Sitemap {
  const main = siteLinks.map((link) => ({
    url: `${siteUrl}${link.href === "/" ? "" : link.href}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: link.href === "/" ? 1 : 0.8,
  }));
  const guidePages = guides.map((g) => ({
    url: `${siteUrl}/guide/${g.slug}`,
    lastModified: new Date(g.published),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  const piecePages = pieces
    .filter((p) => pieceGuides[p.slug])
    .map((p) => ({
      url: `${siteUrl}/pieces/${p.slug}`,
      lastModified: new Date("2026-11-16"),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));
  const info = infoLinks.map((link) => ({
    url: `${siteUrl}${link.href}`,
    lastModified: new Date("2026-11-02"),
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));
  return [...main, ...guidePages, ...piecePages, ...info];
}
