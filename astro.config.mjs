import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// L'adresse suit le dépôt GitHub (compte et nom), donc le site peut changer de compte sans rien modifier.
// Le jour où Convex a son nom de domaine : SITE_URL='https://…' et SITE_BASE='/'.
const [compte, depot] = (process.env.GITHUB_REPOSITORY || 'ricoserenoo/convex-media').split('/');
const SITE = process.env.SITE_URL || `https://${compte}.github.io`;
const BASE = process.env.SITE_BASE || (depot === `${compte}.github.io` ? '/' : `/${depot}`);

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [sitemap({ filter: (page) => !/\/(recherche|suivi)\//.test(page) })],
});
