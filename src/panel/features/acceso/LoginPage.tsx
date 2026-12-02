import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brand } from '@/shared/ui/Brand';
import { STORE_URL } from '../../shared/storeLink';
import { signIn } from './auth';
import './acceso.css';

export function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await signIn(email, password);
    setBusy(false);
    if (res.ok) nav('/productos');
    else setError(res.message);
  };

  return (
    <div className="login">
      <form className="login__card" onSubmit={submit}>
        <div className="login__brand"><Brand size="lg" colored stacked /></div>
        <div className="login__head">
          <h1>Entrar al panel</h1>
          <p>Aquí se administran los productos de las dos tiendas.</p>
        </div>
        <label className="p-field">Correo
          <input type="email" autoComplete="username" placeholder="tu correo de la tienda" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="p-field">Contraseña
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p role="alert" className="login__error">{error}</p>}
        <button type="submit" className="p-btn p-btn--primary" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <p className="login__help">¿Olvidaste la contraseña? Escríbele a Nuvika y te ayudamos a cambiarla.</p>
        <a href={STORE_URL} className="login__back">← Volver a la tienda</a>
      </form>
    </div>
  );
}
