import Link from 'next/link';
import { categories, getLatestPosts } from '@/lib/data';
import { SITE } from '@/lib/site';

export default function SiteFooter() {
  const latest = getLatestPosts(5);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="footer-brand-link">
            <img src={SITE.logo} alt={SITE.name} width={56} height={56} className="footer-logo" />
            <span>{SITE.name}</span>
          </Link>
          <p className="footer-text">{SITE.footerText}</p>
        </div>

        <div>
          <h3 className="footer-title">Kategoriler</h3>
          <ul className="footer-list">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={`/kategori/${category.slug}/`}>{category.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="footer-title">Son Yazılar</h3>
          <ul className="footer-list">
            {latest.map((post) => (
              <li key={post.slug}>
                <Link href={`/${post.slug}/`}>{post.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="footer-title">Bağlantılar</h3>
          <ul className="footer-list">
            <li>
              <Link href="/tum-yazilar/">Tüm Yazılar</Link>
            </li>
            <li>
              <Link href="/arama/">Arama</Link>
            </li>
            <li>
              <a href="/rss.xml">RSS Akışı</a>
            </li>
            <li>
              <a href="/sitemap.xml">Site Haritası</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>
            © {year} {SITE.name}. Tüm hakları saklıdır.
          </span>
          <span>{SITE.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
