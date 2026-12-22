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

## La police de la marque

La marque utilise Polymath (OH no Type Company). La version « Demo » est réservée aux tests : elle ne va jamais en ligne. Dépose les fichiers web achetés dans `public/polices/`, le site bascule tout seul :

- `titres.woff2` : Polymath Display Black
- `textes.woff2` : Polymath Regular (facultatif)

## Héberger sur HeberJahiz (cPanel) avec un nom de domaine

1. Dans cPanel : créer un compte FTP pour le dossier du site, et activer le SSL gratuit.
2. Dans GitHub > Settings > Secrets and variables > Actions :
   - Secrets : `FTP_HOTE`, `FTP_UTILISATEUR`, `FTP_MOT_DE_PASSE`
   - Variables : `SITE_URL` (https://…), `FTP_DOSSIER` (`public_html`, ou `/` si le compte FTP s'ouvre déjà dans ce dossier), `HEBERJAHIZ` = `oui`
3. Onglet Actions > Publier le site > Run workflow.

Chaque changement part ensuite tout seul sur l'hébergement. L'adresse github.io reste un aperçu, jamais visible sur Google.

Pour reprendre le site hors de GitHub : voir REPRENDRE-LE-SITE.md.

## Sur un ordinateur

`npm install`, puis `npm run dev` (aperçu) ou `npm run build` (site final dans `dist/`).
