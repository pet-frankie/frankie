import type { MetadataRoute } from "next";
import { LANDING_PAGE_ON, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date("2026-12-11");
  return [
    ...(LANDING_PAGE_ON ? [{ url: `${SITE_URL}/`, lastModified: updated, changeFrequency: "weekly" as const, priority: 1 }] : []),
    { url: `${SITE_URL}/privacy`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/cookies`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/site-map`, lastModified: updated, changeFrequency: "monthly", priority: 0.2 },
  ];
}
