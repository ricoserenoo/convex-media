import { absolu } from '../lib/outils';
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absolu('sitemap-index.xml')}\n`);
