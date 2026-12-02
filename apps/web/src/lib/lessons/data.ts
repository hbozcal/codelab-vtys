import type { Lesson, LessonSectionGroup, TrackId, TrackMeta } from "./types";

export const tracks: TrackMeta[] = [
  {
    id: "html",
    label: "HTML",
    title: "HTML Tutorial",
    description:
      "HTML, web sayfalarının iskeletini oluşturan işaretleme dilidir. Bu tutorial temelden ileri seviye yapı taşlarını öğretir.",
    accent: "#E44D26",
  },
  {
    id: "css",
    label: "CSS",
    title: "CSS Tutorial",
    description:
      "CSS, HTML belgelerini biçimlendirmek için kullanılır. Renk, düzen, tipografi ve duyarlı tasarımı öğrenin.",
    accent: "#264DE4",
  },
  {
    id: "javascript",
    label: "JAVASCRIPT",
    title: "JavaScript Tutorial",
    description:
      "JavaScript web’in programlama dilidir. Değişkenler, koşullar, DOM ve etkileşimli sayfalar.",
    accent: "#F7DF1E",
  },
  {
    id: "sql",
    label: "SQL",
    title: "SQL Tutorial",
    description:
      "SQL ile veritabanı sorguları yazın. SELECT, INSERT, JOIN ve CodeLab DB Lab ile otomatik şema üretimi.",
    accent: "#04AA6D",
  },
];

