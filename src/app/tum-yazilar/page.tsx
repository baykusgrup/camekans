import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import ListPost from '@/components/ListPost';
import Sidebar from '@/components/Sidebar';
import { getPostsGroupedByYear, posts } from '@/lib/data';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Tüm Yazılar',
  description: `${SITE.name} sitesindeki tüm yazılar (${posts.length} yazı), yıllara göre listelenmiştir.`,
  alternates: { canonical: '/tum-yazilar/' },
};

export default function AllPostsPage() {
  const grouped = getPostsGroupedByYear();

  return (
    <div className="container">
      <Breadcrumbs
        items={[
          { href: '/', label: 'Ana Sayfa' },
          { label: 'Tüm Yazılar' },
        ]}
      />

      <header className="page-header">
        <h1 className="page-title">Tüm Yazılar</h1>
        <p className="page-subtitle">
          Toplam {posts.length} yazı. Bir konu bulmak için{' '}
          <Link href="/arama/" className="inline-link">
            arama
          </Link>{' '}
          sayfasını da kullanabilirsiniz.
        </p>
      </header>

      <div className="layout-with-sidebar">
        <div className="content-main">
          {grouped.map(({ year, posts: yearPosts }) => (
            <section key={year} className="archive-year" aria-labelledby={`year-${year}`}>
              <div className="section-head">
                <h2 id={`year-${year}`} className="section-title">
                  {year}
                  <span className="year-count">{yearPosts.length} yazı</span>
                </h2>
              </div>
              <div className="archive-grid">
                {yearPosts.map((post) => (
                  <ListPost key={post.slug} post={post} showExcerpt showCategory />
                ))}
              </div>
            </section>
          ))}
        </div>
        <Sidebar />
      </div>
    </div>
  );
}
