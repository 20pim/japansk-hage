import type { Post } from './blog';
import type { Lang } from '../i18n';

/**
 * Kategorier for bloggen. Blogger-innleggene har ingen etiketter, så de settes
 * ut fra ord i tittelen og teksten. Et innlegg kan ha flere kategorier.
 */
export const categories = [
  { id: 'hagen', no: 'Hagen', en: 'The garden',
    title: /hage|tehus|te-hagen|mose|dam\b|koi|iris|porten|drivhus|skogbading|hagevandring|kranselag|bambus|hosta|ajisai|blåregn/i,
    text: /tehuset|tehagen|den japanske hagen|vår hage|hagen vår|i hagen|dammen|mosedal|mose-dal|kranselag|ventehus/i, textMin: 2 },
  { id: 'elever', no: 'Kurs og elever', en: 'Classes & students',
    title: /elev|kurs|undervis|workshop|verksted|nybegynner|eksamen/i,
    text: /ukens elev|elevarbeid|kurset|undervisning|elevene/i, textMin: 2 },
  { id: 'utstillinger', no: 'Utstillinger og demonstrasjoner', en: 'Exhibitions & demos',
    title: /utstilling|demonstrasjon|demo\b|foredrag|museum|museet|messe|kulturdag|hanami ?dag|utmerkelse|nobel|ambassade|ekebergparken|120 år/i,
    text: /utstilling|demonstrasjon|ambassade|museum|foredrag/i, textMin: 3 },
  { id: 'kultur', no: 'Japansk kultur', en: 'Japanese culture',
    title: /zen|chad|te\b|tea|keiser|haiku|poesi|kimono|origami|tran|washi|kakemono|scroll|wabi|samurai|sakura|hanami|matsuri|yukimi|tsukimi|tesukimi|oshogatsu|hinamatsuri|nagashi|mizuhiki|kalligrafi|ukiyo|fuji|ryokan|lotus|koyo|kiku|sekku|kurisumasu|japan-mani|break/i,
    text: /zen|teseremoni|chado|haiku|keiser|sakura|hanami|samurai/i, textMin: 3 },
  { id: 'arstider', no: 'Høytider og årstider', en: 'Seasons & holidays',
    title: /jul|christmas|påske|nyttår|new year|halloween|17 mai|vår\b|våren|høst|vinter|snø|kulde|furu|pine|sommer|fuyu|stille uke/i,
    text: /god jul|god påske|godt nytt år/i, textMin: 1 },
  { id: 'reiser', no: 'Reiser', en: 'Travel',
    title: /japan ?tur|japantur|tokyo|kyoto|nara|todai|danmark|hamburg|nord-europa|island of gods|arashiyama|nijo|philosophers|paradis|omuro|hana no miyako|sogetsu!|eventyrlig besøk|atlanterhav/i,
    text: /kyoto|tokyo|vi besøkte|på reise|i danmark|hamburg/i, textMin: 3 },
  { id: 'ikebana', no: 'Ikebana', en: 'Ikebana',
    title: /ikebana|morimono|ukibana|arrangement|blomst|tulipan|sogetsu|mester|vase|flower|materiale|minimalisme|forenkling/i,
    text: /ikebana/i, textMin: 3 },
] as const;
export type CategoryId = (typeof categories)[number]['id'];

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ');

export function postCategories(p: Post): CategoryId[] {
  const text = plain(p.html);
  const out: CategoryId[] = [];
  for (const c of categories) {
    const hits = (text.match(new RegExp(c.text.source, 'gi')) || []).length;
    if (c.title.test(p.title) || hits >= c.textMin) out.push(c.id);
  }
  return out.length ? out : ['ikebana'];
}

export const categoryLabel = (id: CategoryId, lang: Lang) => categories.find((c) => c.id === id)![lang];
