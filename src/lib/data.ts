import postsJson from '@/data/posts.json';
import categoriesJson from '@/data/categories.json';
import tagsJson from '@/data/tags.json';
import type { Category, Post, Tag } from './types';

export const posts = postsJson as unknown as Post[];
export const categories = categoriesJson as unknown as Category[];
export const tags = tagsJson as unknown as Tag[];

const postBySlug = new Map(posts.map((post) => [post.slug, post]));
const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));
const tagBySlug = new Map(tags.map((tag) => [tag.slug, tag]));

export function getPostBySlug(slug: string): Post | undefined {
  return postBySlug.get(slug);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categoryBySlug.get(slug);
}

export function getTagBySlug(slug: string): Tag | undefined {
  return tagBySlug.get(slug);
}

export function getPostsByCategory(slug: string): Post[] {
  return posts.filter((post) => post.categories.some((category) => category.slug === slug));
}

export function getPostsByTag(slug: string): Post[] {
  return posts.filter((post) => post.tags.some((tag) => tag.slug === slug));
}

export function getLatestPosts(limit: number): Post[] {
  return posts.slice(0, limit);
}

export function getPopularPosts(limit = 5): Post[] {
  return [...posts]
    .sort((a, b) => b.commentCount - a.commentCount || (a.dateIso < b.dateIso ? 1 : -1))
    .slice(0, limit);
}

export function getRelatedPosts(post: Post, limit = 3): Post[] {
  const categorySlugs = new Set(post.categories.map((category) => category.slug));
  return posts
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => ({
      post: candidate,
      score: candidate.categories.filter((category) => categorySlugs.has(category.slug)).length,
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.post.dateIso < b.post.dateIso ? 1 : a.post.dateIso > b.post.dateIso ? -1 : 0),
    )
    .slice(0, limit)
    .map((entry) => entry.post);
}

export function getTopTags(limit = 30): Tag[] {
  return tags.slice(0, limit);
}

export function getPostsGroupedByYear(): Array<{ year: number; posts: Post[] }> {
  const groups = new Map<number, Post[]>();
  for (const post of posts) {
    const year = Number(post.date.slice(0, 4));
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year)!.push(post);
  }
  return [...groups.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, yearPosts]) => ({ year, posts: yearPosts }));
}
