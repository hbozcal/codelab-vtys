import { z } from "zod";

/**
 * Varsayım: tek process / serverless'ta env build veya runtime'da set edilir.
 * Eksik zorunlu alanlar sadece production'da sert hata verir.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z
    .string()
    .min(1)
    .default("postgresql://codelab:codelab@localhost:5432/codelab_vtys"),
  NEXT_PUBLIC_APP_NAME: z.string().default("CodeLab VTYS"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  SENTRY_DSN: z.string().optional().or(z.literal("")),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(60),
  RATE_LIMIT_SQL_MAX: z.coerce.number().int().positive().default(20),
  MAX_BODY_BYTES: z.coerce.number().int().positive().default(50_000),
  SANDBOX_STATEMENT_TIMEOUT_MS: z.coerce.number().int().positive().default(5_000),
  SANDBOX_WORK_MEM: z.string().default("16MB"),
  SANDBOX_TEMP_FILE_LIMIT: z.string().default("32MB"),
  SANDBOX_TTL_HOURS: z.coerce.number().int().positive().default(24),
  SANDBOX_POOL_MAX: z.coerce.number().int().positive().default(10),
  ANALYTICS_ENABLED: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
});

export type AppConfig = z.infer<typeof envSchema>;

let cached: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    if (process.env.NODE_ENV === "production") {
      throw new Error(`Geçersiz ortam yapılandırması: ${msg}`);
    }
    console.warn("[config] doğrulama uyarıları:", msg);
    cached = envSchema.parse({});
    return cached;
  }
  cached = parsed.data;
  return cached;
}

/** Testlerde config önbelleğini sıfırla */
export function resetConfigCache() {
  cached = null;
}
