# CodeLab VTYS

[![CI](https://github.com/hbozcal/codelab-vtys/actions/workflows/ci.yml/badge.svg)](https://github.com/hbozcal/codelab-vtys/actions)
[![License](https://img.shields.io/badge/license-Academic-blue.svg)](./LICENSE)

**Türkçe, dark-first kod öğrenme platformu** — W3Schools tarzı dersler, canlı Try-it, VTYS odaklı DB Lab ve **Expo mobil istemci**.

> **Depo:** [https://github.com/hbozcal/codelab-vtys](https://github.com/hbozcal/codelab-vtys)  
> Ayrıntılı git bilgisi: [`REPOSITORY.md`](./REPOSITORY.md)

HTML · CSS · JavaScript · SQL · MySQL · PostgreSQL · MongoDB  
Web: Next.js 15 · Mobil: Expo Router · Monorepo: npm workspaces

---

## Özellikler

| Alan | Web (`apps/web`) | Mobil (`apps/mobile`) |
|------|------------------|------------------------|
| **Dersler** | 7 track × ~40 MDX ders, TOC, arama | Katalog + özet markdown + tam ders WebView; `tryIt` starter native |
| **Try it** | Monaco, snippet paylaşımı | Native HTML/CSS/JS playground + `/api/snippets` |
| **SQL / DB Lab** | sql.js + Postgres sandbox, ER, şema paylaşımı | SqlRunner, örnek DB, şema kaydet/yükle, offline SQLite yedek |
| **Alıştırmalar** | Yerel sql.js grading | `GET /api/exercises` + sunucu `.../grade` (cevap anahtarı yok) |
| **Sertifikalar** | Sınav + PDF + doğrulama | Aynı API; public exam; offline okuma cache |
| **AI tutor** | Ders paneli | TutorSheet → `/api/ai/tutor` |
| **Auth** | Auth.js (demo) | `POST /api/auth/mobile` (+ register) Bearer oturum |
| **i18n** | next-intl TR/EN | i18next TR/EN + API hata çevirisi |

---

## Depo bağlantısı

```bash
git clone https://github.com/hbozcal/codelab-vtys.git
cd codelab-vtys
```

| | URL |
|---|-----|
| GitHub | https://github.com/hbozcal/codelab-vtys |
| Clone (HTTPS) | `https://github.com/hbozcal/codelab-vtys.git` |
| Issues | https://github.com/hbozcal/codelab-vtys/issues |
| CI | https://github.com/hbozcal/codelab-vtys/actions |

---

## Hızlı başlangıç

### Gereksinimler

- Node.js **20+**
- npm 10+
- (İsteğe bağlı) Docker — PostgreSQL sandbox için

### Kurulum

```bash
git clone https://github.com/hbozcal/codelab-vtys.git
cd codelab-vtys

# Ortam
copy .env.example apps\web\.env       # Windows
copy .env.example apps\mobile\.env
# cp .env.example apps/web/.env && cp .env.example apps/mobile/.env   # macOS/Linux

# Bağımlılıklar (monorepo kökü)
npm install --legacy-peer-deps

# (İsteğe bağlı) Postgres
docker compose up -d
npm run db:push -w web
```

### Çalıştırma

```bash
# Web + API  →  http://localhost:3000
npm run dev

# Mobil (Expo) — ayrı terminal; API için web ayakta olmalı
npm run content:sync -w mobile   # katalog / public exercises-exams
npm run dev:mobile               # Metro / Expo Go / --web
```

| Uygulama | Adres |
|----------|--------|
| Web | http://localhost:3000 |
| Expo Metro | http://localhost:8081 |
| Deep link şeması | `codelab://…` |

Demo giriş (web + mobil token): `demo@codelab.local` / sunucudaki `AUTH_DEMO_PASSWORD` (ör. `demo1234`).  
`AUTH_SECRET` web `.env` içinde zorunlu (mobil Bearer için).

---

## Monorepo yapısı

```text
codelab-vtys/
├── apps/
│   ├── web/                 # Next.js 15 App Router
│   └── mobile/              # Expo Router istemci
├── packages/
│   ├── content-utils/       # TrackId, grader, public exam/exercise
│   ├── db/                  # Drizzle şema
│   ├── ui-tokens/
│   └── tsconfig/
├── design/                  # Tasarım token CSS
├── docs/                    # Faz / ADR / runbook
├── docker-compose.yml
├── REPOSITORY.md            # Git bağlantıları
└── README.md
```

| Paket | Rol |
|-------|-----|
| `apps/web` | Öğrenme sitesi + tüm REST API |
| `apps/mobile` | Expo istemci — bkz. [`apps/mobile/README.md`](./apps/mobile/README.md), [`MATURITY.md`](./apps/mobile/MATURITY.md) |
| `@codelab/content-utils` | Paylaşılan grading / public tipler |
| `@codelab/db` | Ortak Drizzle tabloları |

---

## Önemli API’ler

| Endpoint | Açıklama |
|----------|----------|
| `POST /api/sql/run` | Postgres sandbox |
| `POST /api/db/generate` · `/api/db/schemas` | Şema üret / kaydet |
| `GET/POST /api/progress` | İlerleme (cookie veya Bearer) |
| `POST /api/auth/mobile` · `/register` | Mobil oturum jetonu |
| `GET /api/certificates/exam/[track]` | Public sınav (cevap yok) |
| `POST /api/certificates` · `GET .../[code]` | Notlandırma / doğrulama |
| `GET /api/exercises` · `POST .../[id]/grade` | Public alıştırma + sunucu notu |
| `POST /api/ai/tutor` | AI öğretmen |
| `POST/GET /api/snippets` | Try-it paylaşımı |

---

## Komutlar

```bash
npm run dev                 # web
npm run build               # web production
npm run test                # web Vitest
npm run typecheck -w web
npm run typecheck -w mobile
npm run test -w mobile
npm run content:validate -w web
npm run content:sync -w mobile
npm run test:e2e -w web
```

---

## Yol haritası (özet)

| Alan | Durum |
|------|--------|
| MDX ders pipeline, Try-it, DB Lab, CI | Tamam |
| Sertifika / alıştırma (sunucu notlandırma) | Tamam |
| next-intl + mobil i18n | Tamam |
| Expo mobil companion | Tamam (bkz. maturity gaps) |
| OAuth / Spaces ürünü | Planlı / placeholder |

Değişiklik günlüğü: [`CHANGELOG.md`](./CHANGELOG.md) · Dokümanlar: [`docs/`](./docs/)

---

## Standartlar

- Erişilebilirlik: WCAG 2.2 AA — [`ACCESSIBILITY.md`](./ACCESSIBILITY.md)
- Tasarım: Material Design 3 — [`design/tokens.css`](./design/tokens.css)
- İçerik katkısı: [`apps/web/CONTRIBUTING-CONTENT.md`](./apps/web/CONTRIBUTING-CONTENT.md)

---

## Lisans

Akademik / ders projesi. Ticari kullanım için ayrıca izin gerekir.  
Lisans dosyası: [`LICENSE`](./LICENSE)
