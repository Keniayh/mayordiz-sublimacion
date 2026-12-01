import { useState } from 'react';
import { Brand } from '@/shared/ui/Brand';
import { BurgerIcon, CloseIcon } from '@/shared/ui/icons';

const LINKS = [['#catalogo', 'Catálogo'], ['#probador', 'Pruébalo'], ['#pedido', 'Pedido']];

export function Header({ onOrder }: { onOrder: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <div className="wrap header__row">
        <a href="#inicio" className="header__brand" aria-label="Mayordiz Sublimación, ir al inicio"><Brand /></a>
        <nav aria-label="Principal" className="desknav">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          <button type="button" className="btn btn--secondary" onClick={onOrder}>Hacer pedido</button>
        </nav>
        <button type="button" className="burger" aria-expanded={open} aria-controls="menu-celular" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setOpen(!open)}>
          {open ? <CloseIcon size={24} /> : <BurgerIcon />}
        </button>
      </div>
      {open && (
        <nav id="menu-celular" aria-label="Menú" className="mobnav anim-pop">
          {LINKS.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
          <button type="button" className="btn btn--lg btn--secondary" onClick={() => { setOpen(false); onOrder(); }}>Hacer pedido</button>
        </nav>
      )}
    </header>
  );
}
