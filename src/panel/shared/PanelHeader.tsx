import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from '../features/acceso/auth';
import { LogoMark } from '@/shared/ui/LogoMark';
import { BurgerIcon, CloseIcon } from '@/shared/ui/icons';
import { STORE_URL } from './storeLink';

type Props = { left?: ReactNode; narrow?: boolean };

export function PanelHeader({ left, narrow }: Props) {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const exit = async () => { await signOut(); nav('/'); };
  return (
    <header className="ph">
      <div className={`ph__row${narrow ? ' ph__row--narrow' : ''}`}>
        {left ?? (
          <div className="ph__brand"><LogoMark size={34} className="ph__mark" /><span className="ph__logo">MAYORDIZ</span><span className="ph__tag">Panel de la tienda</span></div>
        )}
        <div className="ph__nav">
          <a href={STORE_URL} target="_blank" rel="noopener" className="ph__btn">Ver mi tienda</a>
          <button type="button" className="ph__btn" onClick={exit}>Salir</button>
        </div>
        <button type="button" className="ph__burger" aria-expanded={open} aria-controls="menu-panel" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setOpen(!open)}>
          {open ? <CloseIcon size={24} color="#fff" /> : <BurgerIcon color="#fff" />}
        </button>
      </div>
      {open && (
        <nav id="menu-panel" aria-label="Menú del panel" className="ph__mob">
          <Link to="/productos/nuevo" onClick={() => setOpen(false)}>Agregar un producto nuevo</Link>
          <a href={STORE_URL} target="_blank" rel="noopener">Ver mi tienda</a>
          <button type="button" className="ph__mobexit" onClick={exit}>Salir</button>
        </nav>
      )}
    </header>
  );
}
