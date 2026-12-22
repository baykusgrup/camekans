import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import PostCard from '@/components/PostCard';
import Sidebar from '@/components/Sidebar';
import { categories, getCategoryBySlug, getPostsByCategory } from '@/lib/data';
import { SITE } from '@/lib/site';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};

  const url = `/kategori/${category.slug}/`;
  const title = `${category.name} Yazıları`;
  const description = `${SITE.name} ${category.name} kategorisindeki ${category.count} yazı: ipuçları, öneriler ve ilginç içerikler.`;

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

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const categoryPosts = getPostsByCategory(category.slug);

  return (
    <div className="container">
      <Breadcrumbs
        items={[
          { href: '/', label: 'Ana Sayfa' },
          { label: category.name },
        ]}
      />

      <header className="page-header">
        <h1 className="page-title">{category.name}</h1>
        <p className="page-subtitle">
          {category.name} kategorisinde {category.count} yazı bulunuyor.
        </p>
      </header>

      <div className="layout-with-sidebar">
        <div className="content-main">
          <div className="post-grid">
            {categoryPosts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
        <Sidebar />
      </div>
    </div>
  );
}
