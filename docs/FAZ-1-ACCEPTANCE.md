# Faz 1 — Kabul kriterleri raporu

Tarih: 2026-12-02  
Durum: Uygulandı

## Kriterler

| Kriter | Sonuç | Kanıt |
|--------|--------|--------|
| Mega-menü + topic bar veri odaklı | OK | `src/lib/catalog/navigation.ts` |
| Mobil hamburger/drawer | OK | `mobile-nav.tsx` |
| Breadcrumb, gruplu sidebar, TOC, sağ panel | OK | ders şablonu |
| Footer + dil seçici (TR) | OK | `site-footer.tsx` |
| Light/Dark tema | OK | `theme-provider` + CSS token’lar |
| Global arama `/` veya Ctrl+K | OK | `global-search.tsx` |
| Arama flex/join | OK | unit + E2E |
| Menüler klavye/ARIA | OK | mega `aria-expanded`, dialog, Escape |
| 360px yatay scroll yok | OK | E2E `nav-search.spec.ts` |

## Varsayımlar

1. Sign In/Up, Certificates, Spaces, Upgrade, References şimdilik yer tutucu sayfalar (Faz 5/8/9).
2. Sticky TOC masaüstünde sağ kolon; mobilde içerik üstünde.
3. Tema varsayılanı dark; sistem tercihi + localStorage.
