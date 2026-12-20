import data from '../data/posts.json';
import type { Lang } from '../i18n';

export interface Post {
  id: string; slug: string; title: string; published: string; updated: string;
  original: string; image: string | null; labels: string[]; excerpt: string; html: string;
}

export const posts: Post[] = data as Post[];

export function formatDate(iso: string, lang: Lang) {
  return new Date(iso).toLocaleDateString(lang === 'no' ? 'nb-NO' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Oslo' });
}

export const postHref = (p: Post) => `/blogg/${p.slug}/`;
