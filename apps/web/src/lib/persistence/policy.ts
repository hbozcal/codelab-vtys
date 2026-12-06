import { checkRateLimitWithWindow } from "@/lib/security/rate-limit";

const DAY_MS = 24 * 60 * 60 * 1000;

export const PERSISTENCE_TTL_DAYS = 30;
export const PERSISTENCE_TTL_MS = PERSISTENCE_TTL_DAYS * DAY_MS;

export function persistenceDailySaveLimit(): number {
  const raw = process.env.PERSISTENCE_DAILY_SAVE_MAX;
  const n = raw ? Number(raw) : 20;
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 20;
}

export function isPersistenceExpired(createdAt: Date | string): boolean {
  const ts =
    typeof createdAt === "string" ? Date.parse(createdAt) : createdAt.getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts > PERSISTENCE_TTL_MS;
}

export type PersistenceSaveScope = "snippet" | "schema";

export async function checkPersistenceSaveQuota(
  scope: PersistenceSaveScope,
  actorKey: string
) {
  const limit = persistenceDailySaveLimit();
  const key = `persist-save:${scope}:${actorKey}`;
  return checkRateLimitWithWindow(key, limit, DAY_MS);
}