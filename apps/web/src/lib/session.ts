import { cookies } from "next/headers";
import { randomUUID } from "crypto";

export const SESSION_COOKIE = "codelab_session";

export async function getOrCreateSessionId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(SESSION_COOKIE)?.value;
  if (existing) return existing;
  return randomUUID();
}

export function newSessionId() {
  return randomUUID();
}
