import type { MetadataRoute } from "next";
import { siteLinks, siteUrl } from "./components/siteLinks";

export default function sitemap(): MetadataRoute.Sitemap {
  return siteLinks.map((link) => ({
    url: `${siteUrl}${link.href === "/" ? "" : link.href}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: link.href === "/" ? 1 : 0.8,
  }));
}
