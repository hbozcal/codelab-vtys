/** SQL / DDL identifier normalization (shared with DB Lab generator). */
export function sanitizeIdent(name: string): string {
  const cleaned = name.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
  const withPrefix = /^[a-z_]/.test(cleaned) ? cleaned : `t_${cleaned}`;
  return withPrefix.slice(0, 48) || "sample_table";
}