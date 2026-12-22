import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sur GitHub, l'aperçu suit l'adresse du dépôt. Partout ailleurs, le site est construit pour convex.ma.
const [compte, depot] = (process.env.GITHUB_REPOSITORY || '').split('/');
const SITE = process.env.SITE_URL || (compte ? `https://${compte}.github.io` : 'https://convex.ma');
const BASE = process.env.SITE_BASE || (depot && depot !== `${compte}.github.io` ? `/${depot}` : '/');

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [sitemap({ filter: (page) => !/\/(recherche|suivi)\//.test(page) })],
});
