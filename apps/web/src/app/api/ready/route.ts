import { NextResponse } from "next/server";

export async function GET() {
  try {
    const { pgClient } = await import("@/lib/db/client");
    await pgClient`SELECT 1`;
    return NextResponse.json({ ok: true, status: "ready" });
  } catch {
    return NextResponse.json(
      { ok: false, status: "not_ready" },
      { status: 503 }
    );
  }
}