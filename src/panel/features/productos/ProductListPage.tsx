import { useCallback, useEffect, useState } from 'react';
import { SITE } from '@/shared/config/site';
import { Link } from 'react-router-dom';
import { PlusIcon } from '@/shared/ui/icons';
import { PanelHeader } from '../../shared/PanelHeader';
import { listProducts, restore, setStatus, type PanelProduct, type Status, type Store } from './api';
import './productos.css';

const BADGE: Record<Status, { text: string; bg: string; fg: string }> = {
  tienda: { text: 'Se ve en la tienda', bg: '#E3F6EC', fg: '#0B6B3F' },
  agotado: { text: 'Agotado', bg: '#FFF1CC', fg: '#7A5000' },
  archivado: { text: 'Archivado (no se ve)', bg: '#ECECF1', fg: '#4A4A5C' }
};
const FILTERS: [Status | 'todos', string][] = [['todos', 'Todos'], ['tienda', 'En la tienda'], ['agotado', 'Agotados'], ['archivado', 'Archivados']];

export function ProductListPage() {
  const [store, setStore] = useState<Store>('sub');
  const [items, setItems] = useState<PanelProduct[]>([]);
  const [filter, setFilter] = useState<Status | 'todos'>('todos');
  const [q, setQ] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; undo: PanelProduct[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try { setItems(await listProducts(store)); setError(''); }
    catch (e) { setItems([]); setError((e as Error).message); }
    finally { setLoading(false); }
  }, [store]);
  useEffect(() => { reload(); }, [reload]);

  const change = async (it: PanelProduct, status: Status, text: string) => {
    const before = items.filter((x) => x.id === it.id);
    setBusy(it.id);
    try {
      await setStatus(it.store, it.id, status);
      setConfirm(null);
      setToast({ text, undo: before });
      await reload();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(null); }
  };
  const undo = async () => {
    if (!toast) return;
    try { await restore(toast.undo); setToast(null); await reload(); } catch (e) { setError((e as Error).message); }
  };

  const count = (k: Status | 'todos') => items.filter((it) => k === 'todos' || it.status === k).length;
  const query = q.trim().toLowerCase();
  const visible = items.filter((it) => (filter === 'todos' || it.status === filter) && (!query || it.name.toLowerCase().includes(query)));

  return (
    <div className="panel">
      <PanelHeader />
      <main className="p-main">
        <div role="group" aria-label="Elegir tienda" className="stores">
          {([['sub', 'Sublimación'], ['pij', 'Pijamas']] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={store === id} onClick={() => { setStore(id); setToast(null); }}>{label}</button>
          ))}
        </div>

        <div className="plist__hello">
          <div>
            <h1 className="p-h1">Hola, Adriana</h1>
            <p className="p-sub">{store === 'sub' ? 'Estás viendo los productos de la tienda de sublimación.' : 'Estás viendo los productos de la tienda de pijamas.'}</p>
          </div>
          {store === 'sub'
            ? <Link to="/productos/nuevo" className="p-btn p-btn--primary"><PlusIcon />Agregar un producto nuevo</Link>
            : <a href={`${SITE.pijamasUrl}admin/`} target="_blank" rel="noopener" className="p-btn p-btn--primary"><PlusIcon />Agregar en el panel de pijamas</a>}
        </div>

        <div role="group" aria-label="Mostrar productos" className="plist__filters">
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" className="p-filter" aria-pressed={filter === id} onClick={() => setFilter(id)}>{`${label} (${count(id)})`}</button>
          ))}
        </div>

        <label className="p-field">Buscar un producto
          <input type="search" placeholder="Escribe el nombre, por ejemplo: pocillo" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>

        {error && <p role="alert" className="p-alert">{error}</p>}
        {loading && <p className="p-sub">Cargando productos…</p>}

        {toast && (
          <div role="status" className="p-toast">
            <span>{toast.text}</span>
            <button type="button" onClick={undo}>Deshacer</button>
          </div>
        )}

        <ul className="plist">
          {visible.map((it) => {
            const b = BADGE[it.status];
            return (
              <li key={it.id} className="prow">
                <div className="prow__photo" aria-hidden="true">{it.cover ? <img src={it.cover} alt="" /> : 'FOTO'}</div>
                <div className="prow__info">
                  <strong>{it.name}</strong>
                  <span>{it.category}</span>
                  <span className="prow__badge" style={{ background: b.bg, color: b.fg }}><i style={{ background: b.fg }} />{b.text}</span>
                </div>
                <div className="prow__actions">
                  {it.store === 'sub'
                    ? <Link to={`/productos/${it.id}`} className="p-btn p-btn--dark">Editar</Link>
                    : <a href={`${SITE.pijamasUrl}admin/`} target="_blank" rel="noopener" className="p-btn p-btn--dark">Editar en pijamas</a>}
                  {it.status !== 'archivado' && (
                    <button type="button" className="p-btn" disabled={busy === it.id} onClick={() => it.status === 'agotado'
                      ? change(it, 'tienda', `Listo: «${it.name}» se vende de nuevo.`)
                      : change(it, 'agotado', `Listo: «${it.name}» aparece como agotado.`)}>
                      {it.status === 'agotado' ? 'Ya hay de nuevo' : 'Marcar agotado'}
                    </button>
                  )}
                  <button type="button" className="p-btn p-btn--soft" disabled={busy === it.id} onClick={() => it.status === 'archivado'
                    ? change(it, 'tienda', `Listo: «${it.name}» se ve otra vez en la tienda.`)
                    : setConfirm(it.id)}>
                    {it.status === 'archivado' ? 'Volver a mostrar' : 'Archivar'}
                  </button>
                </div>
                {confirm === it.id && (
                  <div role="alertdialog" aria-label="Confirmar archivar" className="prow__confirm">
                    <p>¿Archivar este producto? Sale de la tienda, pero <strong>no se borra</strong>. Puedes volver a mostrarlo cuando quieras.</p>
                    <div>
                      <button type="button" className="p-btn p-btn--dark" onClick={() => change(it, 'archivado', `Listo: «${it.name}» quedó archivado.`)}>Sí, archivar</button>
                      <button type="button" className="p-btn" onClick={() => setConfirm(null)}>No, dejarlo</button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {!loading && !error && visible.length === 0 && <p className="plist__empty">No hay productos aquí. Cambia el filtro o agrega uno nuevo.</p>}
      </main>
    </div>
  );
}
