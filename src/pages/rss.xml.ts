import rss from '@astrojs/rss';
import { absolu, adresse, lien, phraseSet, reglages, tousLesArticles, tousLesSets } from '../lib/outils';
export async function GET() {
  const items = [
    ...(await tousLesSets()).map((s) => ({ title: `${s.data.titre}, le set (${s.data.ville})`, description: phraseSet(s), pubDate: s.data.date, link: lien(`sets/${s.id}/`) })),
    ...(await tousLesArticles()).map((a) => ({ title: a.data.titre, description: a.data.chapo, pubDate: a.data.date, link: lien(adresse(a)) })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  return rss({ title: 'Convex', description: reglages.description, site: absolu(''), items, customData: '<language>fr</language>' });
}
