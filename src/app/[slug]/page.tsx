import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdUnit from '@/components/AdUnit';
import Breadcrumbs from '@/components/Breadcrumbs';
import Comments from '@/components/Comments';
import PostCard from '@/components/PostCard';
import ShareButtons from '@/components/ShareButtons';
import Sidebar from '@/components/Sidebar';
import { getPostBySlug, getRelatedPosts, posts } from '@/lib/data';
import { SITE } from '@/lib/site';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  const url = `/${post.slug}/`;
  const image = new URL(post.image || '/og-default.png', SITE.url).toString();

  return {
    title: { absolute: post.metaTitle },
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: post.metaTitle,
      description: post.description,
      siteName: SITE.name,
      locale: 'tr_TR',
      publishedTime: post.dateIso,
      modifiedTime: post.modifiedIso,
      authors: [post.author],
      section: post.categories[0]?.name,
      tags: post.tags.slice(0, 10).map((tag) => tag.name),
      images: [
        {
          url: image,
          width: post.imageWidth ?? 1200,
          height: post.imageHeight ?? 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.metaTitle,
      description: post.description,
      images: [image],
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const related = getRelatedPosts(post, 3);
  const postUrl = `${SITE.url}/${post.slug}/`;
  const primaryCategory = post.categories[0];
  const adSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE;
  const crumbTitle = post.title.length > 48 ? `${post.title.slice(0, 45)}…` : post.title;

  return (
    <div className="container">
      <div className="layout-with-sidebar">
        <div className="content-main">
          <article className="article">
            <Breadcrumbs
              items={[
                { href: '/', label: 'Ana Sayfa' },
                ...(primaryCategory
                  ? [{ href: `/kategori/${primaryCategory.slug}/`, label: primaryCategory.name }]
                  : []),
                { label: crumbTitle },
              ]}
            />

            <header className="article-header">
              <div className="article-categories">
                {post.categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/kategori/${category.slug}/`}
                    className="badge"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
              <h1 className="article-title">{post.title}</h1>
              <div className="article-meta">
                <span className="article-author">
                  <span className="author-avatar" aria-hidden="true">
                    {post.author.slice(0, 1)}
                  </span>
                  {post.author}
                </span>
                <time dateTime={post.dateIso}>{post.dateDisplay}</time>
                <span>{post.readingMinutes} dk okuma</span>
                <a href="#yorumlar" className="article-comments-link">
                  {post.commentCount} yorum
                </a>
              </div>
            </header>

            {post.image ? (
              <figure className="article-hero">
                <img
                  src={post.image}
                  alt={post.title}
                  width={post.imageWidth ?? undefined}
                  height={post.imageHeight ?? undefined}
                  fetchPriority="high"
                  decoding="async"
                />
              </figure>
            ) : null}

            <div
              className="post-content"
              dangerouslySetInnerHTML={{ __html: post.contentHtml }}
            />

            {adSlot ? <AdUnit slot={adSlot} /> : null}

            {post.tags.length > 0 ? (
              <div className="post-tags">
                <span className="post-tags-label">Etiketler:</span>
                {post.tags.map((tag) => (
                  <Link key={tag.slug} href={`/etiket/${tag.slug}/`} className="tag-pill">
                    {tag.name}
                  </Link>
                ))}
              </div>
            ) : null}

            <ShareButtons url={postUrl} title={post.title} />
          </article>

          {related.length > 0 ? (
            <section className="related-section" aria-labelledby="related-title">
              <div className="section-head">
                <h2 id="related-title" className="section-title">
                  İlgili Yazılar
                </h2>
              </div>
              <div className="post-grid related-grid">
                {related.map((relatedPost) => (
                  <PostCard key={relatedPost.slug} post={relatedPost} headingLevel="h2" />
                ))}
              </div>
            </section>
          ) : null}

          <Comments comments={post.comments} />
        </div>

        <Sidebar />
      </div>
    </div>
  );
}
