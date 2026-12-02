# CodeLab VTYS

W3Schools benzeri, Türkçe içerikli, dark-first öğrenme platformu: konu anlatımı, örnek kod, Try-it playground ve otomatik veritabanı üretimi.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind + shadcn/ui
- Playground: Monaco, HTML/CSS/JS iframe, `sql.js` (hızlı), PostgreSQL (gerçek)
- DB Lab: sayısal/metinsel alan adedinden şema + örnek veri
- Kalite: Vitest, Playwright, GitHub Actions CI, rate limit, sandbox kotaları

## Hızlı başlangıç

```bash
# (İsteğe bağlı) Postgres — Gerçek SQL motoru için
docker compose up -d

copy .env.example apps\web\.env

cd apps\web
npm install --legacy-peer-deps
npm run db:push
npm run dev
```

Uygulama: [http://localhost:3000](http://localhost:3000)

> Docker çalışmıyorsa **Hızlı (SQLite)** motoru ve DB Lab üreticisi yine de tam çalışır.

## Kalite komutları

```bash
cd apps/web
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

CI: [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)  
Faz 0 kabul: [`docs/FAZ-0-ACCEPTANCE.md`](./docs/FAZ-0-ACCEPTANCE.md)  
Faz 1 kabul: [`docs/FAZ-1-ACCEPTANCE.md`](./docs/FAZ-1-ACCEPTANCE.md)  
Faz 2 kabul: [`docs/FAZ-2-ACCEPTANCE.md`](./docs/FAZ-2-ACCEPTANCE.md)  
Faz 3 kabul: [`docs/FAZ-3-ACCEPTANCE.md`](./docs/FAZ-3-ACCEPTANCE.md)  
Faz 6 kabul: [`docs/FAZ-6-ACCEPTANCE.md`](./docs/FAZ-6-ACCEPTANCE.md)  
Changelog: [`CHANGELOG.md`](./CHANGELOG.md)  
İçerik katkısı: [`apps/web/CONTRIBUTING-CONTENT.md`](./apps/web/CONTRIBUTING-CONTENT.md)

## Yol haritası (yeni faz promptları)

| Faz | Konu | Durum |
|-----|------|--------|
| 0 | Altyapı, CI, güvenlik, telemetri | **Tamam** |
| 1 | Navigasyon / site kabuğu | **Tamam** |
| 2 | MDX içerik pipeline | **Tamam** |
| 6 | SQL/VTYS derinleştirme | **Tamam** |
| 3 | Tryit editörü | **Tamam** |
| 4–5, 7–10 | Exercises, Auth, içerik, Spaces… | Bekliyor |

## Rotalar

| Yol | Açıklama |
|-----|----------|
| `/` | Ana sayfa |
| `/tutorials/[track]` | Track ana sayfası |
| `/tutorials/[track]/[slug]` | Ders + Try-it |
| `/exercises` | Alıştırmalar |
| `/tryit` | Gelişmiş HTML/CSS/JS editörü |
| `/tryit/[id]` | Paylaşılan snippet (salt okunur + Fork) |
| `/db-lab` | Otomatik veritabanı sihirbazı |
| `/api/snippets` | Kod snippet kaydı / okuma |
| `/api/sql/run` | PostgreSQL sandbox |
| `/api/db/generate` | Şema üretici |
| `/api/admin/sandbox-cleanup` | TTL temizlik |

## Standartlar

- WCAG 2.2 AA — [ACCESSIBILITY.md](./ACCESSIBILITY.md)
- Material Design 3 — [design/tokens.css](./design/tokens.css)
- ISO 9241-210 kullanılabilirlik ilkeleri
