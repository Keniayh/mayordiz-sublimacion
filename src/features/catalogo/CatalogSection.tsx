import { getCategory } from './categories';
import { useCatalog, type CatFilter } from './useCatalog';
import type { Product } from './types';
import './catalog.css';

type Props = { onOpen: (p: Product) => void };

export function CatalogSection({ onOpen }: Props) {
  const c = useCatalog();
  // Solo se muestran las categorías que tienen productos
  const chips: { id: CatFilter; label: string }[] = [{ id: 'todos', label: 'Todos' }, ...c.categories.filter((ct) => c.countBy(ct.id) > 0)];

  return (
    <section id="catalogo" className="catalog">
      <div className="wrap catalog__inner">
        <div className="catalog__head">
          <h2 className="h-section">Catálogo</h2>
          <p className="catalog__lead">¿Buscas otro producto? Escríbenos y te decimos si se puede.</p>
        </div>

        <div role="group" aria-label="Filtrar por categoría" className="catalog__chips">
          {chips.map((ch) => (
            <button key={ch.id} type="button" className="chip chip--dark" aria-pressed={c.cat === ch.id} onClick={() => c.pickCat(ch.id)}>
              {ch.label} <span className="catalog__count">{c.countBy(ch.id)}</span>
            </button>
          ))}
        </div>

        <div className="catalog__meta">
          <p aria-live="polite">
            {c.loading ? 'Cargando productos…' : c.total ? `Mostrando ${c.start + 1}–${c.start + c.items.length} de ${c.total}` : 'No hay productos en esta categoría'}
          </p>
          {c.demo && <p className="catalog__demo">[PRODUCTOS DE EJEMPLO · LOS REALES SE CARGAN DESDE EL PANEL]</p>}
        </div>

        <div className="pgrid">
          {c.items.map((p, i) => <ProductCard key={p.id} product={p} index={c.start + i} onOpen={onOpen} />)}
        </div>

        {c.totalPages > 1 && (
          <nav aria-label="Páginas del catálogo" className="pager">
            <button type="button" className="btn btn--outline" disabled={c.page === 1} onClick={() => c.goPage(c.page - 1)}>← Anterior</button>
            {Array.from({ length: c.totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" className="pager__n" aria-current={n === c.page ? 'page' : undefined} aria-label={`Página ${n}`} onClick={() => c.goPage(n)}>{n}</button>
            ))}
            <button type="button" className="btn btn--outline" disabled={c.page === c.totalPages} onClick={() => c.goPage(c.page + 1)}>Siguiente →</button>
          </nav>
        )}
      </div>
    </section>
  );
}

function ProductCard({ product: p, index, onOpen }: { product: Product; index: number; onOpen: (p: Product) => void }) {
  const cat = getCategory(p.category);
  const code = `${cat.code} · ${String(index + 1).padStart(2, '0')}`;
  return (
    <article className="pcard">
      <button type="button" className="pcard__photo" aria-label={`Ver detalles de ${p.name}`} onClick={() => onOpen(p)}>
        {p.photos[0] ? <img src={p.photos[0]} alt="" loading="lazy" /> : <span className="pcard__ph">{cat.label.toUpperCase()}</span>}
        <span className="pcard__code" style={{ background: cat.color }}>{code}</span>
        {p.soldOut && <span className="pcard__sold">Agotado</span>}
      </button>
      <div className="pcard__body">
        <span className="pcard__cat" style={{ color: cat.color }}>{cat.label.toUpperCase()}</span>
        <h3>{p.name}</h3>
        <span className="pcard__price">{p.price ? `$${p.price.toLocaleString('es-CO')}` : 'Consultar precio'}</span>
        <button type="button" className="btn btn--outline" onClick={() => onOpen(p)}>Ver detalles</button>
      </div>
    </article>
  );
}
