import Link from 'next/link';
import { categories } from '@/lib/data';
import { SITE } from '@/lib/site';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label={`${SITE.name} ana sayfa`}>
          <img
            src={SITE.logo}
            alt={SITE.name}
            width={60}
            height={60}
            className="brand-logo"
          />
          <span className="brand-text">
            <span className="brand-name">{SITE.name}</span>
            <span className="brand-tagline">{SITE.tagline}</span>
          </span>
        </Link>

        <nav className="primary-nav" aria-label="Ana menü">
          <Link href="/" className="nav-link">
            Ana Sayfa
          </Link>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/kategori/${category.slug}/`}
              className="nav-link"
            >
              {category.name}
            </Link>
          ))}
          <Link href="/tum-yazilar/" className="nav-link">
            Tüm Yazılar
          </Link>
          <Link href="/arama/" className="nav-link nav-link-search" aria-label="Arama yap">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            Arama
          </Link>
        </nav>

        <details className="mobile-nav">
          <summary>Menü</summary>
          <nav className="mobile-nav-panel" aria-label="Mobil menü">
            <Link href="/">Ana Sayfa</Link>
            {categories.map((category) => (
              <Link key={category.slug} href={`/kategori/${category.slug}/`}>
                {category.name}
              </Link>
            ))}
            <Link href="/tum-yazilar/">Tüm Yazılar</Link>
            <Link href="/arama/">Arama</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
