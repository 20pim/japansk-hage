export type Lang = 'no' | 'en';

/** Nettstedets grunnsti (f.eks. '/japansk-hage' på GitHub Pages, '' på eget domene). */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path: string) => BASE + path;

const rawRoutes = {
  home: { no: '/', en: '/en/' },
  story: { no: '/var-historie/', en: '/en/our-story/' },
  visit: { no: '/planlegg-besoket/', en: '/en/plan-your-visit/' },
  book: { no: '/planlegg-besoket/#bestill', en: '/en/plan-your-visit/#book' },
  thanks: { no: '/planlegg-besoket/takk/', en: '/en/plan-your-visit/thanks/' },
  ikebana: { no: '/ikebana/', en: '/en/ikebana/' },
  blog: { no: '/blogg/', en: '/en/blog/' },
  privacy: { no: '/personvern/', en: '/en/privacy/' },
} as const;

export type RouteKey = keyof typeof rawRoutes;
export const routes = Object.fromEntries(
  Object.entries(rawRoutes).map(([k, v]) => [k, { no: url(v.no), en: url(v.en) }]),
) as Record<RouteKey, { no: string; en: string }>;

export const ui = {
  no: {
    siteName: 'Den japanske hagen',
    siteSuffix: 'på Nesodden',
    nav: { story: 'Vår historie', ikebana: 'Ikebana', blog: 'Ikebana blogg', visit: 'Planlegg besøket' },
    skip: 'Hopp til innhold',
    menu: 'Meny',
    close: 'Lukk',
    langLabel: 'Språk',
    next: 'Neste',
    prev: 'Forrige',
    footerPlace: 'Nesodden, Norge',
    privacy: 'Personvern',
  },
  en: {
    siteName: 'The Japanese Garden',
    siteSuffix: 'in Nesodden',
    nav: { story: 'Our Story', ikebana: 'Ikebana', blog: 'Ikebana blog', visit: 'Plan Your Visit' },
    skip: 'Skip to content',
    menu: 'Menu',
    close: 'Close',
    langLabel: 'Language',
    next: 'Next',
    prev: 'Previous',
    footerPlace: 'Nesodden, Norway',
    privacy: 'Privacy',
  },
} as const;

export const CONTACT_EMAIL = 'lisbeth@ikebana.no';

/**
 * Hvor bestillingsskjemaet sendes. På GitHub Pages: en Formspree-adresse
 * (https://formspree.io/f/xxxxxxx), satt som repository-variabelen PUBLIC_BOOKING_ENDPOINT.
 * Skjema-ID-en er ikke hemmelig. Tom = skjemaet viser e-postadressen i stedet.
 */
export const BOOKING_ENDPOINT: string = import.meta.env.PUBLIC_BOOKING_ENDPOINT || '';

/** Fakta fra brosjyren "Hagevandring". Endres her, så oppdateres alle sider. */
export const facts = {
  priceWalk: 350,
  priceFood: 160,
  maxGroup: 15,
  season: {
    no: 'fra midten av mai til og med september',
    en: 'from mid-May through September',
  },
};
