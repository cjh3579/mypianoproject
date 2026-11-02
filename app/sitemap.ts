import type { MetadataRoute } from "next";
import { infoLinks, siteLinks, siteUrl } from "./components/siteLinks";

export default function sitemap(): MetadataRoute.Sitemap {
  const main = siteLinks.map((link) => ({
    url: `${siteUrl}${link.href === "/" ? "" : link.href}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: link.href === "/" ? 1 : 0.8,
  }));
  const info = infoLinks.map((link) => ({
    url: `${siteUrl}${link.href}`,
    lastModified: new Date("2026-11-02"),
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));
  return [...main, ...info];
}
