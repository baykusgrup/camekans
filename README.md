# CAMEKANS

CAMEKANS (`camekans.com`) WordPress sitesinin yedeğinden (cPanel yedeği + MySQL dump) yeniden oluşturulmuş, **Next.js 16 (App Router)** ile statik olarak yayınlanan sürümü.

> Bu Medya Vitrininde Çok Şey Var

## Canlı Site

- **Vercel (özel alan adı):** https://camekans.sub.fyi
- **Vercel varsayılan:** https://camekans.vercel.app
- **GitHub:** https://github.com/baykusgrup/camekans (public)

## İçerik

Yedekten eksiksiz aktarılanlar:

- **116 yazı** (orijinal slug'ları ve görselleriyle)
- **107 onaylı yorum** (10 gerçek yorum + 97 pingback/bağlantı)
- **7 kategori**: Yaşam, Sağlık, Nasıl Yapılır, Özel, Çocuk, Kadın, Koronavirüs
- **423 etiket** ve etiket sayfaları
- Yazı içi **1207 görsel (caption)**, 7 YouTube videosu ve 211 açılır/kapanır ([showhide]) bilmece/cevap bloğu
- Tüm görseller WebP olarak optimize edilmiştir (~38 MB, 1305 + 116 thumbnail)

Eski WordPress'teki `/%postname%/` yapısı korunmuştur:

- Yazılar: `/<post-slug>/`
- Kategoriler: `/kategori/<slug>/`
- Etiketler: `/etiket/<slug>/`
- Tüm yazılar: `/tum-yazilar/`
- Arama: `/arama/`

Eski yazı içi bağlantılarda kalan eski/yanlış slug'lar `scripts/build-content.mjs` içindeki `OLD_SLUG_MAP` tablosu ile güncel yazılara yönlendirilmiştir.

## Reklam

Eski sitedeki Google AdSense yayıncı kodu korunmuştur:

- Yayıncı kimliği: `ca-pub-4745552056973920`
- Otomatik reklam script'i: `src/app/layout.tsx` içinde (`next/script`)
- Doğrulama meta etiketi: `google-adsense-account`
- `public/ads.txt`: `google.com, pub-4745552056973920, DIRECT, f08c47fec0942fa0`

Elle reklam birimi eklemek isterseniz Vercel'de `NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE` ortam değişkenine AdSense slot kimliğini girin; `src/components/AdUnit.tsx` yazı sonunda otomatik olarak render eder.

> Not: Eski sitedeki Universal Analytics kodu (`UA-159130106-1`) Google tarafından kullanımdan kaldırıldığı için eklenmemiştir. GA4 kullanıyorsanız `layout.tsx` içine ekleyebilirsiniz.

## Geliştirme

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # statik çıktı: out/
```

`next.config.ts` içinde `output: 'export'` kullanılır; proje tamamen statiktir, Vercel'de ekstra sunucu fonksiyonu gerektirmez.

## Vercel'de Yayınlama

1. Depoyu GitHub'a push edin (veya Vercel panelinden içe aktarın).
2. Vercel'de proje adı: **camekans**
3. Framework: **Next.js** (otomatik algılanır)
4. Build komutu: `npm run build`, çıktı: `out/` (otomatik)
5. Ortam değişkenleri (opsiyonel):
   - `NEXT_PUBLIC_SITE_URL`: Site URL'si (varsayılan: `https://camekans.sub.fyi`). Canonical/OG/sitemap/RSS adreslerini belirler. Değiştirirseniz yeniden deploy gerekir.
   - `NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE`: Yazı sonu için AdSense slot ID'si.

CLI ile:

```bash
npx vercel deploy --prod --yes --project camekans --scope subfyi
```

Proje, Vercel'de **camekans** adıyla `subfyi` ekibi kapsamında yayınlanmıştır. Özel alan adı **https://camekans.sub.fyi** Vercel projesine eklenmiş ve doğrulanmıştır; Cloudflare tarafında `*.sub.fyi` wildcard CNAME `cname.vercel-dns.com` adresine yönlendirilir ve `_vercel.sub.fyi` TXT doğrulaması yapılmıştır. Varsayılan Vercel adresi `https://camekans.vercel.app` de çalışmaya devam eder. Vercel Hobby planı GitHub organizasyonu repolarına otomatik Git bağlantısına izin vermediği için yayın Vercel CLI ile yapılmıştır; yeni sürüm için yukarıdaki komutu tekrar çalıştırabilir veya `vercel redeploy` kullanabilirsiniz.

`vercel.json` içinde `/uploads/*` ve `/thumbs/*` için uzun süreli önbellek başlıkları tanımlıdır.

## İçeriği Yedekten Yeniden Üretme (opsiyonel)

Dönüştürülmüş veriler (`src/data/*.json`) ve optimize görseller (`public/uploads`, `public/thumbs`) depoya dahildir; siteyi çalıştırmak için yedeğe ihtiyaç yoktur. İçeriği yeniden üretmek isterseniz:

```bash
# 1) SQL dump'ını JSON tablolara çevir (cPanel yedeğinin içindeki mysql/*.sql)
python3 scripts/parse_dump.py \
  ../_extract/backup-8.30.2022_23-06-53_camekans/mysql/camekans_wp_0iki6.sql \
  ../_work/data

# 2) İçerik + HTML dönüşümü, sitemap/RSS, arama dizini
npm run prepare-data

# 3) Görselleri WebP'ye dönüştür (sharp)
npm run optimize-images

# 4) Build
npm run build
```

Varsayılan yollar `scripts/build-content.mjs` ve `scripts/optimize-images.mjs` içindedir; farklı bir yedek konumu için `WP_DATA_DIR` ve `WP_BACKUP_PUBLIC` ortam değişkenlerini kullanabilirsiniz.

## Proje Yapısı

```
src/
  app/
    layout.tsx            # Header, footer, AdSense, global SEO
    page.tsx              # Ana sayfa (hero + son yazılar + kategoriler)
    [slug]/page.tsx       # Yazı sayfaları (116)
    kategori/[slug]/      # Kategori sayfaları (7)
    etiket/[slug]/        # Etiket sayfaları (423)
    tum-yazilar/          # Yıllara göre tüm yazılar
    arama/                # İstemci taraflı arama
    not-found.tsx         # 404
    globals.css           # Tüm site stilleri
  components/             # Header, footer, kartlar, yorumlar, arama, reklam...
  lib/                    # Veri erişimi, tipler, formatlama, site sabitleri
  data/                   # posts.json, categories.json, tags.json, search-index.json
scripts/
  parse_dump.py           # MySQL dump -> JSON tablolar
  build-content.mjs       # WordPress içeriği -> statik site verisi + HTML dönüşümü
  optimize-images.mjs     # Görselleri WebP'ye dönüştürme
public/
  uploads/                # Optimize yazı görselleri
  thumbs/                 # Öne çıkan görsel thumbnail'ları
  logo.png, favicon.ico, ads.txt, robots.txt, sitemap.xml, rss.xml, og-default.png
```

## Teknik Notlar

- Görsellerde hizalama/caption düzeni `<figure>` + `<figcaption>` yapısına dönüştürülmüştür.
- `[showhide]` blokları JS ile açılıp kapanan erişilebilir `<button>` + `<span>` yapısına dönüştürülmüştür (`ClientEnhancements`).
- Yorumlarda e-posta adresleri depoya/HTML'e dahil edilmemiştir; yalnızca onaylı yorumlar gösterilir.
- Yoast SEO meta başlık ve açıklamaları (`_yoast_wpseo_title`, `_yoast_wpseo_metadesc`) kullanılmıştır.
- Statik export sayesinde toplam çıktı ~551 sayfadır (Vercel route limiti altında).

---

© CAMEKANS. Tüm hakları saklıdır.
