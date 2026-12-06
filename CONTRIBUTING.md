# Katkıda bulunma

CodeLab VTYS’ye katkılarınızı bekliyoruz. Bu depo tek uygulama (`apps/web`) ve kök dokümantasyon içerir.

## Nereden başlamalı?

1. **İçerik (dersler, egzersizler)** — [`apps/web/CONTRIBUTING-CONTENT.md`](./apps/web/CONTRIBUTING-CONTENT.md)  
   Yeni ders: `npm run new:lesson` ( `apps/web` içinde ). MDX doğrulama: `npm run content:validate`.

2. **Uygulama kodu** — `apps/web/src`  
   Tip kontrolü: `npm run typecheck`  
   Test: `npm run test` · E2E: `npm run test:e2e`

3. **Mimari kararlar** — [`docs/adr/`](./docs/adr/)  
4. **Üretim işletimi** — [`docs/runbooks/production.md`](./docs/runbooks/production.md)

## Dal (branch) akışı

- `main` — kararlı hat; doğrudan push yerine PR tercih edin.
- Özellik / iyileştirme: `feat/<kısa-açıklama>` veya `fix/<kısa-açıklama>`
- Örnek: `feat/senior-maturity`

## Pull request

- Küçük, odaklı değişiklikler.
- İçerik değişikliğinde `content:validate` ve ilgili testler yeşil olmalı.
- Güvenlik: secret, `.env` veya kişisel veri commit’lemeyin.

## Commit mesajları

Kısa, Türkçe veya İngilizce imperative:

- `feat: demo Auth.js credentials`
- `fix: snippet TTL 410 yanıtı`

## Sorular

Hata veya öneri için GitHub issue açın; kapsamı büyük özellikler için önce issue ile tartışın.