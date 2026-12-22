import Link from 'next/link';
import type { Post } from '@/lib/types';

export default function PostCard({
  post,
  headingLevel = 'h3',
}: {
  post: Post;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  const category = post.categories[0];

  return (
    <article className="post-card">
      <Link href={`/${post.slug}/`} className="post-card-media" aria-label={post.title}>
        {post.imageThumb ? (
          <img
            src={post.imageThumb}
            alt={post.title}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="post-card-placeholder">{post.title.slice(0, 1)}</span>
        )}
      </Link>

      <div className="post-card-body">
        {category ? (
          <Link href={`/kategori/${category.slug}/`} className="badge">
            {category.name}
          </Link>
        ) : null}
        <Heading className="post-card-title">
          <Link href={`/${post.slug}/`}>{post.title}</Link>
        </Heading>
        <p className="post-card-excerpt">{post.excerpt}</p>
        <div className="post-meta">
          <time dateTime={post.dateIso}>{post.dateDisplay}</time>
          {post.commentCount > 0 ? <span>· {post.commentCount} yorum</span> : null}
          <span>· {post.readingMinutes} dk okuma</span>
        </div>
      </div>
    </article>
  );
}
