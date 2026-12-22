import type { Metadata } from 'next';
import Link from 'next/link';
import HeroPost from '@/components/HeroPost';
import ListPost from '@/components/ListPost';
import PostCard from '@/components/PostCard';
import Sidebar from '@/components/Sidebar';
import { categories, getLatestPosts, getPostsByCategory } from '@/lib/data';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  description: SITE.description,
  alternates: { canonical: '/' },
};

export default function HomePage() {
  const latest = getLatestPosts(13);
  const hero = latest[0];
  const sidePosts = latest.slice(1, 5);
  const gridPosts = latest.slice(5, 13);

  const categorySections = categories.map((category) => ({
    category,
    posts: getPostsByCategory(category.slug).slice(0, 3),
  }));

  return (
    <div className="container">
      <section className="home-hero" aria-label="Öne çıkan yazılar">
        <div className="hero-main">{hero ? <HeroPost post={hero} /> : null}</div>
        <div className="hero-side">
          {sidePosts.map((post) => (
            <ListPost key={post.slug} post={post} showCategory />
          ))}
        </div>
      </section>

      <div className="layout-with-sidebar">
        <div className="content-main">
          <section className="home-section">
            <div className="section-head">
              <h2 className="section-title">Son Yazılar</h2>
              <Link href="/tum-yazilar/" className="section-more">
                Tüm yazılar →
              </Link>
            </div>
            <div className="post-grid">
              {gridPosts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          </section>

          {categorySections.map(({ category, posts }) =>
            posts.length > 0 ? (
              <section key={category.slug} className="home-section">
                <div className="section-head">
                  <h2 className="section-title">{category.name}</h2>
                  <Link href={`/kategori/${category.slug}/`} className="section-more">
                    Tümü ({category.count}) →
                  </Link>
                </div>
                <div className="post-grid">
                  {posts.map((post) => (
                    <PostCard key={post.slug} post={post} />
                  ))}
                </div>
              </section>
            ) : null,
          )}
        </div>

        <Sidebar />
      </div>
    </div>
  );
}
