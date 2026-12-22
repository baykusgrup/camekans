import type { Metadata } from 'next';
import searchIndex from '@/data/search-index.json';
import Breadcrumbs from '@/components/Breadcrumbs';
import SearchClient from '@/components/SearchClient';
import type { SearchItem } from '@/lib/types';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Arama',
  description: `${SITE.name} sitesindeki ${searchIndex.length} yazı içinde başlık, etiket ve konuya göre arama yapın.`,
  alternates: { canonical: '/arama/' },
};

export default function SearchPage() {
  const items = searchIndex as unknown as SearchItem[];

  return (
    <div className="container">
      <Breadcrumbs
        items={[
          { href: '/', label: 'Ana Sayfa' },
          { label: 'Arama' },
        ]}
      />

      <header className="page-header">
        <h1 className="page-title">Arama</h1>
        <p className="page-subtitle">
          {SITE.name} arşivindeki {items.length} yazı içinde arama yapın.
        </p>
      </header>

      <SearchClient items={items} />
    </div>
  );
}
