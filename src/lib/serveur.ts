// Connexion à la base des candidatures (Supabase). L'adresse et la clé publique viennent
// du même fichier config.js que l'espace équipe : une seule source à changer.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function connecter(): SupabaseClient | null {
  const c = (window as unknown as { CVX_CONFIG?: { url?: string; key?: string } }).CVX_CONFIG;
  return c?.url && c?.key ? createClient(c.url, c.key, { auth: { persistSession: false } }) : null;
}
export const HORS_LIGNE = "Le formulaire n'arrive pas à joindre le serveur. Réessaie dans quelques minutes, ton texte reste dans la page.";
