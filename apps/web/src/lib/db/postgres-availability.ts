import { sql } from "drizzle-orm";
import { db } from "./client";

/**
 * Geliştirmede Postgres yoksa schema/snippet store bellek içi Map'e düşer.
 * Production'da her zaman Postgres kullanılır (bağlantı hatası yukarı fırlar).
 */
let cached: boolean | null = null;
let warned = false;

export function allowMemoryStoreFallback(): boolean {
  return process.env.NODE_ENV === "development";
}

export async function shouldUsePostgresStore(): Promise<boolean> {
  if (process.env.NODE_ENV === "production") {
    return true;
  }
  if (cached !== null) {
    return cached;
  }
  try {
    await db.execute(sql`select 1`);
    cached = true;
    return true;
  } catch {
    cached = false;
    if (!warned && allowMemoryStoreFallback()) {
      warned = true;
      console.warn(
        "[db] Postgres kullanılamıyor; şema/snippet depolama bellek içi (yalnızca development)."
      );
    }
    return false;
  }
}

/** Testlerde önbelleği sıfırlamak için. */
export function resetPostgresAvailabilityCacheForTests() {
  cached = null;
  warned = false;
}