# ADR 0002: Demo kimlik bilgileri ile Auth.js oturumu

## Durum

Kabul edildi (geçici / demo).

## Bağlam

Navigasyonda Sign In, ilerleme API’sinde oturumlu kullanıcı önceliği ve gelecekteki kullanıcıya özel özellikler için bir kimlik katmanı gerekir. Tam kullanıcı kaydı ve OAuth entegrasyonu henüz kapsam dışıdır.

## Karar

- **Auth.js (NextAuth v5)** `Credentials` sağlayıcısı kullanılır.
- Tek demo kullanıcı: `AUTH_DEMO_EMAIL` / `AUTH_DEMO_PASSWORD` (varsayılan `demo@codelab.local` / `demo1234`).
- Şifre doğrulaması **bcryptjs** ile yapılır (demo parolası çalışma anında hash’lenir ve karşılaştırılır).
- Oturum stratejisi **JWT**; `auth()`, `signIn`, `signOut` export edilir.
- `AUTH_SECRET` tanımlı değilse kimlik doğrulama **devre dışı** kalır; build ve misafir akışları bozulmaz.

## Güvenlik notları

- Bu yapılandırma **yalnızca demo ve geliştirme** içindir.
- Üretimde gerçek kullanıcı deposu, parola politikası ve OAuth/SSO kullanılmalıdır.
- Demo parolasını repoya sabit kodlamayın; ortam değişkeni kullanın.

## Sonuçlar

- `getSessionUser()` API’lerde cookie oturumuna göre öncelikli kullanıcı kimliği sağlar.
- `requireAuth()` korumalı route’lar için 401 `apiError` döner.
- Snippet/şema kayıtları misafir olarak kalabilir; `userId` kolonu ileride eklenebilir.