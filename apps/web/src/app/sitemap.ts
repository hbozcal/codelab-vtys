import type { MetadataRoute } from "next";
import { loadAllLessonRecords, tracks } from "@/lib/lessons/load-content";

/** Served at `/sitemap.xml`. Crawl policy: `src/app/robots.ts` → `/robots.txt`. */

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/exercises",
    "/db-lab",
    "/references",
    "/references/sql",
  ].map((p) => ({
    url: `${base}${p || "/"}`,
    lastModified: new Date(),
  }));

  const trackRoutes = tracks.map((t) => ({
    url: `${base}/tutorials/${t.id}`,
    lastModified: new Date(),
  }));

  const lessonRoutes = loadAllLessonRecords().map((l) => ({
    url: `${base}/tutorials/${l.track}/${l.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...trackRoutes, ...lessonRoutes];
}
