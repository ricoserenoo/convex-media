# Convex, le site média

En ligne : https://ricoserenoo.github.io/convex-media/

| Je veux… | Où |
|---|---|
| Écrire ou corriger un article, un set, une bio | https://app.pagescms.org (dépôt `convex-media`) |
| Ajouter un set | Rien à faire : un set publié sur YouTube au format « Nom \| Convex \| Ville » arrive tout seul (vendredi soir et chaque matin) |
| Rendre le site visible sur Google | Réglages du site > « Visible sur Google » |
| Revenir en arrière | Onglet Commits de GitHub : chaque changement est gardé |

## Comment c'est fait

- **Astro** génère des pages fixes : rien ne tourne en permanence, donc rien ne tombe.
- **Contenus** : un fichier texte par set, artiste, article et event, dans `src/content/`.
- **Publication** : GitHub Actions reconstruit le site à chaque changement (`.github/workflows/publier.yml`). Si une fiche est mal remplie, la publication s'arrête et l'ancienne version reste en ligne.
- **Candidatures et suivi** : Supabase, la même base que l'espace équipe. Si elle s'endort, le reste du site continue de marcher.
- **Vidéos** : YouTube, chargées au clic.

## Passer à un nom de domaine

Régler `SITE_URL` et `SITE_BASE=/` dans `astro.config.mjs`, puis ajouter le domaine dans Settings > Pages.

## Sur un ordinateur

`npm install`, puis `npm run dev` (aperçu) ou `npm run build` (site final dans `dist/`).
