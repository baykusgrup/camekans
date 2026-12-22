#!/usr/bin/env node
/**
 * WordPress (CAMEKANS) yedeğinden statik site verisini üretir.
 *
 * Girdi: ../../_work/data/wp76_*.json (SQL dump'ından parse edilmiş tablolar)
 * Çıktı: src/data/posts.json, categories.json, tags.json, search-index.json
 *        public/sitemap.xml, public/robots.txt, public/rss.xml
 *        .cache/image-manifest.json (görsel optimizasyonu için)
 */
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import sharp from 'sharp';

const SITE_DIR = process.cwd();
const WP_DATA_DIR = process.env.WP_DATA_DIR || path.resolve(SITE_DIR, '../_work/data');
const WP_PUBLIC_DIR =
  process.env.WP_BACKUP_PUBLIC ||
  path.resolve(SITE_DIR, '../_extract/backup-8.30.2022_23-06-53_camekans/homedir/public_html');
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://camekans.vercel.app').replace(/\/+$/, '');
const SITE_HOST = new URL(SITE_URL).hostname.replace(/^www\./, '');
const INTERNAL_HOSTS = new Set(['camekans.com', SITE_HOST]);
const SRC_DATA_DIR = path.join(SITE_DIR, 'src', 'data');
const PUBLIC_DIR = path.join(SITE_DIR, 'public');
const CACHE_DIR = path.join(SITE_DIR, '.cache');

const SITE_NAME = 'CAMEKANS';
const SITE_TAGLINE = 'Bu Medya Vitrininde Çok Şey Var';
const ADSENSE_CLIENT = 'ca-pub-4745552056973920';

