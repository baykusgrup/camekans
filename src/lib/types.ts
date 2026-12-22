export type CategoryRef = {
  slug: string;
  name: string;
};

export type TagRef = CategoryRef;

export type CommentType = 'comment' | 'pingback' | 'trackback' | string;

export type CommentItem = {
  id: number;
  author: string;
  date: string;
  dateIso: string;
  content: string;
  type: CommentType;
  authorUrl: string | null;
};

export type Post = {
  id: number;
  slug: string;
  title: string;
  date: string;
  dateIso: string;
  modified: string;
  modifiedIso: string;
  dateDisplay: string;
  contentHtml: string;
  excerpt: string;
  description: string;
  metaTitle: string;
  image: string | null;
  imageThumb: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  categories: CategoryRef[];
  tags: TagRef[];
  author: string;
  commentCount: number;
  commentCountReal: number;
  comments: CommentItem[];
  readingMinutes: number;
  wordCount: number;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  count: number;
};

export type Tag = Category;

export type SearchItem = {
  slug: string;
  title: string;
  excerpt: string;
  dateDisplay: string;
  categories: string[];
  categorySlugs: string[];
  image: string | null;
  commentCount: number;
  search: string;
};
