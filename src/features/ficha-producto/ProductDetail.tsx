import { useState } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { CloseIcon } from '@/shared/ui/icons';
import { categoryById, type Product } from '@/features/catalogo';
import './ficha.css';

type Props = {
  product: Product;
  onClose: () => void;
  onOrder: (p: Product) => void;
  onTry: (p: Product) => void;
};

const FACES: Record<string, (p: Product) => string> = {
  camisetas: () => 'Frente y espalda',
  pocillos: () => 'Alrededor del pocillo (lado A y lado B)',
  rompecabezas: () => 'Una cara',
  aluminio: () => 'Una cara',
  relojes: (p) => (p.model === 'led' ? '3 fotos: arriba y los dos lados' : 'El frente del reloj')
};

export function ProductDetail({ product: p, onClose, onOrder, onTry }: Props) {
  const [idx, setIdx] = useState(0);
  const cat = categoryById[p.category];
  const total = Math.max(1, p.photos.length || 4);
  const photo = p.photos[idx];
  const price = (n?: number | null) => (n ? `$${n.toLocaleString('es-CO')}` : null);

  const specs = [
    ['MEDIDAS', p.size || '[MEDIDAS]'],
    ['MATERIAL', p.material || '[MATERIAL]'],
    ['SE SUBLIMA EN', FACES[p.category]?.(p) ?? 'Una cara'],
    ['TIEMPO DE ENTREGA', p.leadTime || '[DÍAS HÁBILES]'],
    ['DISPONIBILIDAD', p.soldOut ? 'Agotado por ahora' : 'Disponible']
  ];

  return (
    <Modal onClose={onClose} labelledBy="ficha-titulo" closeLabel="Cerrar la ficha">
      <div className="ficha">
        <div className="ficha__gallery">
          <div className="ficha__main">
            {photo ? <img src={photo} alt={`${p.name}, foto ${idx + 1}`} /> : <span className="ficha__ph">[FOTO {idx + 1} DEL PRODUCTO]</span>}
            <button type="button" className="ficha__nav ficha__nav--prev" aria-label="Foto anterior" onClick={() => setIdx((idx + total - 1) % total)}>‹</button>
            <button type="button" className="ficha__nav ficha__nav--next" aria-label="Foto siguiente" onClick={() => setIdx((idx + 1) % total)}>›</button>
            <span className="ficha__counter">{idx + 1}/{total}</span>
          </div>
          <div className="ficha__thumbs">
            {Array.from({ length: total }, (_, n) => (
              <button key={n} type="button" aria-label={`Ver foto ${n + 1}`} aria-current={n === idx} onClick={() => setIdx(n)}>
                {p.photos[n] ? <img src={p.photos[n]} alt="" /> : n + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="ficha__info">
          <div className="ficha__top">
            <div>
              <span className="mono-label" style={{ color: cat.color }}>{cat.label.toUpperCase()}</span>
              <h2 id="ficha-titulo" className="ficha__title">{p.name}</h2>
            </div>
            <button type="button" className="close-btn" aria-label="Cerrar" onClick={onClose}><CloseIcon /></button>
          </div>

          <p className="ficha__desc">{p.description || '[DESCRIPCIÓN DEL PRODUCTO, QUE LA CLIENTA ESCRIBE EN EL PANEL]'}</p>

          <dl className="ficha__specs">
            {specs.map(([k, v]) => (
              <div key={k} className="ficha__spec"><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>

          <div className="ficha__price">
            <span className="mono-label">PRECIO</span>
            <strong>{price(p.price) ?? 'Consultar precio'}</strong>
            {price(p.wholesalePrice) && <span>Por mayor: {price(p.wholesalePrice)}{p.wholesaleFrom ? ` desde ${p.wholesaleFrom}` : ''}</span>}
          </div>

          <div className="ficha__actions">
            {p.model !== 'ninguno' && <button type="button" className="btn btn--lg btn--primary" onClick={() => onTry(p)}>Probar con mi diseño</button>}
            <button type="button" className="btn btn--lg btn--secondary" onClick={() => onOrder(p)}>Pedir este producto</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
