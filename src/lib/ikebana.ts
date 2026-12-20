import { posts, postHtml, type Post } from './blog';
import { url } from '../i18n';

/**
 * Sidene fra ikebana.no som ikke er vanlige blogginnlegg. Innholdet hentes fra
 * blogginnleggene (posts.json), så det holdes oppdatert ved den nattlige importen.
 */
export const ikebanaPages = {
  galleri: { slug: '2017/01/galleri_11', path: '/ikebana/galleri/' },
  kurs: { slug: '2017/01/kurs-og-demo', path: '/ikebana/kurs/' },
  zen: { slug: '2018/02/zens-betydning-i-japan-og-ikebana', path: '/ikebana/zen/' },
  touch: { slug: '2017/01/en-japansk-touch-i-hjem-og-hage', path: '/ikebana/japansk-touch/' },
} as const;
export type IkebanaKey = keyof typeof ikebanaPages;

export const ikebanaPost = (k: IkebanaKey): Post | undefined => posts.find((p) => p.slug === ikebanaPages[k].slug);
export const ikebanaHref = (k: IkebanaKey) => url(ikebanaPages[k].path);
export const ikebanaHtml = (k: IkebanaKey) => {
  const p = ikebanaPost(k);
  return p ? postHtml(p) : '';
};

/** Blogger-bilder kan skaleres ved å bytte /s1600/ med en annen bredde. */
export const sized = (src: string, w: number) => src.replace(/\/(s\d+|w\d+-h\d+(-c)?)\//, `/s${w}/`);

/** Bildene i galleriet, med tittelen som står under hvert bilde («Tittel: …»). */
export function galleryItems() {
  const p = ikebanaPost('galleri');
  if (!p) return [];
  const items: { src: string; title: string }[] = [];
  const re = /<img[^>]*src="([^"]+)"[^>]*>|Tittel:\s*([^<]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(p.html))) {
    if (m[1]) items.push({ src: m[1], title: '' });
    else if (m[2] && items.length && !items[items.length - 1].title) items[items.length - 1].title = m[2].replace(/&amp;/g, '&').trim();
  }
  return items;
}

/** Bilder fra sidekolonnen på ikebana.no. */
const g = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/';
export const aboutImages = {
  lisbeth: g + 'AVvXsEjwgJx7EbKxCQJvfl0_HoF8Qgr2KPwjkloJFciYEWGb1gy_kwmBgcW3Y9wix92S5_IKGcjn11pEAC6Z7fi8PjmohHiwsrJzS03q4bD9ewvAQcEfkp9uNjx1Rc72Z1lBMyipupqana8K6oHO/s640/CIMG0699.JPG',
  flower: g + 'AVvXsEhcvEiNB4FRP0anciN5aeHPAy7pSJvD2gQ_gnN90ArpMKGbJO0Ljg4zpPmQbIV7cLvdU47JcHou750yIqoFycJUKf7GLVFyit6xicUTlJ_40oYgsXlwcXHfHDlpy2U97JvMl_TOMbsssfOu/s752/Ikebana+5-4.jpg',
  books: g + 'AVvXsEimeI_vwg73vKxtFIOn0074fNbjz_pHRizUXye6-B0RZsMHchObEVnrGAfP5EMJiNDXBnbKLi67TNb9m1PdF67jYK7OVlWn46tqfiGA5SNGZR1r-mgVzQxIbYmcix933XYN8CcufAjcvNQg/s800/CIMG1680.JPG',
  certificate: g + 'AVvXsEizofvnFdRNGpBgarMC7wJq4CyDjW48A9vgs78zsx95gN5g-barJB6b9sRAdj27_0CB3clS9rLz-H0bID3BPa_vcZc4wlcoPTyR5bPHqVQVqjB6r0NKH_cIse5_QUL7wg4VrEbvVHZ40hqc/s800/IMG_0834.JPG',
};
