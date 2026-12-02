# Faz 2 — Kabul kriterleri raporu

Tarih: 2026-12-02  
Durum: Uygulandı

## Kriterler

| Kriter | Sonuç | Kanıt |
|--------|--------|--------|
| MDX pipeline (next-mdx-remote/rsc + gray-matter + remark-gfm) | OK | `LessonMdx`, `load-content.ts` |
| Frontmatter şeması (Zod) | OK | `frontmatter.ts` |
| ~25 ders MDX’e taşındı, URL sürekliliği | OK | `content/lessons/**`, `/tutorials/[track]/[slug]` |
| GreenBox, Note, Warning, Compare, CodeBlock, TryIt | OK | `src/components/mdx/*` |
| `content:validate` + prebuild | OK | slug/order/related/link/{ } kontrolleri |
| `generated-catalog.json` (istemci arama, fs yok) | OK | `content:catalog` / validate sonu |
| `new:lesson` CLI | OK | `npm run new:lesson -- …` |
| Print CSS (nav/sidebar gizli) | OK | `globals.css` `@media print` |
| Sitemap dersleri içerir | OK | `src/app/sitemap.ts` |
| Katkı rehberi | OK | `apps/web/CONTRIBUTING-CONTENT.md` |
| Build / typecheck | OK | `npm run build` |

## Varsayımlar

1. Quiz / Exercise MDX bileşenleri Faz 4 yer tutucu.
2. Eski TS ders veri dosyası kaldırıldı; kaynak tek: `content/lessons`.
3. İstemci araması yalnızca üretilmiş JSON indeksi kullanır (Node `fs` yok).
