# Faz 6 — Kabul kriterleri raporu

Tarih: 2026-12-02  
Durum: Uygulandı

## Kriterler

| Kriter | Sonuç | Kanıt |
|--------|--------|--------|
| Hazır örnek DB (Shop / HR) tek tık yükle-sıfırla | OK | `sample-databases.ts`, DB Lab + playground |
| SQL ileri dersler (GROUP BY… window) | OK | `content/lessons/sql/sql-ileri/*` |
| SQL Reference (fonksiyonlar + motor farkları) | OK | `/references/sql`, `reference.ts` |
| ER diyagramı DB Lab şemasından | OK | `ErDiagram` + `graphFromSql` / `generateDatabase.er` |
| CSV/JSON dışa aktarma (UTF-8 BOM) | OK | `export.ts`, ResultGrid; unit test |
| Sorgu geçmişi | OK | `SqlPlayground` localStorage |
| DB Lab kolon/tip/FK/çoklu tablo + seed | OK | gelişmiş sihirbaz + `generateDatabase.tables` |
| Paylaşılabilir şema ID | OK | `POST/GET /api/db/schemas`, `/db-lab?schema=` |
| MySQL / PostgreSQL / MongoDB mini track | OK | dersler + nav available |
| Sandbox güvenliği entegrasyonu | OK | mevcut Faz 0 guard; generate/schemas rate limit |

## Varsayımlar

1. Şema kalıcılığı dosya tabanlı (`.data/schemas`); Drizzle `generatedSchemas` tablosu sonraki iyileştirmede senkronlanabilir.
2. MongoDB Try-it HTML/JSON örneğidir (sunucu Mongo yok).
3. Pencere fonksiyonları sql.js sürümüne bağlıdır; PostgreSQL motoru tercih edilebilir.