export const lessons: Lesson[] = [
  // HTML
  {
    track: "html",
    slug: "home",
    title: "HTML Home",
    order: 0,
    summary: "HTML tutorial giriş sayfası.",
    body: [
      "HTML (HyperText Markup Language) web sayfalarını tanımlar.",
      "Bu seride etiketler, öğeler, öznitelikler ve semantik yapıya odaklanacağız.",
      "Her derste örnek kod ve Try-it ile anında deneme imkânı vardır.",
    ],
    tryIt: {
      lang: "html",
      code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Merhaba</title>\n</head>\n<body>\n  <h1>Merhaba CodeLab</h1>\n  <p>HTML öğrenmeye başladınız.</p>\n</body>\n</html>",
    },
  },
  {
    track: "html",
    slug: "introduction",
    title: "HTML Introduction",
    order: 1,
    summary: "HTML nedir ve neden önemlidir?",
    body: [
      "HTML, tarayıcıya içeriğin nasıl yapılandırılacağını söyler.",
      "Öğeler açılış ve kapanış etiketlerinden oluşur: <p>metin</p>.",
      "Semantik etiketler (header, main, nav, footer) erişilebilirlik için kritiktir (WCAG).",
    ],
    example: {
      title: "Basit belge",
      lang: "html",
      code: "<h1>Başlık</h1>\n<p>Paragraf metni.</p>",
    },
    tryIt: {
      lang: "html",
      code: "<h1>Öğreniyorum</h1>\n<p>Bu bir <strong>paragraf</strong>.</p>\n<ul>\n  <li>Madde 1</li>\n  <li>Madde 2</li>\n</ul>",
    },
  },
  {
    track: "html",
    slug: "editors",
    title: "HTML Editors",
    order: 2,
    summary: "Kod editörleri ve canlı önizleme.",
    body: [
      "Basit metin editörü yeterlidir; VS Code veya CodeLab Try-it de kullanılabilir.",
      "Kaydedilen .html dosyası tarayıcıda açılır.",
      "CodeLab’de sağdaki önizleme anlık güncellenir.",
    ],
    tryIt: {
      lang: "html",
      code: "<h2>Editör denemesi</h2>\n<p>Metni değiştirip sonucu izleyin.</p>",
    },
  },
  {
    track: "html",
    slug: "basic",
    title: "HTML Basic",
    order: 3,
    summary: "Temel belge iskeleti.",
    body: [
      "Her HTML belgesi doctype, html, head ve body içerir.",
      "head meta bilgi taşır; body görünür içeriği taşır.",
      "title sekmede görünür ve SEO/erişilebilirlik için önemlidir.",
    ],
    example: {
      title: "İskelet",
      lang: "html",
      code: "<!DOCTYPE html>\n<html lang=\"tr\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <title>Sayfa</title>\n</head>\n<body></body>\n</html>",
    },
    tryIt: {
      lang: "html",
      code: "<!DOCTYPE html>\n<html lang=\"tr\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <title>Temel</title>\n</head>\n<body>\n  <header><h1>Site</h1></header>\n  <main><p>İçerik</p></main>\n</body>\n</html>",
    },
  },
  {
    track: "html",
    slug: "elements",
    title: "HTML Elements",
    order: 4,
    summary: "Öğe, etiket ve öznitelik.",
    body: [
      "Bir HTML öğesi etiket + içerik + özniteliklerden oluşur.",
      "Öznitelikler ek bilgi verir: href, src, alt, class, id.",
      "Boş öğeler (img, br, hr) kapanış etiketi gerektirmez.",
    ],
    tryIt: {
      lang: "html",
      code: "<a href=\"https://example.com\">Bağlantı</a>\n<br />\n<img src=\"https://placehold.co/120x80\" alt=\"Örnek görsel\" />",
    },
  },
  {
    track: "html",
    slug: "attributes",
    title: "HTML Attributes",
    order: 5,
    summary: "Öznitelik kullanımı.",
    body: [
      "Öznitelikler her zaman açılış etiketinde yazılır.",
      "alt özniteliği görseller için WCAG zorunluluğuna yakındır.",
      "id benzersiz olmalı; class stil grupları için kullanılır.",
    ],
    tryIt: {
      lang: "html",
      code: "<p id=\"intro\" class=\"lead\">Merhaba</p>\n<button type=\"button\" aria-label=\"Kaydet\">Kaydet</button>",
    },
  },

  // CSS
  {
    track: "css",
    slug: "home",
    title: "CSS Home",
    order: 0,
    summary: "CSS tutorial giriş.",
    body: [
      "CSS (Cascading Style Sheets) HTML öğelerinin nasıl görüneceğini tanımlar.",
      "Seçiciler, özellikler ve değerlerle çalışırsınız.",
      "Try-it ile stil değişikliklerini anında görün.",
    ],
    tryIt: {
      lang: "html",
      code: "<style>\n  body { font-family: system-ui; background: #15202b; color: #fff; }\n  h1 { color: #04aa6d; }\n</style>\n<h1>Learn CSS</h1>\n<p>Stil ekleyin ve sonucu izleyin.</p>",
    },
  },
  {
    track: "css",
    slug: "introduction",
    title: "CSS Introduction",
    order: 1,
    summary: "CSS’e giriş.",
    body: [
      "CSS, içeriği sunumdan ayırır.",
      "Üç yol: satır içi, internal <style>, external .css dosyası.",
      "CodeLab’de çoğunlukla internal stil kullanacağız.",
    ],
    tryIt: {
      lang: "html",
      code: "<style>\np { color: #ffc300; font-size: 18px; }\n</style>\n<p>Sarı metin</p>",
    },
  },
  {
    track: "css",
    slug: "syntax",
    title: "CSS Syntax",
    order: 2,
    summary: "Seçici { özellik: değer; }",
    body: [
      "Kurallar seçici ve bildirim bloğundan oluşur.",
      "Birden fazla özellik noktalı virgülle ayrılır.",
      "Yorumlar /* böyle */ yazılır.",
    ],
    example: {
      title: "Sözdizimi",
      lang: "css",
      code: "h1 {\n  color: #04aa6d;\n  font-size: 2rem;\n}",
    },
    tryIt: {
      lang: "html",
      code: "<style>\nh1 { color: #04aa6d; letter-spacing: 0.02em; }\n.box { padding: 16px; background: #1b2836; border-radius: 8px; }\n</style>\n<div class=\"box\"><h1>Başlık</h1></div>",
    },
  },
  {
    track: "css",
    slug: "selectors",
    title: "CSS Selectors",
    order: 3,
    summary: "Öğe, sınıf, id seçicileri.",
    body: [
      "Öğe seçici: p { }",
      "Sınıf: .card { } — Id: #hero { }",
      "Erişilebilirlikte yalnızca görsel için class kullanın; anlam için HTML semantiği.",
    ],
    tryIt: {
      lang: "html",
      code: "<style>\n#hero { font-size: 28px; }\n.card { border: 1px solid #3a4a5a; padding: 12px; }\n</style>\n<p id=\"hero\">Hero</p>\n<div class=\"card\">Kart</div>",
    },
  },
  {
    track: "css",
    slug: "colors",
    title: "CSS Colors",
    order: 4,
    summary: "Renk sistemleri.",
    body: [
      "Hex, rgb, hsl kullanılabilir.",
      "Kontrast WCAG AA için kritiktir (metin/arka plan).",
      "CodeLab birincil rengi #04AA6D’dir.",
    ],
    tryIt: {
      lang: "html",
      code: "<style>\n.a { color: #04aa6d; }\n.b { color: rgb(255, 195, 0); }\n.c { color: hsl(200 40% 70%); }\n</style>\n<p class=\"a\">Yeşil</p><p class=\"b\">Sarı</p><p class=\"c\">Mavi-gri</p>",
    },
  },
  {
    track: "css",
    slug: "box-model",
    title: "CSS Box Model",
    order: 5,
    section: "CSS Layout",
    keywords: ["box", "padding", "margin", "flex", "flexbox", "layout"],
    summary: "content, padding, border, margin — flex düzenine giriş.",
    body: [
      "Her öğe bir kutudur.",
      "box-sizing: border-box modern düzenlerde tercih edilir.",
      "Margin dış boşluk, padding iç boşluktur. Flexbox (display:flex) sonraki derslerde derinleşir.",
    ],
    tryIt: {
      lang: "html",
      code: "<style>\n.box {\n  box-sizing: border-box;\n  width: 200px;\n  padding: 16px;\n  border: 4px solid #04aa6d;\n  margin: 12px;\n  background: #1b2836;\n  color: #fff;\n}\n</style>\n<div class=\"box\">Kutu modeli</div>",
    },
  },

  // JavaScript
  {
    track: "javascript",
    slug: "home",
    title: "JS Home",
    order: 0,
    summary: "JavaScript tutorial giriş.",
    body: [
      "JavaScript web’in programlama dilidir.",
      "Sayfayı dinamik hale getirir: olaylar, DOM, veri.",
      "Try-it alanında script etiketleriyle deneyin.",
    ],
    tryIt: {
      lang: "html",
      code: "<h1 id=\"t\">Merhaba</h1>\n<button id=\"b\">Tıkla</button>\n<script>\ndocument.getElementById('b').onclick = () => {\n  document.getElementById('t').textContent = 'JavaScript çalışıyor!';\n};\n</script>",
    },
  },
  {
    track: "javascript",
    slug: "introduction",
    title: "JS Introduction",
    order: 1,
    summary: "JS nedir?",
    body: [
      "JS tarayıcıda ve sunucuda (Node.js) çalışır.",
      "Değişken, fonksiyon, nesne ve dizi temel yapı taşlarıdır.",
      "Modern JS let/const kullanır.",
    ],
    tryIt: {
      lang: "html",
      code: "<pre id=\"out\"></pre>\n<script>\nconst name = 'CodeLab';\ndocument.getElementById('out').textContent = `Merhaba ${name}`;\n</script>",
    },
  },
  {
    track: "javascript",
    slug: "where-to",
    title: "JS Where To",
    order: 2,
    summary: "Script nereye yazılır?",
    body: [
      "Internal <script>, external .js veya satır içi olay.",
      "Erişilebilirlikte davranış JS’te, yapı HTML’de kalmalıdır.",
      "defer/async yükleme stratejileri performans etkiler.",
    ],
    tryIt: {
      lang: "html",
      code: "<p>Konsol yerine burada yazdırıyoruz:</p>\n<div id=\"log\"></div>\n<script>\ndocument.getElementById('log').textContent = 'Script body sonunda çalıştı';\n</script>",
    },
  },
  {
    track: "javascript",
    slug: "output",
    title: "JS Output",
    order: 3,
    summary: "Çıktı yöntemleri.",
    body: [
      "innerHTML / textContent, console.log, alert.",
      "Kullanıcıya gösterimde textContent XSS açısından daha güvenlidir.",
      "CodeLab önizlemesinde DOM çıktısını tercih edin.",
    ],
    tryIt: {
      lang: "html",
      code: "<div id=\"out\"></div>\n<script>\nconst el = document.getElementById('out');\nel.textContent = 'Güvenli metin çıktısı';\n</script>",
    },
  },
  {
    track: "javascript",
    slug: "syntax",
    title: "JS Syntax",
    order: 4,
    summary: "Temel sözdizimi.",
    body: [
      "İfadeler noktalı virgülle ayrılabilir.",
      "Bloklar süslü parantez {} kullanır.",
      "Yorumlar // veya /* */ şeklindedir.",
    ],
    tryIt: {
      lang: "html",
      code: "<pre id=\"o\"></pre>\n<script>\nlet x = 5;\nlet y = 2;\ndocument.getElementById('o').textContent = `Toplam: ${x + y}`;\n</script>",
    },
  },
  {
    track: "javascript",
    slug: "operators",
    title: "JS Operators",
    order: 5,
    summary: "Aritmetik ve karşılaştırma.",
    body: [
      "+ - * / % ve ** operatörleri.",
      "=== sıkı eşitlik tercih edilir.",
      "Koşullarda truthy/falsy değerleri bilin.",
    ],
    tryIt: {
      lang: "html",
      code: "<pre id=\"o\"></pre>\n<script>\nconst a = 10, b = '10';\ndocument.getElementById('o').textContent =\n  `== ${a == b}, === ${a === b}`;\n</script>",
    },
  },

  // SQL
  {
    track: "sql",
    slug: "home",
    title: "SQL Home",
    order: 0,
    summary: "SQL tutorial giriş — VTYS çekirdeği.",
    body: [
      "SQL (Structured Query Language) ilişkisel veritabanlarını yönetir.",
      "CodeLab’de Hızlı (SQLite / sql.js) ve Gerçek (PostgreSQL) motorları vardır.",
      "DB Lab ile sayısal/metinsel alan adedinden otomatik tablo üretebilirsiniz.",
    ],
    tryIt: {
      lang: "sql",
      seedSql:
        "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES (1,'Ali','Ankara'),(2,'Ayşe','İzmir'),(3,'Can','Bursa');",
      code: "SELECT * FROM customers;",
    },
  },
  {
    track: "sql",
    slug: "intro",
    title: "SQL Introduction",
    order: 1,
    summary: "SQL nedir?",
    body: [
      "SQL ile veri tanımlar (DDL), manipüle eder (DML) ve sorgularsınız.",
      "Temel komutlar: SELECT, INSERT, UPDATE, DELETE, CREATE TABLE.",
      "Örnek veritabanı customers tablosu ile başlayın.",
    ],
    example: {
      title: "Basit sorgu",
      lang: "sql",
      code: "SELECT name, city FROM customers;",
    },
    tryIt: {
      lang: "sql",
      seedSql:
        "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES (1,'Ali','Ankara'),(2,'Ayşe','İzmir'),(3,'Can','Bursa');",
      code: "SELECT name, city FROM customers;",
    },
  },
  {
    track: "sql",
    slug: "select",
    title: "SQL SELECT",
    order: 2,
    summary: "Veri okuma.",
    body: [
      "SELECT sütunları seçer; * tüm sütunlar demektir.",
      "FROM hangi tabloyu okuyacağınızı belirtir.",
      "WHERE ile filtre uygularsınız.",
    ],
    tryIt: {
      lang: "sql",
      seedSql:
        "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT, age INTEGER);\nINSERT INTO customers VALUES (1,'Ali','Ankara',21),(2,'Ayşe','İzmir',28),(3,'Can','Ankara',35);",
      code: "SELECT name, age FROM customers WHERE city = 'Ankara';",
    },
  },
  {
    track: "sql",
    slug: "insert",
    title: "SQL INSERT",
    order: 3,
    summary: "Yeni satır ekleme.",
    body: [
      "INSERT INTO tablo (sütunlar) VALUES (değerler);",
      "Sütun listesi atlanırsa tüm sütunlar sırayla beklenir.",
      "Ekledikten sonra SELECT ile doğrulayın.",
    ],
    tryIt: {
      lang: "sql",
      seedSql:
        "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES (1,'Ali','Ankara');",
      code: "INSERT INTO customers (id, name, city) VALUES (2, 'Deniz', 'Trabzon');\nSELECT * FROM customers;",
    },
  },
  {
    track: "sql",
    slug: "update-delete",
    title: "SQL UPDATE & DELETE",
    order: 4,
    summary: "Güncelleme ve silme.",
    body: [
      "UPDATE SET ... WHERE ... — WHERE unutulursa tüm satırlar değişir.",
      "DELETE FROM ... WHERE ... aynı riski taşır.",
      "Sandbox’ta deneyin; üretimde işlemleri transaction ile koruyun.",
    ],
    tryIt: {
      lang: "sql",
      seedSql:
        "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES (1,'Ali','Ankara'),(2,'Ayşe','İzmir');",
      code: "UPDATE customers SET city = 'Eskişehir' WHERE id = 1;\nDELETE FROM customers WHERE id = 2;\nSELECT * FROM customers;",
    },
  },
  {
    track: "sql",
    slug: "join",
    title: "SQL JOIN",
    order: 5,
    section: "SQL Sorgular",
    keywords: ["join", "inner join", "ilişki", "foreign key"],
    summary: "Tabloları birleştirme.",
    body: [
      "JOIN ilişkisel modelin gücüdür.",
      "INNER JOIN eşleşen satırları getirir.",
      "Sipariş ve müşteri örneğiyle deneyin.",
    ],
    tryIt: {
      lang: "sql",
      seedSql:
        "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total INTEGER);\nINSERT INTO customers VALUES (1,'Ali'),(2,'Ayşe');\nINSERT INTO orders VALUES (10,1,150),(11,1,40),(12,2,90);",
      code: "SELECT c.name, o.total\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.id;",
    },
  },
  {
    track: "sql",
    slug: "create-table",
    title: "SQL CREATE TABLE",
    order: 6,
    summary: "Şema tanımlama ve DB Lab.",
    body: [
      "CREATE TABLE ile sütun adları ve tipler tanımlanır.",
      "PRIMARY KEY benzersiz kimlik sağlar.",
      "DB Lab: sayısal ve metinsel alan adedini girerek otomatik şema + örnek veri üretin.",
    ],
    tryIt: {
      lang: "sql",
      seedSql: "",
      code: "CREATE TABLE products (\n  id INTEGER PRIMARY KEY,\n  name TEXT,\n  price INTEGER\n);\nINSERT INTO products VALUES (1, 'Kalem', 15), (2, 'Defter', 40);\nSELECT * FROM products;",
    },
  },
];

