import { NextResponse } from "next/server";
import { loadSchema } from "@/lib/sql/schema-store";
import { graphFromTables } from "@/lib/sql/schema-graph";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Geçersiz şema id." }, { status: 400 });
  }
  const stored = await loadSchema(id);
  if (!stored) {
    return NextResponse.json({ error: "Şema bulunamadı." }, { status: 404 });
  }
  return NextResponse.json({
    ...stored,
    er: graphFromTables(stored.tables),
  });
}
