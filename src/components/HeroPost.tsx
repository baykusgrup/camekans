import Link from 'next/link';
import type { Post } from '@/lib/types';

export default function HeroPost({ post }: { post: Post }) {
  const category = post.categories[0];

  return (
    <article className="hero-post">
      <Link href={`/${post.slug}/`} className="hero-post-media" aria-label={post.title}>
        {post.image ? (
          <img
            src={post.image}
            alt={post.title}
            width={post.imageWidth ?? undefined}
            height={post.imageHeight ?? undefined}
            fetchPriority="high"
            decoding="async"
          />
        ) : (
          <span className="post-card-placeholder">{post.title.slice(0, 1)}</span>
        )}
      </Link>
      <div className="hero-post-overlay">
        {category ? (
          <Link href={`/kategori/${category.slug}/`} className="badge badge-light">
            {category.name}
          </Link>
        ) : null}
        <h2 className="hero-post-title">
          <Link href={`/${post.slug}/`}>{post.title}</Link>
        </h2>
        <p className="hero-post-excerpt">{post.excerpt}</p>
        <div className="post-meta post-meta-light">
          <time dateTime={post.dateIso}>{post.dateDisplay}</time>
          {post.commentCount > 0 ? <span>· {post.commentCount} yorum</span> : null}
          <span>· {post.readingMinutes} dk okuma</span>
        </div>
      </div>
    </article>
  );
}
