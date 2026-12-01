import { useEffect, useState } from 'react';
import { supabase } from '@/shared/lib/supabase';

/**
 * Inicio de sesión del panel con Supabase Auth.
 * Es la MISMA cuenta administradora de la tienda de pijamas (tabla public.admins).
 */
export async function signIn(email: string, password: string): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!email.trim() || !password) return { ok: false, message: 'Escribe el correo y la contraseña.' };
  const sb = supabase();
  const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    if (/invalid login/i.test(error.message)) return { ok: false, message: 'El correo o la contraseña no coinciden.' };
    if (/fetch|network/i.test(error.message)) return { ok: false, message: 'No hay conexión. Revisa el internet e intenta otra vez.' };
    return { ok: false, message: 'No se pudo entrar. Intenta otra vez en un momento.' };
  }
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) {
    await sb.auth.signOut();
    return { ok: false, message: 'Esta cuenta no tiene permiso para administrar la tienda.' };
  }
  return { ok: true };
}

export async function signOut() {
  await supabase().auth.signOut();
}

export type SessionState = 'loading' | 'in' | 'out';

/** Estado de la sesión: 'in' solo si hay sesión y la cuenta es la administradora. */
export function useAdminSession(): SessionState {
  const [state, setState] = useState<SessionState>('loading');
  useEffect(() => {
    const sb = supabase();
    let alive = true;
    const check = async () => {
      const { data } = await sb.auth.getSession();
      if (!data.session) { if (alive) setState('out'); return; }
      const { data: isAdmin } = await sb.rpc('is_admin');
      if (alive) setState(isAdmin ? 'in' : 'out');
    };
    check();
    const { data: sub } = sb.auth.onAuthStateChange(() => { check(); });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);
  return state;
}
