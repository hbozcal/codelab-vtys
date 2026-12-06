import { NextResponse } from "next/server";
import { loadSnippet } from "@/lib/playground/snippet-store";
import { isValidSnippetId } from "@/lib/playground/snippet-id";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  if (!isValidSnippetId(id)) {
    return NextResponse.json({ error: "Geçersiz snippet id." }, { status: 400 });
  }
  const stored = await loadSnippet(id);
  if (!stored) {
    return NextResponse.json({ error: "Snippet bulunamadı." }, { status: 404 });
  }
  return NextResponse.json(stored);
}