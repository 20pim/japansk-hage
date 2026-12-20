#!/usr/bin/env node
/**
 * Henter alle innlegg fra den offentlige Blogger-feeden til www.ikebana.no
 * og lagrer dem som src/data/posts.json. Ingen innlogging i Blogger trengs.
 *
 *   npm run import:blog
 *
 * Miljøvariabler:
 *   FEED_URL   – feedens adresse (standard: Blogger-feeden til ikebana.no via blogger.com,
 *                siden www.ikebana.no ikke svarer på https)
 *   FEED_FILE  – les feeden fra en lokal JSON-fil i stedet for nettet (til testing)
 */
import { readFile, writeFile } from 'node:fs/promises';
import sanitizeHtml from 'sanitize-html';

const FEED_URL = process.env.FEED_URL || 'https://www.blogger.com/feeds/3557629520364418627/posts/default';
const OUT = new URL('../src/data/posts.json', import.meta.url);
const PAGE = 150;

async function fetchAll() {
  if (process.env.FEED_FILE) {
    const data = JSON.parse(await readFile(process.env.FEED_FILE, 'utf8'));
    return data.feed.entry || [];
  }
  const all = [];
  let start = 1;
  for (;;) {
    const url = `${FEED_URL}?alt=json&max-results=${PAGE}&start-index=${start}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'japansk-hage-importer' } });
    if (!res.ok) throw new Error(`Feed svarte ${res.status} for ${url}`);
    const data = await res.json();
    const entries = data.feed.entry || [];
    all.push(...entries);
    const total = Number(data.feed.openSearch$totalResults?.$t || 0);
    if (!entries.length || all.length >= total) break;
    start += entries.length;
  }
  return all;
}

/** Gjør Blogger-bildeadresser om til en gitt størrelse. */
export function resizeBlogger(src, size) {
  if (!/blogger\.googleusercontent\.com|bp\.blogspot\.com/.test(src)) return src;
  return src.replace(/\/(s\d+(-[a-z0-9-]+)?|w\d+-h\d+(-[a-z0-9-]+)?)\/(?=[^/]+$)/i, `/${size}/`);
}

function postPath(url) {
  // http://www.ikebana.no/2026/11/demonstrasjon-pa-drammens-museum.html -> 2026/11/demonstrasjon-pa-drammens-museum
  const m = url && url.match(/\/(\d{4})\/(\d{2})\/([^/?#]+?)\.html/);
  return m ? `${m[1]}/${m[2]}/${m[3]}` : null;
}

function clean(html) {
  let out = sanitizeHtml(html, {
    allowedTags: ['p', 'br', 'a', 'img', 'h2', 'h3', 'h4', 'i', 'em', 'b', 'strong', 'u', 'ul', 'ol', 'li', 'blockquote', 'figure', 'figcaption', 'div', 'span', 'iframe', 'hr'],
    allowedAttributes: { a: ['href'], img: ['src', 'alt'], iframe: ['src', 'allowfullscreen', 'title'] },
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
    allowedSchemes: ['https', 'http', 'mailto'],
    allowedSchemesByTag: { img: ['https', 'http'] },
    // Tabeller fra Blogger brukes bare til bildetekster: gjør dem om til figurer.
    transformTags: {
      table: 'figure', tbody: 'div', tr: 'div',
      td: (tag, attribs) => ({ tagName: attribs.class === 'tr-caption' ? 'figcaption' : 'div', attribs: {} }),
      img: (tag, attribs) => ({ tagName: 'img', attribs: { src: resizeBlogger((attribs.src || '').replace(/^http:/, 'https:'), 's1600'), alt: attribs.alt || '' } }),
      a: (tag, attribs) => {
        let href = attribs.href || '';
        const p = postPath(href);
        if (p && /ikebana\.no/.test(href)) href = `/blogg/${p}/`;
        return { tagName: 'a', attribs: { href } };
      },
    },
    exclusiveFilter: (frame) => frame.tag === 'img' && !frame.attribs.src,
  });
  // Lenker rundt bilder (til fullstørrelse hos Blogger) fjernes, bildet beholdes.
  out = out.replace(/<a href="https?:\/\/[^"]*(?:googleusercontent|blogspot)[^"]*">\s*(<img[^>]*>)?\s*<\/a>/gi, (_, img) => img || '');
  // Tomme avsnitt og lange rekker med linjeskift (brukt som avstand rundt flytende bilder i Blogger).
  out = out.replace(/&nbsp;/g, ' ').replace(/<a href="[^"]*">\s*<\/a>/g, '');
  for (let i = 0; i < 3; i++) {
    out = out
      .replace(/<(p|div|span|h2|h3|figure)>\s*(<br \/>\s*)*<\/\1>/g, '')
      .replace(/(<br \/>\s*){2,}/g, '<br />')
      .replace(/<(p|div)>\s*<br \/>/g, '<$1>')
      .replace(/<br \/>\s*<\/(p|div)>/g, '</$1>');
  }
  out = out.replace(/<a href="[^"]*">\s*<\/a>/g, '').replace(/\n{2,}/g, '\n').trim();
  return out;
}

function excerpt(html, n = 170) {
  const text = html.replace(/<figcaption>[\s\S]*?<\/figcaption>/g, ' ').replace(/<\/?(a|i|em|b|strong|span|u)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
  if (text.length <= n) return text;
  return text.slice(0, text.lastIndexOf(' ', n)).replace(/[,.;:–-]+$/, '') + '…';
}

const entries = await fetchAll();
const posts = entries.map((e) => {
  const url = (e.link.find((l) => l.rel === 'alternate') || {}).href;
  const raw = e.content ? e.content.$t : (e.summary ? e.summary.$t : '');
  const html = clean(raw);
  const firstImg = html.match(/<img src="([^"]+)"/);
  const thumb = e.media$thumbnail ? e.media$thumbnail.url.replace(/^http:/, 'https:') : firstImg ? firstImg[1] : null;
  return {
    id: e.id.$t.split('post-').pop(),
    slug: postPath(url) || e.id.$t.split('post-').pop(),
    title: e.title.$t.trim() || 'Uten tittel',
    published: e.published.$t,
    updated: e.updated.$t,
    original: url,
    image: thumb ? resizeBlogger(thumb, 'w960-h600-c') : null,
    labels: (e.category || []).map((c) => c.term),
    excerpt: excerpt(html),
    html,
  };
}).sort((a, b) => b.published.localeCompare(a.published));

await writeFile(OUT, JSON.stringify(posts, null, 1) + '\n');
console.log(`Lagret ${posts.length} innlegg i src/data/posts.json`);
