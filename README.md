# CodeLab VTYS

Türkçe, dark-first bir öğrenme platformu: W3Schools tarzı dersler, canlı Try-it editörü ve VTYS odaklı **DB Lab** (otomatik şema + örnek veri).

> HTML · CSS · JavaScript · SQL (+ MySQL / PostgreSQL / MongoDB giriş)  
> Hibrit SQL: tarayıcıda `sql.js` · sunucuda izole PostgreSQL sandbox

---

## Özellikler

| Alan | Ne var? |
|------|---------|
| **Dersler** | MDX içerik pipeline, 7 track, ön/sonraki ders, TOC, arama |
| **Try it** | Gömülü panel + tam sayfa `/tryit` (HTML/CSS/JS, konsol, paylaşım) |
| **SQL Lab** | SQLite veya PostgreSQL; örnek Shop/HR DB; sorgu geçmişi; CSV/JSON |
| **DB Lab** | Alan adedi veya FK’li çoklu tablo üretimi, ER diyagramı, paylaşılabilir şema |
| **Referans** | SQL fonksiyon sözlüğü (motor farkları notlarıyla) |
| **Kalite** | Vitest, Playwright, GitHub Actions, rate limit, sandbox kotaları |

---

## Teknoloji

- **Frontend / app:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Monaco
- **İçerik:** MDX (`next-mdx-remote`), gray-matter, remark-gfm
- **Veri:** Drizzle ORM, PostgreSQL 16 (Docker), istemci `sql.js`
- **Test / CI:** Vitest, Playwright, GitHub Actions

---

## Hızlı başlangıç

### Gereksinimler

- Node.js 20+
- npm
- (İsteğe bağlı) Docker — gerçek PostgreSQL motoru için

### Kurulum

```bash
# Depoyu klonlayın
git clone https://github.com/hbozcal/codelab-vtys.git
cd codelab-vtys

# Ortam dosyası
copy .env.example apps\web\.env   # Windows
# cp .env.example apps/web/.env   # macOS / Linux

# (İsteğe bağlı) Postgres
docker compose up -d

cd apps/web
npm install --legacy-peer-deps
npm run db:push                   # Postgres ayaktaysa şema
npm run dev
```

Uygulama: [http://localhost:3000](http://localhost:3000)

Docker yoksa da **Hızlı (SQLite)** motoru, dersler, Try it ve DB Lab üreticisi çalışır. PostgreSQL yalnızca “Gerçek” SQL motoru ve sandbox oturumları içindir.

---

## Komutlar

```bash
cd apps/web

npm run dev              # geliştirme sunucusu
npm run build            # üretim derlemesi (önce content:validate)
npm run lint
npm run typecheck
npm run test             # Vitest
npm run test:e2e         # Playwright (önce: npx playwright install chromium)

npm run content:validate # MDX doğrulama + arama kataloğu
npm run new:lesson -- --track sql --slug ornek --title "Örnek" --section "SQL" --order 20
```

---

## Proje yapısı

```text
├── apps/web/                 # Next.js uygulaması
│   ├── content/lessons/      # MDX dersler (tek kaynak)
│   ├── src/app/              # App Router sayfaları & API
│   ├── src/components/       # UI, playground, DB Lab, MDX
│   ├── src/lib/              # ders loader, SQL, güvenlik, config
│   └── e2e/                  # Playwright
├── design/                   # tasarım token’ları
├── docs/                     # faz kabul raporları
├── docker-compose.yml        # Postgres 16
└── .github/workflows/        # CI
```

---

## Önemli rotalar

| Yol | Açıklama |
|-----|----------|
| `/` | Ana sayfa |
| `/tutorials/[track]/[slug]` | Ders + Try-it |
| `/tryit` · `/tryit/[id]` | Tam ekran editör · paylaşılan snippet |
| `/db-lab` | Şema sihirbazı · örnek DB · ER · paylaşım |
| `/references/sql` | SQL fonksiyon referansı |
| `/api/sql/run` | PostgreSQL sandbox |
| `/api/db/generate` · `/api/db/schemas` | Üretim · şema kaydı |
| `/api/snippets` | Try it paylaşımı |

---

## Yol haritası

| Faz | Konu | Durum |
|-----|------|--------|
| 0 | Altyapı, CI, güvenlik, telemetri | Tamam |
| 1 | Navigasyon / site kabuğu | Tamam |
| 2 | MDX içerik pipeline | Tamam |
| 6 | SQL / VTYS derinleştirme | Tamam |
| 3 | Try it editörü | Tamam |
| 4 | Exercises / Quiz / Sınav | Bekliyor |
| 5 | Hesap ve gamification | Bekliyor |
| 7–10 | İçerik genişleme, Spaces, i18n… | Bekliyor |

Kabul raporları: [`docs/`](./docs/) · Değişiklik günlüğü: [`CHANGELOG.md`](./CHANGELOG.md)

---

## İçerik katkısı

Yeni ders = tek MDX dosyası. Ayrıntılar: [`apps/web/CONTRIBUTING-CONTENT.md`](./apps/web/CONTRIBUTING-CONTENT.md)

```bash
cd apps/web
npm run new:lesson -- --track html --slug forms --title "HTML Forms" --section "HTML Forms" --order 10
npm run content:validate
```

---

## Standartlar

- **Erişilebilirlik:** WCAG 2.2 AA — [`ACCESSIBILITY.md`](./ACCESSIBILITY.md)
- **Tasarım:** Material Design 3 token’ları — [`design/tokens.css`](./design/tokens.css)
- **Kullanılabilirlik:** ISO 9241-210 ilkeleri

---

## Lisans

Bu depo akademik / ders projesi amaçlıdır. Ticari kullanım için ayrıca izin gerekir.