// Eski (silinmiş / yeniden adlandırılmış) yazı adreslerinden güncel slug'lara eşleme
const OLD_SLUG_MAP = {
  'kotu-geri-bildirim-aldiginizda-soylememeniz-gereken-3-sey': 'olumsuz-geri-bildirim-negatif-geri-bildirim',
  'goz-hareketlerinin-anlami': 'goz-hareketleri-anlami',
  'sizi-hayrete-dusurecek-15-fotograf': 'ilginc-fotolar',
  'dis-cikaran-bebegin-uyumasi-icin-9-ipucu': 'dis-cikaran-bebek',
  'iki-kere-dogmus-bebegin-inanilmaz-hikayesi': 'iki-kere-dogmus-bebek-hikayesi',
  'hayvan-dostlarimiz-sesli-dusunurse-ne-olur': 'komik-hayvan-fotolari',
  'bir-kopegin-midesinden-32-ordek-lastik-oyuncak-cikti': 'hayvan-oyuncaklari',
  'iyi-karpuz-nasil-anlasilir': 'karpuz-nasil-secilir',
  'disleri-beyazlatmak-icin-en-iyi-5-beyazlatma-yontemi': 'disleri-beyazlatmak',
  'hic-su-icemiyorum-diyenlere-7-oneri': 'su-icmemek-su-icememek',
  'nutella-kavanozlari-ile-ne-yapilir': 'kavanozdan-ne-yapilir',
  'gumus-takilarin-parlatilmasi-icin-10-basit-yontem': 'gumus-takilarin-parlatilmasi',
  'dunyanin-en-unlu-astrologu-susan-millerin-koronavirus-ne-zaman-bitecek-sorusuna-cevabi':
    'koronavirus-ne-zaman-bitecek-susan-miller',
  '2-malzemeden-yapilmis-5-dogal-yuz-maskesi': 'dogal-yuz-maskesi-evde-yuz-maskesi',
  'konusurken-gorgu-ve-nezaket-kurallari': 'gorgu-ve-nezaket-kurallari',
  'temsil-sistemi-nedir': 'temsil-sistemleri-nedir',
  'eski-aile-evinde-buldugu-zaman-kapsulunden-120-yil-once-cekilen': 'ilginc-hikaye-120-yasindaki-kedi',
  'ketojenik-diyet-epilepsi-kanser-ve-zayiflamaya-etkisi': 'ketojenik-diyet-epilepsi-kanser-zayiflama',
  'kedinizin-uyku-pozisyonu-ne-anlama-geliyor': 'kediler-nasil-uyur',
  'unluler-unlu-olmadan-nasillardi-oncesi-ve-sonrasi-24-foto': 'unluler-oncesi-ve-sonrasi',
  'baby-shower-bebek-partisi-nasil-yapilir-11-ipucu': 'baby-shower-partisi-nasil-yapilir',
  'cocuklarimizin-gelisimi-icin-coplerden-egitici-ogretici-10-fikir': 'geri-donusum-fikirleri',
  'buyukelciler-tablosu-holbein': 'buyukelciler-tablosu-hans-holbein',
  'hamileleri-koronavirus-e-karsi-koruyacak-16-onlem': 'koronavirusun-hamilelere-bulasmamasi',
  'tirnak-bakimi-tirnaklarin-kirilmasina-tirnak-mantarina-10-kolay-yontem':
    'tirnak-bakimi-tirnak-mantari-dogal-cozum',
  'ucretsiz-maske-dagitiminda-kritik-uyarilar': 'ucretsiz-maske',
  'dunyayi-sarsan-koronavirus-ilk-gunden-bugune': 'salgin-koronavirus-ilk-gunden-bugune',
  'hep-gordugumuz-ama-kullanim-amacini-bilmedigimiz-seyler': 'bilmedigimiz-seyler',
  'kuzey-avrupa-ulkelerindeki-insanlar-neden-mutlu-12-ortak-sey': 'kuzey-avrupa-ulkelerindeki-insanlar-mutlu',
  'organik-oyun-hamuru-yapimi-gida-boyasiz': 'evde-oyun-hamuru-yapimi-gida-boyasiz',
  'eyvah-bilim-kurgu-filmler-gercek-oluyor-deri-altina-cip-yerlestiriyorlar': 'deri-altina-cip-takmak',
  'akilli-kadinlarla-evlenen-erkekler-uzun-yasiyor': 'demans-olmamak-icin',
  'dogal-oyun-hamuru-yapimi-gida-boyasiz': 'evde-oyun-hamuru-yapimi-gida-boyasiz',
  'yeni-dogan-bebek-hediyesi-hediye-alinir': 'yeni-dogan-bebek-hediyesi-hediye-ne-alinir',
  'hayvan-dostlarimiz-ne-dusunuyor-21-komik-foto': 'komik-hayvan-fotolari',
  'kaportada-gocuk-duzeltme': 'araciniza-kaynar-su-dokmeyi-hic-dusundunuz-mu',
};

const IMG_EXT = /\.(jpe?g|jpe|png|gif|webp|svg|avif)$/i;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const readTable = (name) =>
  JSON.parse(fs.readFileSync(path.join(WP_DATA_DIR, `${name}.json`), 'utf8'));

function decodeHtml(value) {
  if (value === null || value === undefined) return '';
  const $ = cheerio.load(String(value), null, false);
  return $.root().text();
}

function textFromHtml(html) {
  const $ = cheerio.load(html || '', null, false);
  $('script, style').remove();
  return $.root()
    .text()
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/'/g, '&#39;');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeUploadPath(raw) {
  if (!raw) return null;
  let s = String(raw).trim();
  // Tam URL'lerde alan adını at
  if (/^(?:https?:)?\/\//i.test(s)) {
    try {
      const u = new URL(s.startsWith('//') ? `https:${s}` : s);
      s = u.pathname + u.search;
    } catch {
      return null;
    }
  }
  s = s.split('?')[0].split('#')[0];
  try {
    s = decodeURIComponent(s);
  } catch {
    /* ignore */
  }
  s = s.normalize('NFC');
  if (!s.startsWith('/')) s = `/${s}`;
  return s;
}

