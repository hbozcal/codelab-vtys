# Üretim runbook — CodeLab VTYS

## Önkoşullar

- Node.js 20+, PostgreSQL 16
- Ortam değişkenleri kök `.env.example` ile uyumlu (`apps/web/.env` veya platform secret’ları)

## Dağıtım kontrol listesi

### 1. Veritabanı

```bash
cd apps/web
npm run db:migrate
```

- `DATABASE_URL` erişilebilir olmalı.
- İlk deploy sonrası `npm run db:push` yalnızca acil geliştirme senaryolarında; tercih migration.

### 2. Zorunlu secret’lar

| Değişken | Amaç |
|----------|------|
| `AUTH_SECRET` | Auth.js JWT imzalama (yoksa demo giriş kapalı) |
| `CRON_SECRET` | `/api/admin/sandbox-cleanup` ve GitHub Actions cron |
| `DATABASE_URL` | Kalıcı veri |

Üretimde `ALLOW_INSECURE_CRON=false` bırakın.

### 3. Redis (rate limit / kotа)

Çok instance veya serverless için:

- `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (tercih), veya
- `REDIS_URL` (ioredis)

Yoksa rate limit bellek içi tek instance ile sınırlı kalır.

### 4. Sentry

- `SENTRY_DSN` — hata ve performans
- Release sürümünü CI/CD ile eşleyin

### 5. Sandbox temizliği

- GitHub Actions: `.github/workflows/sandbox-cleanup.yml`
- Repository secret: `CRON_SECRET`, deploy URL (`APP_URL` veya dokümantasyondaki isim)
- Manuel: `Authorization: Bearer <CRON_SECRET>` ile cleanup endpoint

### 6. Sağlık kontrolleri

| Endpoint | Beklenen |
|----------|----------|
| `GET /api/health` | 200 — süreç ayakta |
| `GET /api/ready` | 200 — DB ve kritik bağımlılıklar (varsa) |

Load balancer probe olarak `health`; trafik almadan önce `ready` kullanın.

### 7. Auth demo

- `AUTH_DEMO_EMAIL` / `AUTH_DEMO_PASSWORD` yalnızca demo içindir; üretimde devre dışı bırakın veya gerçek IdP’ye geçin.
- `NEXT_PUBLIC_FF_SIGNIN` ile nav’da Sign In aç/kapat.

### 8. Kalıcılık politikası

- `PERSISTENCE_DAILY_SAVE_MAX` (varsayılan 20) — günlük snippet/şema kaydı
- 30 gün TTL — süresi dolan kayıtlar okunurken silinir, API `410 Gone`

## Rollback

1. Önceki container/image etiketine dönün.
2. DB migration geri alma gerekiyorsa yedekten restore (otomatik down migration yok).
3. `ready` ve kritik smoke: `npm run smoke` (apps/web).