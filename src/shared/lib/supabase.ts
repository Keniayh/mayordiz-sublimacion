import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Cliente de Supabase: el mismo proyecto de la tienda de pijamas.
 * Solo va la clave PUBLISHABLE (pública por diseño; la seguridad la dan las reglas RLS).
 * La clave secret nunca va en el sitio.
 * Se pueden cambiar con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY (.env).
 */
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://kanrvbdibwfwsqzbcsui.supabase.co';
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_cIYipXbFJVoO1E8vPTSWDg_1NpvlmVk';

export const SUB_PHOTOS_BUCKET = 'sub-photos';
export const PIJ_PHOTOS_BUCKET = 'product-photos';

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!client) {
    client = createClient(URL, KEY, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'mayordiz-sub-auth' }
    });
  }
  return client;
}

export function publicPhotoUrl(bucket: string, path: string) {
  return supabase().storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** Corta una promesa que tarda demasiado (si Supabase no responde, la tienda usa los de ejemplo). */
export function withTimeout<T>(p: PromiseLike<T>, ms = 6000): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Supabase tardó demasiado en responder')), ms);
    Promise.resolve(p).then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}