function normalizeForSearch(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text, maxLength) {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function formatTurkishDate(dateStr) {
  const [datePart] = dateStr.split(' ');
  const [y, m, d] = datePart.split('-').map(Number);
  const months = [
    'Ocak',
    'Şubat',
    'Mart',
    'Nisan',
    'Mayıs',
    'Haziran',
    'Temmuz',
    'Ağustos',
    'Eylül',
    'Ekim',
    'Kasım',
    'Aralık',
  ];
  return `${d} ${months[(m || 1) - 1]} ${y}`;
}

function toIso(dateStr) {
  // WordPress timezone UTC (gmt_offset=0)
  return `${dateStr.replace(' ', 'T')}Z`;
}

function embedHtml(rawUrl) {
  const url = rawUrl.trim();
  const yt = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|v\/))([A-Za-z0-9_-]{6,})/,
  );
  if (yt) {
    return `<div class="video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="YouTube video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`;
  }
  const safe = escapeAttr(url);
  return `<p class="embed-link"><a href="${safe}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a></p>`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  fs.mkdirSync(SRC_DATA_DIR, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });

  const allPosts = readTable('wp76_posts');
  const postmeta = readTable('wp76_postmeta');
  const termRelationships = readTable('wp76_term_relationships');
  const termTaxonomy = readTable('wp76_term_taxonomy');
  const terms = readTable('wp76_terms');
  const allComments = readTable('wp76_comments');
  const users = readTable('wp76_users');

  const publishedPosts = allPosts
    .filter((p) => p.post_type === 'post' && p.post_status === 'publish')
    .sort((a, b) => (a.post_date < b.post_date ? 1 : -1));

  const postSlugSet = new Set(publishedPosts.map((p) => p.post_name));

  // --- Meta maps
  const metaByPost = new Map();
  for (const m of postmeta) {
    const id = Number(m.post_id);
    if (!metaByPost.has(id)) metaByPost.set(id, {});
    metaByPost.get(id)[m.meta_key] = m.meta_value;
  }
  const getMeta = (postId, key) => metaByPost.get(Number(postId))?.[key];

  // --- Term maps
  const termById = new Map(terms.map((t) => [Number(t.term_id), t]));
  const ttById = new Map(termTaxonomy.map((t) => [Number(t.term_taxonomy_id), t]));
  const relByObject = new Map();
  for (const r of termRelationships) {
    const oid = Number(r.object_id);
    if (!relByObject.has(oid)) relByObject.set(oid, []);
    relByObject.get(oid).push(Number(r.term_taxonomy_id));
  }
  const termsForPost = (postId, taxonomy) => {
    const out = [];
    for (const ttid of relByObject.get(Number(postId)) || []) {
      const tt = ttById.get(ttid);
      if (!tt || tt.taxonomy !== taxonomy) continue;
      const term = termById.get(Number(tt.term_id));
      if (term) out.push(term);
    }
    return out;
  };

  // Category / tag counts (published posts only)
  const categoryPosts = new Map();
  const tagPosts = new Map();
  for (const p of publishedPosts) {
    for (const c of termsForPost(p.ID, 'category')) {
      const id = Number(c.term_id);
      if (!categoryPosts.has(id)) categoryPosts.set(id, new Set());
      categoryPosts.get(id).add(Number(p.ID));
    }
    for (const t of termsForPost(p.ID, 'post_tag')) {
      const id = Number(t.term_id);
      if (!tagPosts.has(id)) tagPosts.set(id, new Set());
      tagPosts.get(id).add(Number(p.ID));
    }
  }

  const categoriesOutput = [...categoryPosts.entries()]
    .map(([id, postIds]) => {
      const term = termById.get(id);
      return {
        id,
        slug: term.slug,
        name: decodeHtml(term.name),
        count: postIds.size,
      };
    })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'));

  const tagsOutput = [...tagPosts.entries()]
    .map(([id, postIds]) => {
      const term = termById.get(id);
      return {
        id,
        slug: term.slug,
        name: decodeHtml(term.name),
        count: postIds.size,
      };
    })
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'));

  const categorySlugSet = new Set(categoriesOutput.map((c) => c.slug));
  const tagSlugSet = new Set(tagsOutput.map((t) => t.slug));
  const postIdSet = new Set(publishedPosts.map((p) => Number(p.ID)));

  // --- Featured images
  const featuredSourceByPost = new Map();
  for (const p of publishedPosts) {
    const thumbId = getMeta(p.ID, '_thumbnail_id');
    if (!thumbId) continue;
    const attached = getMeta(Number(thumbId), '_wp_attached_file');
    if (!attached) continue;
    const src = normalizeUploadPath(`/wp-content/uploads/${String(attached).replace(/^\/+/, '')}`);
    if (src) featuredSourceByPost.set(Number(p.ID), src);
  }

  // --- Collect every referenced image
  const imageSources = new Set();
  const registerContentImages = (html) => {
    if (!html) return;
    const attrRe = /(?:src|href|data-src)=["']([^"']+)["']/gi;
    let m;
    while ((m = attrRe.exec(html))) {
      const raw = m[1];
      if (!/wp-content\/uploads\//i.test(raw)) continue;
      const norm = normalizeUploadPath(raw);
      if (norm && IMG_EXT.test(norm)) imageSources.add(norm);
    }
    const urlRe = /url\((['"]?)([^)'"]+)\1\)/gi;
    while ((m = urlRe.exec(html))) {
      const raw = m[2];
      if (!/wp-content\/uploads\//i.test(raw)) continue;
      const norm = normalizeUploadPath(raw);
      if (norm && IMG_EXT.test(norm)) imageSources.add(norm);
    }
  };
  for (const p of publishedPosts) registerContentImages(p.post_content);
  for (const src of featuredSourceByPost.values()) imageSources.add(src);

  // Drop missing sources with a warning
  const existingSources = new Set();
  for (const src of imageSources) {
    const full = path.join(WP_PUBLIC_DIR, src.replace(/^\/+/, ''));
    if (fs.existsSync(full)) existingSources.add(src);
    else console.warn(`[uyarı] görsel bulunamadı, atlanıyor: ${src}`);
  }

  // --- Output path mapping (collision-safe)
  const candidateFor = (src) => {
    const rest = src.replace(/^\/wp-content\/uploads\//, '');
    return `/uploads/${rest.replace(/\.[^./]+$/, '.webp')}`;
  };
  const candidateGroups = new Map();
  for (const src of existingSources) {
    const cand = candidateFor(src);
    if (!candidateGroups.has(cand)) candidateGroups.set(cand, []);
    candidateGroups.get(cand).push(src);
  }
  const imageOutputMap = new Map();
  for (const [cand, srcs] of candidateGroups) {
    if (srcs.length === 1) {
      imageOutputMap.set(srcs[0], cand);
    } else {
      for (const src of srcs) {
        const rest = src.replace(/^\/wp-content\/uploads\//, '');
        imageOutputMap.set(src, `/uploads/${rest}.webp`);
      }
    }
  }
  // Sanity: output paths must be unique
  {
    const seen = new Map();
    for (const [src, out] of imageOutputMap) {
      if (seen.has(out)) throw new Error(`Görsel çıktı çakışması: ${src} ve ${seen.get(out)} -> ${out}`);
      seen.set(out, src);
    }
  }

  const thumbsToGenerate = new Map(); // src -> output path
  for (const src of new Set(featuredSourceByPost.values())) {
    if (!existingSources.has(src)) continue;
    const fullOut = imageOutputMap.get(src);
    if (!fullOut) continue;
    thumbsToGenerate.set(src, `/thumbs/${fullOut.replace(/^\/uploads\//, '')}`);
  }

  // --- Image dimensions for featured images (async)
  const dimCache = new Map();
  const imageDims = async (src) => {
    if (dimCache.has(src)) return dimCache.get(src);
    const full = path.join(WP_PUBLIC_DIR, src.replace(/^\/+/, ''));
    let dims = { width: null, height: null };
    try {
      const meta = await sharp(full).metadata();
      dims = { width: meta.width || null, height: meta.height || null };
    } catch (err) {
      console.warn(`[uyarı] görsel boyutu okunamadı ${src}: ${err.message}`);
    }
    dimCache.set(src, dims);
    return dims;
  };
  const featuredDims = new Map(); // src -> dims
  await Promise.all(
    [...new Set(featuredSourceByPost.values())].map(async (src) => {
      if (!existingSources.has(src)) return;
      featuredDims.set(src, await imageDims(src));
    }),
  );

  // --- Comments
  const approvedComments = allComments.filter(
    (c) => String(c.comment_approved) === '1' || c.comment_approved === 1,
  );
  const commentsByPost = new Map();
  for (const c of approvedComments) {
    const pid = Number(c.comment_post_ID);
    if (!postIdSet.has(pid)) continue;
    if (!commentsByPost.has(pid)) commentsByPost.set(pid, []);
    let author = decodeHtml(c.comment_author).trim();
    const type = c.comment_type || 'comment';
    if (type === 'pingback' || type === 'trackback') {
      author = author.replace(/\s*-\s*CAMEKANS\s*$/i, '').trim();
    }
    const rawUrl = c.comment_author_url || '';
    let authorUrl = null;
    if (rawUrl) {
      // Yalnızca site içi bağlantıları tut (spam/dış bağlantıları gösterme)
      const mapped = mapInternalHref(rawUrl);
      if (mapped.startsWith('/')) authorUrl = mapped;
    }
    commentsByPost.get(pid).push({
      id: Number(c.comment_ID),
      author,
      date: c.comment_date,
      dateIso: toIso(c.comment_date),
      content: decodeHtml(c.comment_content).replace(/\r\n/g, '\n').trim(),
      type,
      authorUrl,
    });
  }
  for (const list of commentsByPost.values()) {
    list.sort((a, b) => (a.date < b.date ? -1 : 1));
  }

  // --- Rewriting helpers
  function isInternalAbsoluteUrl(u) {
    try {
      const parsed = new URL(u.startsWith('//') ? `https:${u}` : u);
      return INTERNAL_HOSTS.has(parsed.hostname.replace(/^www\./, ''));
    } catch {
      return false;
    }
  }

  function mapInternalHref(href) {
    if (!href) return href;
    const raw = String(href).trim();
    if (!raw || raw.startsWith('#') || /^(?:mailto|tel|javascript):/i.test(raw)) return raw;

    let parsed;
    const absolute = /^(?:https?:)?\/\//i.test(raw);
    if (absolute) {
      try {
        parsed = new URL(raw.startsWith('//') ? `https:${raw}` : raw);
      } catch {
        return href;
      }
      if (!INTERNAL_HOSTS.has(parsed.hostname.replace(/^www\./, ''))) return href;
    } else {
      if (!raw.startsWith('/')) return href;
      parsed = new URL(raw, SITE_URL);
    }

    let pathname = parsed.pathname;
    try {
      pathname = decodeURIComponent(pathname);
    } catch {
      /* ignore */
    }
    pathname = pathname.normalize('NFC');
    const hash = parsed.hash || '';

    if (pathname.startsWith('/wp-content/uploads/')) {
      const src = normalizeUploadPath(pathname);
      if (src && IMG_EXT.test(src) && imageOutputMap.has(src)) return `${imageOutputMap.get(src)}${hash}`;
      return href;
    }

    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return `/${hash}`;
    if (segments.length === 1) {
      const slug = segments[0];
      if (postSlugSet.has(slug)) return `/${slug}/${hash}`;
      if (categorySlugSet.has(slug)) return `/kategori/${slug}/${hash}`;
      if (tagSlugSet.has(slug)) return `/etiket/${slug}/${hash}`;
      if (OLD_SLUG_MAP[slug]) return `/${OLD_SLUG_MAP[slug]}/${hash}`;
      if (slug === 'butun-yazilar') return `/tum-yazilar/${hash}`;
      if (slug === 'contact' || slug === 'bu-medya-vitrininde-cok-sey-var' || slug === 'homepage-big-slide') {
        return `/${hash}`;
      }
      console.warn(`[uyarı] bilinmeyen iç bağlantı: /${slug}/`);
      return `/${hash}`;
    }
    if (segments[0] === 'category' && segments.length === 2 && categorySlugSet.has(segments[1])) {
      return `/kategori/${segments[1]}/${hash}`;
    }
    if (segments[0] === 'tag' && segments.length === 2 && tagSlugSet.has(segments[1])) {
      return `/etiket/${segments[1]}/${hash}`;
    }
    console.warn(`[uyarı] işlenemeyen iç bağlantı: ${pathname}`);
    return `/${hash}`;
  }

  function mapImageSrc(src) {
    if (!src) return src;
    const raw = String(src).trim();
    if (!raw || raw.startsWith('data:')) return src;
    if (/^(?:https?:)?\/\//i.test(raw) && !isInternalAbsoluteUrl(raw)) return src;
    const norm = normalizeUploadPath(raw);
    if (norm && imageOutputMap.has(norm)) return imageOutputMap.get(norm);
    return src;
  }

  // --- Content transform
  const leftoverShortcodeSamples = [];
  function transformContent(html) {
    let s = (html || '').replace(/\r\n/g, '\n');

    // [caption ...]...[/caption] -> <figure>
    s = s.replace(/\[caption([^\]]*)\]([\s\S]*?)\[\/caption\]/g, (_m, attrs, inner) => {
      const getAttr = (name) => {
        const r = attrs.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`));
        return r ? r[1] : '';
      };
      const align = getAttr('align');
      const width = Number(getAttr('width')) || 0;
      const imgMatch = inner.match(/<img\b[^>]*>/i);
      if (!imgMatch) return inner;
      const idx = imgMatch.index ?? 0;
      let media = inner.slice(0, idx) + imgMatch[0];
      let rest = inner.slice(idx + imgMatch[0].length);
      const closeA = rest.match(/^\s*<\/a>/i);
      if (closeA) {
        media += closeA[0];
        rest = rest.slice(closeA[0].length);
      }
      const caption = rest.trim();
      const cls = ['wp-caption', align].filter(Boolean).join(' ');
      const style = width ? ` style="max-width:${width}px"` : '';
      return `<figure class="${cls}"${style}>${media}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
    });

    // [embed]URL[/embed] -> YouTube iframe / link
    s = s.replace(/\[embed[^\]]*\]([\s\S]*?)\[\/embed\]/gi, (_m, url) => embedHtml(url));

    // [showhide ...] ... [/showhide] -> span + button (JS ile açılır/kapanır)
    s = s.replace(/\[showhide([^\]]*)\]([\s\S]*?)\[\/showhide\]/g, (_m, attrs, inner) => {
      const getAttr = (name) => {
        const r = attrs.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`));
        return r ? r[1] : '';
      };
      const more = getAttr('more_text') || 'Göster';
      const less = getAttr('less_text') || 'Gizle';
      // İçerik, shortcode etrafındaki bozuk/eksik etiketlerden arındırılmış
      // şekilde ayrı bir HTML parçası olarak dengelenir.
      const $inner = cheerio.load(String(inner), null, false);
      const content = $inner.html().trim();
      return `<span class="showhide"><button type="button" class="showhide-btn" data-more="${escapeAttr(more)}" data-less="${escapeAttr(less)}" aria-expanded="false">${escapeHtml(more)}</button><span class="showhide-content" hidden>${content}</span></span>`;
    });

    // Yazım hatası kaynaklı bilinmeyen shortcode
    s = s.replace(/\[ofis\]/g, 'ofis');

    // Kalan shortcode var mı?
    const leftovers = s.match(/\[[a-zA-Z_][^\]\n]{0,60}\]/g);
    if (leftovers) {
      for (const l of leftovers) leftoverShortcodeSamples.push(l);
    }

    // Cheerio ile DOM'u düzelt ve bağlantı/görselleri yeniden yaz
    const $ = cheerio.load(s, null, false);

    $('img').each((_i, el) => {
      const $el = $(el);
      const src = $el.attr('src');
      if (src) {
        const mapped = mapImageSrc(src);
        if (mapped !== src) $el.attr('src', mapped);
      }
      $el.removeAttr('srcset');
      $el.removeAttr('sizes');
      $el.attr('loading', 'lazy');
      $el.attr('decoding', 'async');
    });

    $('a').each((_i, el) => {
      const $el = $(el);
      const href = $el.attr('href');
      if (!href) return;
      const mapped = mapInternalHref(href);
      if (mapped !== href) $el.attr('href', mapped);
      if (/^https?:\/\//i.test(mapped) && !isInternalAbsoluteUrl(mapped)) {
        $el.attr('target', '_blank');
        const rel = $el.attr('rel');
        $el.attr('rel', rel && !/noopener/.test(rel) ? `${rel} noopener noreferrer` : 'noopener noreferrer');
      }
    });

    $('iframe').each((_i, el) => {
      const $el = $(el);
      $el.attr('loading', 'lazy');
      $el.attr('allowfullscreen', '');
    });

    return $.html();
  }

  // --- Build posts
  const userDisplayName = new Map(
    users.map((u) => [Number(u.ID), decodeHtml(u.display_name || u.user_nicename || u.user_login)]),
  );

  const postsOutput = [];
  for (const p of publishedPosts) {
    const title = decodeHtml(p.post_title).trim();
    const contentHtml = transformContent(p.post_content);
    const plainText = textFromHtml(contentHtml);
    const excerpt = truncate(plainText, 180);
    const yoastDesc = decodeHtml(getMeta(p.ID, '_yoast_wpseo_metadesc')).trim();
    const description = truncate(yoastDesc || excerpt, 200);

    let metaTitle = decodeHtml(getMeta(p.ID, '_yoast_wpseo_title')).trim();
    if (metaTitle) {
      metaTitle = metaTitle
        .replace(/%%title%%/gi, title)
        .replace(/%%sitename%%/gi, SITE_NAME)
        .replace(/%%sep%%/gi, '|')
        .replace(/%%page%%/gi, '')
        .replace(/%%parent_title%%/gi, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*\|\s*$/, '')
        .trim();
      if (!metaTitle || metaTitle.includes('%%')) metaTitle = '';
    }
    if (!metaTitle || metaTitle === title) {
      metaTitle = `${title} | ${SITE_NAME}`;
    }

    const cats = termsForPost(p.ID, 'category')
      .map((t) => ({ slug: t.slug, name: decodeHtml(t.name) }))
      .filter((c) => categorySlugSet.has(c.slug))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    const postTags = termsForPost(p.ID, 'post_tag')
      .map((t) => ({ slug: t.slug, name: decodeHtml(t.name) }))
      .filter((t) => tagSlugSet.has(t.slug))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));

    const featSrc = featuredSourceByPost.get(Number(p.ID)) || null;
    const featOutput = featSrc ? imageOutputMap.get(featSrc) || null : null;
    const featThumb = featSrc ? thumbsToGenerate.get(featSrc) || null : null;
    const featDim = featSrc ? featuredDims.get(featSrc) : null;

    const comments = commentsByPost.get(Number(p.ID)) || [];
    const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;

    postsOutput.push({
      id: Number(p.ID),
      slug: p.post_name,
      title,
      date: p.post_date,
      dateIso: toIso(p.post_date),
      modified: p.post_modified,
      modifiedIso: toIso(p.post_modified),
      dateDisplay: formatTurkishDate(p.post_date),
      contentHtml,
      excerpt,
      description,
      metaTitle,
      image: featOutput,
      imageThumb: featThumb,
      imageWidth: featDim?.width || null,
      imageHeight: featDim?.height || null,
      categories: cats,
      tags: postTags,
      author: userDisplayName.get(Number(p.post_author)) || 'CAMEKANS',
      commentCount: comments.length,
      commentCountReal: comments.filter((c) => c.type === 'comment').length,
      comments,
      readingMinutes: Math.max(1, Math.ceil(wordCount / 200)),
      wordCount,
    });
  }

  // --- Write data
  fs.writeFileSync(
    path.join(SRC_DATA_DIR, 'posts.json'),
    `${JSON.stringify(postsOutput, null, 0)}\n`,
  );
  fs.writeFileSync(
    path.join(SRC_DATA_DIR, 'categories.json'),
    `${JSON.stringify(categoriesOutput, null, 2)}\n`,
  );
  fs.writeFileSync(path.join(SRC_DATA_DIR, 'tags.json'), `${JSON.stringify(tagsOutput, null, 2)}\n`);

  const searchIndex = postsOutput.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    dateDisplay: p.dateDisplay,
    categories: p.categories.map((c) => c.name),
    categorySlugs: p.categories.map((c) => c.slug),
    image: p.imageThumb || p.image,
    commentCount: p.commentCount,
    search: normalizeForSearch(
      [p.title, p.excerpt, p.categories.map((c) => c.name).join(' '), p.tags.map((t) => t.name).join(' ')].join(
        ' ',
      ),
    ),
  }));
  fs.writeFileSync(
    path.join(SRC_DATA_DIR, 'search-index.json'),
    `${JSON.stringify(searchIndex, null, 0)}\n`,
  );

  // --- Image manifest for optimize-images.mjs
  const thumbs = [...thumbsToGenerate.entries()].map(([src, out]) => {
    const dims = featuredDims.get(src) || { width: null, height: null };
    let width = dims.width;
    let height = dims.height;
    if (width && height && width > 640) {
      height = Math.round((height * 640) / width);
      width = 640;
    }
    return { source: src, output: out, width, height };
  });
  const manifest = {
    siteUrl: SITE_URL,
    images: [...imageOutputMap.entries()].map(([source, output]) => ({ source, output })),
    thumbs,
    logo: { source: '/wp-content/uploads/2020/05/cm1.png', output: '/logo.png' },
    favicon: { source: '/favicon.ico', output: '/favicon.ico' },
  };
  fs.writeFileSync(path.join(CACHE_DIR, 'image-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  // --- Sitemap
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: postsOutput[0]?.modifiedIso },
    { loc: `${SITE_URL}/tum-yazilar/`, lastmod: postsOutput[0]?.modifiedIso },
    ...categoriesOutput.map((c) => ({
      loc: `${SITE_URL}/kategori/${c.slug}/`,
      lastmod: postsOutput.find((p) => p.categories.some((pc) => pc.slug === c.slug))?.modifiedIso,
    })),
    ...tagsOutput.map((t) => ({
      loc: `${SITE_URL}/etiket/${t.slug}/`,
      lastmod: postsOutput.find((p) => p.tags.some((pt) => pt.slug === t.slug))?.modifiedIso,
    })),
    ...postsOutput.map((p) => ({ loc: `${SITE_URL}/${p.slug}/`, lastmod: p.modifiedIso })),
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${
        u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ''
      }\n  </url>`,
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml);

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt);

  const adsTxt = `google.com, pub-4745552056973920, DIRECT, f08c47fec0942fa0\n`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'ads.txt'), adsTxt);

  // --- RSS
  const rssItems = postsOutput.slice(0, 30);
  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(SITE_URL)}/</link>
    <description>${escapeXml(SITE_TAGLINE)}</description>
    <language>tr</language>
    <atom:link href="${escapeXml(SITE_URL)}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${new Date(rssItems[0]?.dateIso || Date.now()).toUTCString()}</lastBuildDate>
${rssItems
  .map(
    (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(SITE_URL)}/${escapeXml(p.slug)}/</link>
      <guid isPermaLink="true">${escapeXml(SITE_URL)}/${escapeXml(p.slug)}/</guid>
      <pubDate>${new Date(p.dateIso).toUTCString()}</pubDate>
      <description>${escapeXml(p.excerpt)}</description>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'rss.xml'), rssXml);

  // --- Output summary
  console.log(`posts: ${postsOutput.length}`);
  console.log(`categories: ${categoriesOutput.length}`);
  console.log(`tags: ${tagsOutput.length}`);
  console.log(
    `comments: ${postsOutput.reduce((sum, p) => sum + p.commentCount, 0)} (real: ${postsOutput.reduce(
      (sum, p) => sum + p.commentCountReal,
      0,
    )})`,
  );
  console.log(`images: ${manifest.images.length}, thumbs: ${thumbs.length}`);
  if (leftoverShortcodeSamples.length) {
    console.log(
      `kalan shortcode benzeri örnekler (${leftoverShortcodeSamples.length}):`,
      [...new Set(leftoverShortcodeSamples)].slice(0, 20),
    );
  } else {
    console.log('kalan shortcode yok ✔');
  }
  console.log(`site url: ${SITE_URL}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
