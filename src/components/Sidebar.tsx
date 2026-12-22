import Link from 'next/link';
import { categories, getPopularPosts, getTopTags } from '@/lib/data';
import ListPost from './ListPost';

export default function Sidebar() {
  const popular = getPopularPosts(5);
  const topTags = getTopTags(30);

  return (
    <aside className="sidebar">
      <section className="widget">
        <h2 className="widget-title">Kategoriler</h2>
        <ul className="category-list">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link href={`/kategori/${category.slug}/`} className="category-list-link">
                <span>{category.name}</span>
                <span className="count">{category.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="widget">
        <h2 className="widget-title">En Çok Yorumlananlar</h2>
        <div className="popular-list">
          {popular.map((post) => (
            <ListPost key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <section className="widget">
        <h2 className="widget-title">Etiketler</h2>
        <div className="tag-cloud">
          {topTags.map((tag) => (
            <Link key={tag.slug} href={`/etiket/${tag.slug}/`} className="tag-pill">
              {tag.name}
            </Link>
          ))}
        </div>
      </section>
    </aside>
  );
}
