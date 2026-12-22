'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { SearchItem } from '@/lib/types';
import { normalizeSearch } from '@/lib/format';

export default function SearchClient({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState('');
  const normalizedQuery = normalizeSearch(query);

  const results = useMemo(() => {
    if (!normalizedQuery) return [];
    const tokens = normalizedQuery.split(' ').filter(Boolean);
    return items
      .map((item) => {
        const title = normalizeSearch(item.title);
        let score = 0;
        for (const token of tokens) {
          if (!item.search.includes(token)) continue;
          score += 3;
          if (title.includes(token)) score += 8;
          if (title.startsWith(token)) score += 4;
        }
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || (a.item.dateDisplay < b.item.dateDisplay ? 1 : -1))
      .map((entry) => entry.item);
  }, [items, normalizedQuery]);

  return (
    <div className="search-page">
      <form className="search-form" role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="site-search" className="sr-only">
          Sitede ara
        </label>
        <span className="search-form-icon" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>
        <input
          id="site-search"
          type="search"
          className="search-input"
          placeholder="Başlık, etiket veya konu ara…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
      </form>

      {normalizedQuery ? (
        <p className="search-summary" role="status">
          {results.length > 0
            ? `“${query.trim()}” için ${results.length} yazı bulundu.`
            : `“${query.trim()}” için sonuç bulunamadı.`}
        </p>
      ) : (
        <p className="search-summary">
          {items.length} yazı içinde arama yapabilirsiniz. Örneğin: “sağlık”, “bebek”, “koronavirüs”…
        </p>
      )}

      {results.length > 0 ? (
        <div className="search-results post-grid">
          {results.map((item) => (
            <article key={item.slug} className="post-card">
              <Link href={`/${item.slug}/`} className="post-card-media" aria-label={item.title}>
                {item.image ? (
                  <img src={item.image} alt={item.title} loading="lazy" decoding="async" />
                ) : (
                  <span className="post-card-placeholder">{item.title.slice(0, 1)}</span>
                )}
              </Link>
              <div className="post-card-body">
                {item.categories[0] && item.categorySlugs[0] ? (
                  <Link href={`/kategori/${item.categorySlugs[0]}/`} className="badge">
                    {item.categories[0]}
                  </Link>
                ) : null}
                <h3 className="post-card-title">
                  <Link href={`/${item.slug}/`}>{item.title}</Link>
                </h3>
                <p className="post-card-excerpt">{item.excerpt}</p>
                <div className="post-meta">
                  <span>{item.dateDisplay}</span>
                  {item.commentCount > 0 ? <span>· {item.commentCount} yorum</span> : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
