import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const md = (dossier: string) => glob({ pattern: '**/*.md', base: `./src/content/${dossier}` });
const couleur = z.enum(['vert', 'brun', 'olive', 'taupe']).default('vert');
// Le back-office enregistre parfois « rien » sous forme de champ vide : on le traite comme absent.
const vide = (v: unknown) => (v === '' || v === null ? undefined : v);
const nombre = (defaut: number) => z.preprocess(vide, z.coerce.number().default(defaut));
const ouiNon = z.preprocess(vide, z.boolean().default(false));
// Accepte « kassabi », « kassabi.md » ou un chemin complet.
const fiche = (v: unknown) => (typeof v === 'string' && v ? v.split('/').pop()!.replace(/\.md$/, '') : undefined);

const sets = defineCollection({
  loader: md('sets'),
  schema: z.object({
    titre: z.string(),
    artiste: z.preprocess(fiche, reference('artistes')),
    ville: z.string(),
    date: z.coerce.date(),
    duree: z.preprocess(vide, z.string().optional()),
    saison: nombre(1),
    youtube: z.string().length(11),
    // Position du visage sur la vignette, de 0 (gauche) à 100 (droite) : sert aux portraits ronds.
    cadrage: nombre(50),
    soundcloud: z.preprocess(vide, z.url().optional()),
    styles: z.array(z.string()).nullish().transform((v) => v ?? []),
    accroche: z.string().nullish().transform((v) => v ?? ''),
    tracklist: z.array(z.string()).nullish().transform((v) => v ?? []),
  }),
});

const artistes = defineCollection({
  loader: md('artistes'),
  schema: z.object({
    nom: z.string(),
    ville: z.string(),
    langueBio: z.enum(['fr', 'en', 'ar']).default('fr'),
    instagram: z.preprocess(vide, z.url().optional()),
    soundcloud: z.preprocess(vide, z.url().optional()),
  }),
});

const article = z.object({
  titre: z.string(),
  chapo: z.string(),
  date: z.coerce.date(),
  auteur: z.preprocess(vide, z.string().default("L'équipe Convex")),
  // L'image de l'article : soit un fichier de /public/images, soit la photo d'un set.
  image: z.preprocess(vide, z.string().optional()),
  set: z.preprocess(fiche, reference('sets').optional()),
  aLaUne: ouiNon,
  guideVideo: ouiNon,
  brouillon: ouiNon,
  etiquettes: z.array(z.string()).nullish().transform((v) => v ?? []),
});

const actus = defineCollection({ loader: md('actus'), schema: article });
const features = defineCollection({ loader: md('features'), schema: article });

const events = defineCollection({
  loader: md('events'),
  schema: z.object({
    titre: z.string(),
    accroche: z.string(),
    statut: z.enum(['bientot', 'ouvert', 'passe']).default('bientot'),
    couleur,
    date: z.preprocess(vide, z.coerce.date().optional()),
    lieu: z.preprocess(vide, z.string().optional()),
    billetterie: z.preprocess(vide, z.url().optional()),
    format: z.array(z.object({ etape: z.string(), chiffre: z.string(), texte: z.string() })).nullish().transform((v) => v ?? []),
    prix: z.array(z.object({ rang: z.string(), montant: z.string() })).nullish().transform((v) => v ?? []),
  }),
});

const rubriques = defineCollection({
  loader: md('rubriques'),
  schema: z.object({
    titre: z.string(),
    accroche: z.string(),
    couleur,
    ordre: nombre(9),
    ouverte: ouiNon,
  }),
});

export const collections = { sets, artistes, actus, features, events, rubriques };
