# Accessibility — CodeLab VTYS

WCAG 2.2 AA, Material Design 3 focus patterns ve ISO 9241-210 kullanılabilirlik ilkeleri.

## Eşleme

| Gereksinim | Uygulama |
|------------|----------|
| 1.4.3 Contrast (AA) | Koyu yüzey `#15202B` + beyaz metin; birincil `#04AA6D` CTA |
| 2.1.1 Keyboard | Skip link, sidebar/nav linkleri, motor seçici `aria-pressed` |
| 2.4.1 Bypass Blocks | `SkipLink` → `#main-content` |
| 2.4.7 Focus Visible | `--md-sys-color-focus-ring` / `box-shadow` focus halkası |
| 3.3.1 Error Identification | Form ve SQL hataları `role="alert"` metinle |
| 4.1.2 Name Role Value | Landmark’lar, tablo `scope`, iframe `title` |
| Motion | `prefers-reduced-motion` ile animasyonlar kısıtlanır |

## ISO 9241-210

- Net görev akışı: ders → örnek → Try-it → DB Lab
- Geri bildirim: Run durumu, sonuç grid, hata mesajları
- Hata önleme: SQL denylist, alan adedi limitleri, identifier sanitize

## Manuel kontrol listesi

1. Tab ile yalnızca görünür odak sırası
2. Ana sayfa → SQL dersi → Run → sonuç tablosu
3. DB Lab üret → önizleme → playground’a yükle → SELECT
4. Ekran okuyucu: `h1` ve `nav` etiketleri duyulur
