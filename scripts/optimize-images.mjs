#!/usr/bin/env node
/**
 * .cache/image-manifest.json içindeki görselleri WebP'ye dönüştürür.
 * Çıktı: public/uploads/**, public/thumbs/**, public/logo.png, public/favicon.ico
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SITE_DIR = process.cwd();
const WP_PUBLIC_DIR =
  process.env.WP_BACKUP_PUBLIC ||
  path.resolve(SITE_DIR, '../_extract/backup-8.30.2022_23-06-53_camekans/homedir/public_html');
const MANIFEST_PATH = path.join(SITE_DIR, '.cache', 'image-manifest.json');
const PUBLIC_DIR = path.join(SITE_DIR, 'public');
const FORCE = process.argv.includes('--force');

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

const absSource = (p) => path.join(WP_PUBLIC_DIR, String(p).replace(/^\/+/, ''));
const absOutput = (p) => path.join(PUBLIC_DIR, String(p).replace(/^\/+/, ''));

function upToDate(src, dest) {
  if (FORCE) return false;
  try {
    const s = fs.statSync(src);
    const d = fs.statSync(dest);
    return d.mtimeMs >= s.mtimeMs && d.size > 0;
  } catch {
    return false;
  }
}

async function runPool(items, worker, concurrency = 6) {
  let next = 0;
  let done = 0;
  const errors = [];
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      const item = items[index];
      try {
        await worker(item);
      } catch (err) {
        errors.push({ item, err });
      }
      done++;
      if (done % 100 === 0) {
        process.stdout.write(`  ${done}/${items.length}\n`);
      }
    }
  });
  await Promise.all(runners);
  return errors;
}

async function convert(item, { width, quality }) {
  const src = absSource(item.source);
  const dest = absOutput(item.output);
  if (!fs.existsSync(src)) {
    throw new Error(`kaynak yok: ${src}`);
  }
  if (upToDate(src, dest)) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  await sharp(src, { failOn: 'none' })
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 4 })
    .toFile(dest);
}

function dirSize(dir) {
  let total = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirSize(p);
    else total += fs.statSync(p).size;
  }
  return total;
}

async function main() {
  console.log(`Manifest: ${manifest.images.length} görsel, ${manifest.thumbs.length} thumbnail`);

  console.log('Görseller dönüştürülüyor...');
  const imageErrors = await runPool(
    manifest.images,
    (item) => convert(item, { width: 1280, quality: 78 }),
    8,
  );
  if (imageErrors.length) {
    console.warn(`[uyarı] ${imageErrors.length} görsel dönüştürülemedi:`);
    for (const { item, err } of imageErrors.slice(0, 20)) {
      console.warn(`  ${item.source} -> ${item.output}: ${err.message}`);
    }
  }

  console.log('Thumbnail\'lar dönüştürülüyor...');
  const thumbErrors = await runPool(
    manifest.thumbs,
    (item) => convert(item, { width: 640, quality: 76 }),
    8,
  );
  if (thumbErrors.length) {
    console.warn(`[uyarı] ${thumbErrors.length} thumbnail dönüştürülemedi:`);
    for (const { item, err } of thumbErrors.slice(0, 20)) {
      console.warn(`  ${item.source} -> ${item.output}: ${err.message}`);
    }
  }

  // Logo + favicon
  if (manifest.logo) {
    const src = absSource(manifest.logo.source);
    const dest = absOutput(manifest.logo.output);
    if (fs.existsSync(src)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
      console.log(`logo kopyalandı -> ${manifest.logo.output}`);
      // Icon varyantları
      for (const size of [180, 192, 512]) {
        const iconDest = path.join(PUBLIC_DIR, `icon-${size}.png`);
        if (!upToDate(src, iconDest)) {
          await sharp(src).resize(size, size, { fit: 'contain', background: '#ffffff' }).png().toFile(iconDest);
        }
      }
    } else {
      console.warn(`[uyarı] logo bulunamadı: ${src}`);
    }
  }
  if (manifest.favicon) {
    const src = absSource(manifest.favicon.source);
    const dest = absOutput(manifest.favicon.output);
    if (fs.existsSync(src)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
      console.log(`favicon kopyalandı -> ${manifest.favicon.output}`);
    } else {
      console.warn(`[uyarı] favicon bulunamadı: ${src}`);
    }
  }

  // Varsayılan OG görseli (sosyal medya paylaşımı için)
  const ogPath = path.join(PUBLIC_DIR, 'og-default.png');
  if (!fs.existsSync(ogPath) || FORCE) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#0b8f8f"/>
          <stop offset="1" stop-color="#075e5e"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#g)"/>
      <circle cx="1080" cy="110" r="210" fill="#ffffff" opacity="0.07"/>
      <circle cx="110" cy="560" r="260" fill="#ffffff" opacity="0.06"/>
      <text x="600" y="300" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="112" font-weight="800" fill="#ffffff" letter-spacing="10">CAMEKANS</text>
      <text x="600" y="380" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="34" fill="#d1faea" letter-spacing="2">Bu Medya Vitrininde Çok Şey Var</text>
    </svg>`;
    try {
      await sharp(Buffer.from(svg)).png().toFile(ogPath);
      console.log('og-default.png oluşturuldu');
    } catch (err) {
      console.warn(`[uyarı] og-default.png oluşturulamadı: ${err.message}`);
    }
  }

  const uploadsSize = dirSize(path.join(PUBLIC_DIR, 'uploads'));
  const thumbsSize = dirSize(path.join(PUBLIC_DIR, 'thumbs'));
  console.log(
    `Tamamlandı. uploads: ${(uploadsSize / 1e6).toFixed(1)} MB, thumbs: ${(thumbsSize / 1e6).toFixed(
      1,
    )} MB, hatalar: ${imageErrors.length + thumbErrors.length}`,
  );
  if (imageErrors.length || thumbErrors.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
