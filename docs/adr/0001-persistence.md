# ADR 0001: Snippet ve şema kalıcılığı için PostgreSQL

## Durum

Kabul edildi.

## Bağlam

Try-it paylaşım linkleri ve DB Lab şema linkleri uygulama yeniden başlatıldığında da erişilebilir olmalı. Erken prototipte `.data` dizini veya yerel JSON dosyaları düşünüldü.

## Karar

Snippet (`snippets`) ve üretilmiş şema (`generated_schemas`) kayıtları **PostgreSQL** üzerinde Drizzle ORM ile saklanır.

Geliştirme ortamında veritabanı yoksa bellek içi `Map` yedekleri kullanılır (`shouldUsePostgresStore()`).

## Gerekçe

| Ölçüt | PostgreSQL | Yerel `.data` |
|-------|------------|----------------|
| Çok instance / serverless | Uygun | Dosya kilidi ve paylaşım sorunlu |
| Yedekleme ve gözlemlenebilirlik | Standart DB araçları | Dağınık dosyalar |
| Tutarlılık | ACID | Manuel eşitleme |
| Operasyon | Mevcut `DATABASE_URL` pipeline | Ek disk yönetimi |

## Sonuçlar

- Üretimde `DATABASE_URL` ve migration (`npm run db:migrate`) zorunludur.
- TTL ve günlük kayıt kotası store + API katmanında uygulanır (ADR dışı operasyonel politika).
- İleride kullanıcı kimliği (`userId`) kolonu eklenebilir; şu an misafir oturumu cookie tabanlıdır.