import { useState } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { CloseIcon } from '@/shared/ui/icons';
import { getCategory, type Product } from '@/features/catalogo';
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

const FACES_BY_MODEL: Record<string, string | undefined> = {
  camiseta: 'Frente y espalda', pocillo: 'Alrededor del pocillo (lado A y lado B)', rompecabezas: 'Una cara',
  aluminio: 'Una cara', led: '3 fotos: arriba y los dos lados', pared: 'El frente del reloj', ninguno: undefined
};

export function ProductDetail({ product: p, onClose, onOrder, onTry }: Props) {
  const [idx, setIdx] = useState(0);
  const cat = getCategory(p.category);
  const total = p.photos.length;
  const photo = p.photos[idx];
  const price = (n?: number | null) => (n ? `$${n.toLocaleString('es-CO')}` : null);

  // Solo se muestran los datos que la tienda llenó en el panel
  const specs = ([
    ['MEDIDAS', p.size],
    ['MATERIAL', p.material],
    ['SE SUBLIMA EN', FACES[p.category]?.(p) ?? FACES_BY_MODEL[p.model]],
    ['TIEMPO DE ENTREGA', p.leadTime],
    ['DISPONIBILIDAD', p.soldOut ? 'Agotado por ahora' : 'Disponible']
  ] as [string, string | null | undefined][]).filter(([, v]) => v && v.trim());

  return (
    <Modal onClose={onClose} labelledBy="ficha-titulo" closeLabel="Cerrar la ficha">
      <div className="ficha">
        <div className="ficha__gallery">
          <div className="ficha__main">
            {photo ? <img src={photo} alt={`${p.name}, foto ${idx + 1}`} /> : <span className="ficha__ph">{cat.label.toUpperCase()}</span>}
            {total > 1 && (
              <>
                <button type="button" className="ficha__nav ficha__nav--prev" aria-label="Foto anterior" onClick={() => setIdx((idx + total - 1) % total)}>‹</button>
                <button type="button" className="ficha__nav ficha__nav--next" aria-label="Foto siguiente" onClick={() => setIdx((idx + 1) % total)}>›</button>
                <span className="ficha__counter">{idx + 1}/{total}</span>
              </>
            )}
            <button type="button" className="close-btn ficha__close-m" aria-label="Cerrar" onClick={onClose}><CloseIcon /></button>
          </div>
          {total > 1 && (
            <div className="ficha__thumbs">
              {p.photos.map((src, n) => (
                <button key={n} type="button" aria-label={`Ver foto ${n + 1}`} aria-current={n === idx} onClick={() => setIdx(n)}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="ficha__info">
          <div className="ficha__top">
            <div>
              <span className="mono-label" style={{ color: cat.color }}>{cat.label.toUpperCase()}</span>
              <h2 id="ficha-titulo" className="ficha__title">{p.name}</h2>
            </div>
            <button type="button" className="close-btn ficha__close-d" aria-label="Cerrar" onClick={onClose}><CloseIcon /></button>
          </div>

          {p.description && <p className="ficha__desc">{p.description}</p>}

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
