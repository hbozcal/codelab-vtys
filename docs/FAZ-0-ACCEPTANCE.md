# Faz 0 — Kabul kriterleri raporu

Tarih: 2026-12-02  
Durum: Uygulandı — yerelde lint/typecheck/unit/build + Playwright 5/5 geçti (2026-12-02)

## Kriterler

| Kriter | Sonuç | Kanıt |
|--------|--------|--------|
| PR’da CI lint/typecheck/unit/build/e2e | Hazır | `.github/workflows/ci.yml` |
| Rate limit aşımında 429 | Uygulandı | `rate-limit.ts` + `e2e/rate-limit.spec.ts` (CI’da `RATE_LIMIT_MAX=5`) |
| Ağır sorgu timeout | Uygulandı | `SET LOCAL statement_timeout` sandbox’ta |
| Kiracı izolasyonu | Uygulandı (varsayımlı) | `sandbox_<id>` şema + opsiyonel rol; cgroup yok |
| TTL temizlik | Uygulandı | `POST /api/admin/sandbox-cleanup` |
| Config + Sentry hook + analytics | Uygulandı | `config.ts`, `sentry.ts`, `analytics/` |
| README/CHANGELOG | Uygulandı | kök `README.md`, `CHANGELOG.md` |

## Varsayımlar (kodda da notlu)

1. Rate limit tek process Map; horizontal scale için Redis gerekir.
2. Bellek/CPU: Postgres `work_mem` + `temp_file_limit` + `statement_timeout`; OS cgroup yok.
3. `CREATE ROLE` başarısız olursa şema-only izolasyona düşülür.
4. Sentry SDK kurulmadı; DSN olsa bile log hook — tam SDK Faz 10.
5. E2E rate-limit testi yalnızca `RATE_LIMIT_MAX ≤ 10` iken çalışır.

## Yerel komutlar

```bash
cd apps/web
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
RATE_LIMIT_MAX=5 npm run test:e2e
```
