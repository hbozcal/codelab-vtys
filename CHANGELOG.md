# Changelog

## [Unreleased] — Senior maturity (feat/senior-maturity)

### Added (continued)
- Auth.js demo credentials oturumu; snippet/şema kota + 30g TTL
- Monaco lazy-load; CI job split; Postgres E2E; robots.ts; ADR/runbook/CONTRIBUTING
- Glossary + MySQL/Postgres/Mongo `vs-sql` dersleri

### Security / Ops
- CRON_SECRET zorunlu (fail-open kapatıldı); Redis/Upstash rate limit; CSP başlıkları; SQL keyword allowlist
- Docker standalone imaj + compose `web`; `/api/health` + `/api/ready`; sandbox cleanup cron workflow

### Architecture / Product
- Snippet/şema Postgres kalıcılığı + Drizzle migration; Sentry opsiyonel; feature flags ile stub nav gizleme
- Lesson progress + continue UI; Exercises motoru (6 quiz); error boundaries; coverage + axe E2E

## [0.6.0] — Faz 3 — Gelişmiş Try it Yourself editörü

### Added
- Tam sayfa `/tryit` — sekmeli HTML/CSS/JS (Monaco), sandbox önizleme, konsol ve hata panelleri
- Bölme yönü, sürükle-bırak boyut, font/tema ve oto-çalıştır
- Snippet paylaşımı: `.data/snippets/`, `POST/GET /api/snippets`, `/tryit?s=` ve `/tryit/[id]`
- Ders embed playground ile aynı çekirdek; **Try it Yourself »** tam sayfaya link
- `PlaygroundProject` çok dosya modeli (Spaces hazırlığı)
- Vitest: parse/snippet-id; Playwright: `e2e/tryit.spec.ts`

### Changed
- `html-playground` — `CodePlaygroundCore` üzerine yükseltildi

## [0.5.0] — Faz 6 — SQL / VTYS derinleştirme

### Added
- Örnek DB setleri (Shop, HR) — tek tık yükle/sıfırla
- SQL İleri dersleri: GROUP BY, HAVING, alt sorgu, indeks, view, transaction, kısıt, normalizasyon, pencere fonksiyonları
- SQL Functions referansı (`/references/sql`) + motor farkları
- ER diyagramı (DB Lab / örnek şemadan)
- Sonuç CSV (UTF-8 BOM) / JSON dışa aktarma; sorgu geçmişi
- DB Lab gelişmiş mod: kolon adı/tip, FK, çoklu tablo, tohumlu üretim
- Paylaşılabilir şema ID (`/api/db/schemas`, `/db-lab?schema=`)
- MySQL / PostgreSQL / MongoDB mini track giriş dersleri

### Changed
- `generateDatabase` çoklu tablo + ER çıktısı; generate API genişletildi

## [0.4.0] — Faz 2 — MDX içerik pipeline

### Added
- `content/lessons/**/*.mdx` kaynakları + Zod frontmatter
- `next-mdx-remote/rsc` ile ders render; GreenBox, Note, Warning, Compare, CodeBlock, TryIt
- `content:validate` (slug/order/related/link/{ } kontrolleri) + prebuild
- `content:catalog` → `generated-catalog.json` (istemci araması, fs yok)
- `new:lesson` CLI ve `CONTRIBUTING-CONTENT.md`
- Print stilleri, sitemap ders URL’leri

### Changed
- Ders içeriği TS veri dosyasından MDX’e taşındı; URL’ler korundu

## [0.3.0] — Faz 1 — Navigasyon ve site kabuğu

### Added
- Tutorials mega-menü (kategori → konu, veri odaklı)
- Uzun topic bar + kaydırma okları + “Yakında” rozetleri
- Mobil hamburger drawer
- Global arama (Ctrl+K / `/`) — flex/join indeksi
- Light/Dark tema anahtarı (localStorage + sistem tercihi)
- Footer (sitemap, politikalar, sosyal, dil seçici TR)
- Ders: breadcrumb, gruplu sidebar, sticky TOC, sağ rail (sertifika CTA)
- Yer tutucu sayfalar: References, Certificates, Spaces, Upgrade, Sign In/Up, legal, coming-soon

### Changed
- Layout: overflow-x koruması, footer her sayfada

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
