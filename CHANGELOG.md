# Changelog

## [0.2.0] — Faz 0 — Temel altyapı ve kalite zemini

### Added
- Zod tabanlı `getConfig()` ortam doğrulaması
- Sentry uyumlu no-op/hook (`src/lib/observability/sentry.ts`)
- Analytics soyutlaması (console / no-op adapter) + `PageViewTracker`
- API rate limiting (IP + oturum), body size limiti, abuse log
- PostgreSQL sandbox: şema izolasyonu, opsiyonel rol, `statement_timeout` / `work_mem` / `temp_file_limit`, TTL cleanup API
- Vitest birim testleri
- Playwright E2E (ders, Try it SQL, DB Lab, rate limit)
- GitHub Actions CI (lint, typecheck, unit, build, e2e + Postgres service)

### Changed
- `/api/sql/run` ve `/api/db/generate` güvenlik katmanı ile sarıldı

### Assumptions
- Rate limit in-memory (tek instance); Redis sonraki faz
- CPU cgroup kotası Docker host seviyesinde; uygulama `work_mem` + timeout kullanır
- CREATE ROLE yetkisi yoksa yalnızca şema izolasyonu uygulanır
