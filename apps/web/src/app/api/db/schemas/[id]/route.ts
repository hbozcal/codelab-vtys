import { NextResponse } from "next/server";
import { loadSchemaDetailed } from "@/lib/sql/schema-store";
import { graphFromTables } from "@/lib/sql/schema-graph";
import { apiError } from "@/lib/api/errors";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Geçersiz şema id." }, { status: 400 });
  }
  const loaded = await loadSchemaDetailed(id);
  if (loaded.status === "expired") {
    return apiError(
      "SCHEMA_EXPIRED",
      "Bu şema süresi dolmuş ve kaldırıldı.",
      410
    );
  }
  if (loaded.status === "missing") {
    return NextResponse.json({ error: "Şema bulunamadı." }, { status: 404 });
  }
  const stored = loaded.schema;
  return NextResponse.json({
    ...stored,
    er: graphFromTables(stored.tables),
  });
}
