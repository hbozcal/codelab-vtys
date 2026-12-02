# İçerik katkı rehberi (MDX)

## Yeni ders ekleme

```bash
cd apps/web
npm run new:lesson -- --track html --slug forms --title "HTML Forms" --section "HTML Forms" --order 10
```

Tek dosya oluşur: `content/lessons/<track>/<section-slug>/<slug>.mdx`  
URL otomatik: `/tutorials/<track>/<slug>` — **kaynak koduna dokunmaya gerek yok.**

## Frontmatter zorunlu alanlar

| Alan | Açıklama |
|------|----------|
| title, track, slug, order, section, summary | zorunlu |
| duration, tags, keywords, related | önerilir |
| quiz, exercise | şimdilik null / Faz 4 id |
| example, tryIt | isteğe bağlı |

## MDX bileşenleri

- `<GreenBox title="...">` — vurgu kutusu
- `<Note>`, `<Warning>`
- `<Compare leftTitle rightTitle left right>`
- `<CodeBlock lang title>` veya fenced ` ```lang `
- `<TryIt lang code seedSql />` (veya frontmatter `tryIt` + sayfa şablonu)
- `<Quiz />`, `<Exercise />` — Faz 4 yer tutucu

## Doğrulama

```bash
npm run content:validate
```

`npm run build` öncesinde otomatik çalışır (prebuild).

## Şablon akışı

Giriş → Anlatım → Örnek → How to → Özet → Quiz → Exercise
