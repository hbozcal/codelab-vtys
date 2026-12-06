import { NextResponse } from "next/server";
import { loadSnippetDetailed } from "@/lib/playground/snippet-store";
import { isValidSnippetId } from "@/lib/playground/snippet-id";
import { apiError } from "@/lib/api/errors";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  if (!isValidSnippetId(id)) {
    return NextResponse.json({ error: "Geçersiz snippet id." }, { status: 400 });
  }
  const loaded = await loadSnippetDetailed(id);
  if (loaded.status === "expired") {
    return apiError(
      "SNIPPET_EXPIRED",
      "Bu snippet süresi dolmuş ve kaldırıldı.",
      410
    );
  }
  if (loaded.status === "missing") {
    return NextResponse.json({ error: "Snippet bulunamadı." }, { status: 404 });
  }
  return NextResponse.json(loaded.snippet);
}