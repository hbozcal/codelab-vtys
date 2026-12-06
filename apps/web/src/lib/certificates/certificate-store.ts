import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { certificates } from "@/lib/db/schema";
import { shouldUsePostgresStore } from "@/lib/db/postgres-availability";
import type { StoredCertificate } from "./types";

const memory = new Map<string, StoredCertificate>();

function rowToStored(row: typeof certificates.$inferSelect): StoredCertificate {
  return {
    id: row.id,
    code: row.code,
    track: row.track,
    displayName: row.displayName,
    score: row.score,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function generateCertificateCode(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const candidate = randomBytes(4).toString("hex").toUpperCase();
    const taken = await getCertificateByCode(candidate);
    if (!taken) return candidate;
  }
  return randomBytes(6).toString("hex").toUpperCase().slice(0, 10);
}

export async function getCertificateByCode(
  code: string
): Promise<StoredCertificate | null> {
  const normalized = code.trim().toUpperCase();
  if (await shouldUsePostgresStore()) {
    const [row] = await db
      .select()
      .from(certificates)
      .where(eq(certificates.code, normalized))
      .limit(1);
    return row ? rowToStored(row) : null;
  }
  for (const cert of memory.values()) {
    if (cert.code === normalized) return cert;
  }
  return null;
}

export async function createCertificate(input: {
  track: string;
  displayName: string;
  score: number;
}): Promise<StoredCertificate> {
  const code = await generateCertificateCode();
  const now = new Date();

  if (await shouldUsePostgresStore()) {
    const [row] = await db
      .insert(certificates)
      .values({
        code,
        track: input.track,
        displayName: input.displayName,
        score: input.score,
        createdAt: now,
      })
      .returning();
    return rowToStored(row);
  }

  const stored: StoredCertificate = {
    id: crypto.randomUUID(),
    code,
    track: input.track,
    displayName: input.displayName,
    score: input.score,
    createdAt: now.toISOString(),
  };
  memory.set(stored.code, stored);
  return stored;
}

export function resetCertificateMemory() {
  memory.clear();
}