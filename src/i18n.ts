export type Lang = 'no' | 'en';

export const routes = {
  home: { no: '/', en: '/en/' },
  garden: { no: '/hagen/', en: '/en/the-garden/' },
  story: { no: '/var-historie/', en: '/en/our-story/' },
  visit: { no: '/planlegg-besoket/', en: '/en/plan-your-visit/' },
  book: { no: '/bestill-besok/', en: '/en/book-a-visit/' },
  thanks: { no: '/bestill-besok/takk/', en: '/en/book-a-visit/thanks/' },
  blog: { no: '/blogg/', en: '/en/blog/' },
  privacy: { no: '/personvern/', en: '/en/privacy/' },
} as const;

export type RouteKey = keyof typeof routes;

export const ui = {
  no: {
    siteName: 'Den japanske hagen',
    siteSuffix: 'på Nesodden',
    nav: { garden: 'Hagen', story: 'Vår historie', visit: 'Planlegg besøket', blog: 'Ikebana blogg', book: 'Bestill besøk' },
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
    siteSuffix: 'at Nesodden',
    nav: { garden: 'The Garden', story: 'Our Story', visit: 'Plan Your Visit', blog: 'Ikebana blog', book: 'Book a Visit' },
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
