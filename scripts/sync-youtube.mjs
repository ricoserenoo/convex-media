// Ajoute automatiquement au site les nouveaux sets publiés sur la chaîne YouTube de Convex.
// Titre attendu sur YouTube : « Nom | Convex | Ville ». Tout le reste (shorts, teasers) est ignoré.
// Les fiches existantes ne sont jamais réécrites ; seule une bio vide est complétée.
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const CHAINE = 'IqQB0Pb01W9iCKYcOsXe-w';
const FLUX = process.env.FLUX || `https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${CHAINE}`; // UULF = vidéos longues, sans les shorts
const SETS = 'src/content/sets', ARTISTES = 'src/content/artistes';

const cle = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const texte = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const lire = (bloc, balise) => texte((bloc.match(new RegExp(`<${balise}[^>]*>([\\s\\S]*?)</${balise}>`)) ?? [])[1] ?? '').trim();
const villes = { dubai: 'Dubaï', california: 'Californie', tetouan: 'Tétouan', meknes: 'Meknès', fes: 'Fès', tangier: 'Tanger' };
const joli = (s) => (s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s);
const nettoyer = (d) => d.split(/\btrack\s?list\b/i)[0].replace(/https?:\/\/\S+/g, '').replace(/[<>{}]/g, '').trim();

async function charger() {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(FLUX, { signal: AbortSignal.timeout(15000) });
      if (r.ok) return await r.text();
      console.log(`YouTube répond ${r.status}, essai ${i + 1}/3`);
    } catch (e) { console.log(`YouTube injoignable (${e.message}), essai ${i + 1}/3`); }
    await new Promise((ok) => setTimeout(ok, 3000 * (i + 1)));
  }
  return null;
}

const xml = process.env.FLUX_FICHIER ? await readFile(process.env.FLUX_FICHIER, 'utf8') : await charger();
if (!xml) { console.log('Flux indisponible : le site est construit avec les fiches déjà enregistrées.'); process.exit(0); }

await mkdir(SETS, { recursive: true }); await mkdir(ARTISTES, { recursive: true });
const connus = new Map();
for (const f of await readdir(SETS)) {
  const t = await readFile(`${SETS}/${f}`, 'utf8');
  const id = t.match(/^youtube:\s*["']?([\w-]{11})/m)?.[1];
  if (id) connus.set(id, t.match(/^artiste:\s*["']?([\w-]+)/m)?.[1]);
}

let ajouts = 0;
for (const bloc of xml.split('<entry>').slice(1)) {
  const id = lire(bloc, 'yt:videoId');
  const m = lire(bloc, 'title').match(/^(?:episode\s*\d+\s*[:-]?\s*)?(.+?)\s*\|\s*convexe?\s*\|\s*(.+?)\s*$/i);
  if (!/^[\w-]{11}$/.test(id) || !m) continue;
  const bio = nettoyer(lire(bloc, 'media:description'));

  if (connus.has(id)) {
    const fiche = `${ARTISTES}/${connus.get(id)}.md`;
    if (bio && existsSync(fiche)) {
      const t = await readFile(fiche, 'utf8');
      const [, entete, corps] = t.match(/^(---[\s\S]*?\n---)([\s\S]*)$/) ?? [];
      if (entete && !corps.trim()) { await writeFile(fiche, `${entete.replace(/langueBio: .*/, 'langueBio: en')}\n\n${bio}\n`); ajouts++; console.log(`Bio complétée : ${fiche}`); }
    }
    continue;
  }
  const nom = m[1].replace(/_/g, ' ').trim(), base = cle(nom);
  if (!base) continue;
  const ville = villes[cle(m[2])] ?? joli(m[2]);
  const date = lire(bloc, 'published').slice(0, 10);
  const slug = existsSync(`${SETS}/${base}.md`) ? `${base}-${date.slice(0, 4)}` : base;
  if (existsSync(`${SETS}/${slug}.md`)) { console.log(`Ignoré, la fiche ${slug} existe déjà : ${id}`); continue; }
  const q = JSON.stringify;
  await writeFile(`${SETS}/${slug}.md`, `---\ntitre: ${q(nom)}\nartiste: ${base}\nville: ${q(ville)}\ndate: ${date}\nsaison: ${Number(date.slice(0, 4)) >= 2027 ? 2 : 1}\nyoutube: ${q(id)}\ncadrage: 50\nstyles: []\naccroche: ""\n---\n`);
  if (!existsSync(`${ARTISTES}/${base}.md`)) await writeFile(`${ARTISTES}/${base}.md`, `---\nnom: ${q(nom)}\nville: ${q(ville)}\nlangueBio: en\n---\n${bio ? `\n${bio}\n` : ''}`);
  ajouts++; console.log(`Nouveau set : ${nom} (${ville})`);
}
console.log(ajouts ? `${ajouts} fiche(s) mise(s) à jour.` : 'Rien de nouveau.');
