const KEYWORD_HINTS: { pattern: RegExp; reply: string }[] = [
  {
    pattern: /\bselect\b/i,
    reply:
      "SELECT ile tablodan sütun seçersin. Örnek: `SELECT ad, soyad FROM ogrenci;` — önce hangi sütunları, sonra hangi tablodan istediğini yaz.",
  },
  {
    pattern: /\bwhere\b/i,
    reply:
      "WHERE satırları filtreler. Örnek: `SELECT * FROM urun WHERE fiyat > 100;` — koşul yanlışsa sonuç boş dönebilir.",
  },
  {
    pattern: /\bjoin\b/i,
    reply:
      "JOIN iki tabloyu ortak anahtarla birleştirir. INNER JOIN yalnızca eşleşen satırları döndürür; hangi sütunların eşleştiğini netleştir.",
  },
  {
    pattern: /\bflex\b/i,
    reply:
      "Flexbox: `display: flex` ile öğeleri satır veya sütun hizalarsın. `justify-content` ana eksen, `align-items` çapraz eksen içindir.",
  },
  {
    pattern: /\bfunction\b|=>|arrow/i,
    reply:
      "JavaScript fonksiyonu tekrar kullanılabilir bloktur. `function selam(a) { return a; }` veya `(a) => a` — parametre ve return değerine dikkat et.",
  },
  {
    pattern: /\bconst\b|\blet\b|\bvar\b/i,
    reply:
      "Değişken tanımlarında `const` varsayılan tercih; yeniden atama gerekiyorsa `let`. Kapsam (scope) hatası sık görülür.",
  },
  {
    pattern: /<html|<div|<p\b/i,
    reply:
      "HTML yapı taşlarıdır: anlamlı etiket seç (ör. `nav`, `main`), iç içe doğru kapat ve erişilebilirlik için başlık hiyerarşisini koru.",
  },
];

export function stubTutorReply(message: string, lessonTitle?: string): string {
  const trimmed = message.trim();
  if (!trimmed) {
    return "Mesajını yaz; ders veya kod konusunda yardımcı olabilirim.";
  }

  for (const hint of KEYWORD_HINTS) {
    if (hint.pattern.test(trimmed)) return hint.reply;
  }

  const ctx = lessonTitle ? ` (“${lessonTitle}” dersi)` : "";
  return `Teşekkürler${ctx}. Sorunu daha net yazabilir misin? İlgili kod parçasını veya hatayı paylaşırsan adım adım açıklayabilirim.`;
}