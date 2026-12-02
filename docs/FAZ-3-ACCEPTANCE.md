# Faz 3 — Kabul kriterleri raporu

Tarih: 2026-12-02  
Durum: Uygulandı

## Kriterler

| Kriter | Sonuç | Kanıt |
|--------|--------|--------|
| `/tryit` tam sayfa HTML/CSS/JS (Monaco) + sandbox iframe | OK | `code-playground-core.tsx`, `app/tryit/*` |
| Bölme yönü, yeniden boyut, font/tema | OK | yerel tercihler `codelab_tryit_prefs` |
| Sıfırla, Çalıştır (Ctrl+Enter), oto-çalıştır | OK | araç çubuğu + kısayol |
| Konsol paneli (log/warn/error, runtime) | OK | `postMessage` köprüsü + konsol UI |
| Uyarı/hata paneli | OK | Monaco işaretleri + runtime |
| Kaydet/Paylaş `.data/snippets/`, API, rate limit | OK | `snippet-store`, `/api/snippets` |
| `/tryit?s=` ve `/tryit/[id]`, read-only + Fork | OK | sayfa + istemci yükleme |
| Ders `<TryIt>` aynı çekirdek + tam sayfa link | OK | `html-playground`, `try-it.tsx` |
| Çok dosyalı proje tipi (Spaces hazırlığı) | OK | `PlaygroundProject` / `PlaygroundFile` |
| Markalı yeşil sonuç çubuğu | OK | `ResultChrome` |
| Sonsuz döngü üst sayfayı dondurmaz | OK | `sandbox="allow-scripts"` + heartbeat timeout |
| Vitest (parse/id) | OK | `parse.test.ts`, `snippet-id.test.ts` |
| E2E smoke `/tryit` | OK | `e2e/tryit.spec.ts` |

## Manuel doğrulama

1. `npm run dev` → `/tryit` — kod yaz, **Çalıştır**, önizleme ve konsolu kontrol et.
2. `console.log` ekle — konsolda zaman damgası görünmeli.
3. **Kaydet / Paylaş** — yeni sekmede `/tryit/[id]` aynı kodu açmalı.
4. HTML dersinde embed → **Try it Yourself »** tam editörü açmalı.
5. `while(true){}` JS — yalnızca iframe etkilenir; üst sayfa yanıt verir.