import Link from 'next/link';
import type { Post } from '@/lib/types';

export default function ListPost({
  post,
  showExcerpt = false,
  showCategory = false,
}: {
  post: Post;
  showExcerpt?: boolean;
  showCategory?: boolean;
}) {
  const category = post.categories[0];

  return (
    <article className="list-post">
      <Link href={`/${post.slug}/`} className="list-post-media" aria-label={post.title}>
        {post.imageThumb ? (
          <img src={post.imageThumb} alt={post.title} loading="lazy" decoding="async" />
        ) : (
          <span className="post-card-placeholder">{post.title.slice(0, 1)}</span>
        )}
      </Link>
      <div className="list-post-body">
        {showCategory && category ? (
          <Link href={`/kategori/${category.slug}/`} className="badge">
            {category.name}
          </Link>
        ) : null}
        <h3 className="list-post-title">
          <Link href={`/${post.slug}/`}>{post.title}</Link>
        </h3>
        {showExcerpt ? <p className="list-post-excerpt">{post.excerpt}</p> : null}
        <div className="post-meta">
          <time dateTime={post.dateIso}>{post.dateDisplay}</time>
          {post.commentCount > 0 ? <span>· {post.commentCount} yorum</span> : null}
        </div>
      </div>
    </article>
  );
}
