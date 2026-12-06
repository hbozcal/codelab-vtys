import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-constants";
import { newSessionId } from "@/lib/session";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type ResolvedSession = {
  sessionId: string;
  isNew: boolean;
};

export async function resolveSessionFromCookies(): Promise<ResolvedSession> {
  const jar = await cookies();
  const existing = jar.get(SESSION_COOKIE)?.value;
  if (existing && UUID_RE.test(existing)) {
    return { sessionId: existing, isNew: false };
  }
  return { sessionId: newSessionId(), isNew: true };
}

export function applySessionCookie(res: NextResponse, session: ResolvedSession) {
  if (!session.isNew) return res;
  res.cookies.set(SESSION_COOKIE, session.sessionId, {
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
  });
  return res;
}