import type { MetadataRoute } from "next";
import { siteUrl } from "@/app-ext/site/config";
import { FEATURES, USE_CASES } from "@/app-ext/site/content";
import { DOCS } from "@/app-ext/site/docs";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages: [string, number][] = [
    ["/", 1],
    ["/features", 0.9],
    ["/use-cases", 0.8],
    ["/docs", 0.8],
    ["/about", 0.6],
    ["/faq", 0.7],
    ["/open-source", 0.6],
    ["/privacy", 0.3],
    ["/terms", 0.3],
    ...FEATURES.map((f): [string, number] => [`/features/${f.slug}`, 0.8]),
    ...USE_CASES.map((u): [string, number] => [`/use-cases/${u.slug}`, 0.7]),
    ...DOCS.map((d): [string, number] => [`/docs/${d.slug}`, 0.6]),
  ];
  return pages.map(([path, priority]) => ({ url: `${base}${path}`, changeFrequency: "weekly", priority }));
}