export function getTrack(id: string): TrackMeta | undefined {
  return tracks.find((t) => t.id === id);
}

export function getLessons(track: string): Lesson[] {
  return lessons
    .filter((l) => l.track === track)
    .sort((a, b) => a.order - b.order);
}

export function getLesson(track: string, slug: string): Lesson | undefined {
  return lessons.find((l) => l.track === track && l.slug === slug);
}

export function getAdjacent(track: string, slug: string) {
  const list = getLessons(track);
  const idx = list.findIndex((l) => l.slug === slug);
  return {
    prev: idx > 0 ? list[idx - 1] : undefined,
    next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : undefined,
  };
}

function defaultSection(lesson: Lesson): string {
  const t = lesson.track as TrackId;
  if (lesson.section) return lesson.section;
  if (t === "html") return lesson.order <= 2 ? "HTML Giriş" : "HTML Basic";
  if (t === "css") return lesson.order <= 2 ? "CSS Giriş" : "CSS Temeller";
  if (t === "javascript") return lesson.order <= 2 ? "JS Giriş" : "JS Temeller";
  if (t === "sql") return lesson.order <= 1 ? "SQL Giriş" : "SQL Sorgular";
  return "Genel";
}

export function getLessonGroups(track: string): LessonSectionGroup[] {
  const list = getLessons(track);
  const order: string[] = [];
  const map = new Map<string, Lesson[]>();
  for (const lesson of list) {
    const section = defaultSection(lesson);
    if (!map.has(section)) {
      map.set(section, []);
      order.push(section);
    }
    map.get(section)!.push(lesson);
  }
  return order.map((section) => ({
    section,
    lessons: map.get(section)!,
  }));
}

