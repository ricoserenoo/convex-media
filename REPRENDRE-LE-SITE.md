# Reprendre et héberger le site Convex

## Le plus simple : juste l'héberger

Utilise le fichier « SITE CONVEX.MA - A INSTALLER.zip » : c'est le site déjà construit. On l'extrait dans le dossier de convex.ma, et c'est en ligne. Le code ci-joint n'est utile que pour modifier le site.

## Modifier le site depuis ce code

Il faut Node.js 24 (nodejs.org). Dans ce dossier :

    npm install
    npm run dev          # aperçu sur ton ordinateur
    npm run hebergeur    # construit le site pour convex.ma, dans dist/

Envoie ensuite le contenu de `dist/`, fichiers cachés compris (`.htaccess`), dans le dossier de convex.ma. Active d'abord le certificat SSL : le site renvoie toujours vers https.

Autre domaine : `SITE_URL=https://exemple.ma npm run hebergeur`.

## Où se trouve quoi

| Dossier | Contenu |
|---|---|
| `src/content/` | Les textes : un fichier par set, artiste, article, event |
| `src/data/reglages.json` | Réseaux, e-mail de contact, visibilité sur Google (`referencement`) |
| `src/pages/`, `src/components/` | Les pages et leurs éléments |
| `src/styles/site.css` | Couleurs, tailles, police |
| `scripts/sync-youtube.mjs` | Ajoute les nouveaux sets publiés sur YouTube : `npm run sync` |

## À savoir

- **Aucun mot de passe dans ce code.** Il n'en faut pas pour construire le site.
- **Candidatures et suivi de dossier** : ils passent par la base de l'espace équipe actuel. Son adresse est lue dans `https://equipeconvex.github.io/config.js` : ce fichier doit rester en ligne.
- **Vidéos et photos des sets** : elles viennent de la chaîne YouTube Convex.
- **Police** : les titres sont en Inter. Pour Polymath, voir README.md (licence web à acheter).
- **Une seule version à la fois** : si deux personnes modifient chacune leur copie, les changements de l'une effacent ceux de l'autre. La copie de référence est sur GitHub : https://github.com/ricoserenoo/convex-media
