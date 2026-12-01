/**
 * Inicio de sesión del panel.
 * Por ahora deja entrar sin validar (modo demostración).
 * Con Supabase: supabase.auth.signInWithPassword({ email, password }).
 */
export async function signIn(_email: string, _password: string): Promise<{ ok: true } | { ok: false; message: string }> {
  return { ok: true };
}
