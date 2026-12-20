import data from '../data/posts.json';
import { url, BASE, type Lang } from '../i18n';

export interface Post {
  id: string; slug: string; title: string; published: string; updated: string;
  original: string; image: string | null; labels: string[]; excerpt: string; html: string;
}

export const posts: Post[] = data as Post[];

export function formatDate(iso: string, lang: Lang) {
  return new Date(iso).toLocaleDateString(lang === 'no' ? 'nb-NO' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Oslo' });
}

export const postHref = (p: Post) => url(`/blogg/${p.slug}/`);

/** Interne lenker i innleggene peker på /blogg/…; legg til grunnstien. */
export const postHtml = (p: Post) => p.html.replaceAll('href="/blogg/', `href="${BASE}/blogg/`);
