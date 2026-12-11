import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The signed-in app and its APIs are private.
      disallow: ["/dashboard", "/earnings", "/clients", "/import", "/account", "/api/", "/auth/", "/login", "/monitoring", "/sentry-tunnel", "/ingest"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
