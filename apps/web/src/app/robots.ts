import type { MetadataRoute } from "next";

/**
 * Public crawl: tutorials and static learning pages.
 * Full URL list: see `src/app/sitemap.ts` (served at /sitemap.xml).
 */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        "/tutorials/",
        "/exercises",
        "/db-lab",
        "/references",
        "/tryit",
      ],
      disallow: ["/api/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}