import { posts } from '../../lib/blog';

/** Fulltekst for søket på bloggsiden. Hentes først når noen begynner å søke. */
export function GET() {
  const strip = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  return new Response(JSON.stringify(posts.map((p) => [p.id, strip(p.html).toLowerCase()])), { headers: { 'Content-Type': 'application/json' } });
}
