import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import reglages from '../data/reglages.json';

export { reglages };
export type SetConvex = CollectionEntry<'sets'>;
export type Article = CollectionEntry<'actus'> | CollectionEntry<'features'>;

/** Lien interne : ajoute la base du site (/media aujourd'hui, / avec un nom de domaine). */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const lien = (chemin = '') => `${base}/${chemin}`.replace(/([^:])\/{2,}/g, '$1/');
export const absolu = (chemin: string) => (/^https?:/.test(chemin) ? chemin : new URL(lien(chemin), import.meta.env.SITE).href);

export const cle = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o });
export const dateLongue = (d: Date) => f({ day: 'numeric', month: 'long', year: 'numeric' }).format(d).replace(/^1 /, '1er ');
export const jourMois = (d: Date) => f({ day: '2-digit', month: '2-digit' }).format(d);
export const jour = (d: Date) => f({ day: '2-digit' }).format(d);
export const mois = (d: Date) => f({ month: 'short' }).format(d).replace('.', '');
export const iso = (d: Date) => d.toISOString().slice(0, 10);
/** "1:00:45" → "PT1H0M45S" (format attendu par Google pour les vidéos). */
export const dureeIso = (s?: string) => {
  if (!s) return undefined;
  const p = s.split(':').map(Number);
  const [h, m, x] = p.length === 3 ? p : [0, ...p];
  return `PT${h ? `${h}H` : ''}${m}M${x}S`;
};
export const minutes = (s?: string) => {
  if (!s) return 0;
  const p = s.split(':').map(Number);
  return p.length === 3 ? p[0] * 60 + p[1] : p[0];
};

export const vignette = (id: string, t: 'mq' | 'max' = 'max') => `https://i.ytimg.com/vi/${id}/${t === 'mq' ? 'mqdefault' : 'maxresdefault'}.jpg`;

const parDate = (a: { data: { date: Date } }, b: { data: { date: Date } }) => b.data.date.getTime() - a.data.date.getTime();
export const tousLesSets = async () => (await getCollection('sets')).sort(parDate);

export const adresse = (a: Article) => `${a.collection}/${a.id}/`;
export const nomRubrique = (a: Article) => (a.collection === 'actus' ? 'Actu' : 'Feature');
export const tousLesArticles = async (): Promise<Article[]> => {
  const l = [...(await getCollection('features')), ...(await getCollection('actus'))] as Article[];
  return l.filter((a) => !a.data.brouillon).sort((a, b) => parDate(a, b) || Number(b.data.aLaUne) - Number(a.data.aLaUne));
};
export const imageArticle = async (a: Article) => {
  if (a.data.image) return lien(a.data.image);
  const s = a.data.set ? await getEntry(a.data.set) : undefined;
  return s ? vignette(s.data.youtube) : undefined;
};
export const phraseSet = (s: SetConvex) => s.data.accroche || `Un set de ${s.data.titre}, ${s.data.ville}, filmé au booth Convex.`;
