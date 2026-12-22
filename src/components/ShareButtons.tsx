'use client';

import { useState } from 'react';

export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;

  const links = [
    { label: 'X', href: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { label: 'WhatsApp', href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
    { label: 'Telegram', href: `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}` },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* pano izni yoksa sessizce geç */
    }
  };

  return (
    <div className="share-buttons" aria-label="Yazıyı paylaş">
      <span className="share-label">Paylaş:</span>
      {links.map((link) => (
        <a
          key={link.label}
          className="share-btn"
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {link.label}
        </a>
      ))}
      <button type="button" className="share-btn share-copy" onClick={copyLink}>
        {copied ? 'Kopyalandı ✓' : 'Bağlantıyı Kopyala'}
      </button>
    </div>
  );
}
