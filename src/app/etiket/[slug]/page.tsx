import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import PostCard from '@/components/PostCard';
import Sidebar from '@/components/Sidebar';
import { getPostsByTag, getTagBySlug, tags } from '@/lib/data';
import { SITE } from '@/lib/site';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return tags.map((tag) => ({ slug: tag.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tag = getTagBySlug(slug);
  if (!tag) return {};

  const url = `/etiket/${tag.slug}/`;
  const title = `Etiket: ${tag.name}`;
  const description = `${SITE.name} “${tag.name}” etiketli ${tag.count} yazı.`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: `${title} | ${SITE.name}`,
      description,
      siteName: SITE.name,
      locale: 'tr_TR',
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: SITE.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE.name}`,
      description,
      images: ['/og-default.png'],
    },
  };
}

export default async function TagPage({ params }: PageProps) {
  const { slug } = await params;
  const tag = getTagBySlug(slug);
  if (!tag) notFound();

  const tagPosts = getPostsByTag(tag.slug);

  return (
    <div className="container">
      <Breadcrumbs
        items={[
          { href: '/', label: 'Ana Sayfa' },
          { label: `Etiket: ${tag.name}` },
        ]}
      />

      <header className="page-header">
        <h1 className="page-title">Etiket: {tag.name}</h1>
        <p className="page-subtitle">
          “{tag.name}” etiketiyle işaretlenmiş {tag.count} yazı bulunuyor.
        </p>
      </header>

      <div className="layout-with-sidebar">
        <div className="content-main">
          <div className="post-grid">
            {tagPosts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
        <Sidebar />
      </div>
    </div>
  );
}
