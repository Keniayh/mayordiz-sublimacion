import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { CategoryId, TryOnModel } from '@/features/catalogo';
import { PanelHeader } from '../../shared/PanelHeader';
import { createCategory, getProduct, listCategories, saveProduct, type PanelCategory, type PanelPhoto } from '../productos/api';
import { DEFAULT_CATEGORIES } from '@/features/catalogo';
import { RemoveBackgroundDialog } from './RemoveBackgroundDialog';
import './editar.css';

const MODELS: [TryOnModel, string][] = [['camiseta', 'Camiseta'], ['pocillo', 'Pocillo'], ['rompecabezas', 'Rompecabezas'], ['aluminio', 'Lámina'], ['led', 'Reloj LED'], ['pared', 'Reloj de pared'], ['muneco', 'Muñeco'], ['ninguno', 'No va en el probador']];
const SWITCHES = [
  ['tienda', 'Se ve en la tienda', 'Si lo apagas, el producto queda guardado pero los clientes no lo ven.'],
  ['agotado', 'Está agotado', 'Se sigue viendo, con la etiqueta «Agotado». El cliente puede preguntar cuándo vuelve.'],
  ['destacado', 'Destacarlo', 'Aparece de primero en el catálogo.']
] as const;

type Form = {
  name: string; categoryId: CategoryId; description: string; price: string; wholesalePrice: string; wholesaleFrom: string;
  size: string; material: string; leadTime: string; model: TryOnModel;
};
const EMPTY: Form = { name: '', categoryId: 'pocillos', description: '', price: '', wholesalePrice: '', wholesaleFrom: '', size: '', material: '', leadTime: '', model: 'pocillo' };

export function ProductEditPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const editing = id ?? null;
  const [form, setForm] = useState<Form>(EMPTY);
  const [sw, setSw] = useState({ tienda: true, agotado: false, destacado: false });
  const [photos, setPhotos] = useState<PanelPhoto[]>([]);
  const createdId = useRef<string | null>(null);
  const [removed, setRemoved] = useState<PanelPhoto[]>([]);
  const [bgFor, setBgFor] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [categories, setCategories] = useState<PanelCategory[]>(DEFAULT_CATEGORIES.map((c) => ({ id: c.id, label: c.label })));
  const [newCat, setNewCat] = useState<string | null>(null);
  const [catBusy, setCatBusy] = useState(false);
  const [catError, setCatError] = useState('');

  useEffect(() => { listCategories().then(setCategories).catch(() => undefined); }, []);

  const addCategory = async () => {
    if (newCat === null) return;
    setCatBusy(true); setCatError('');
    try {
      const c = await createCategory(newCat);
      setCategories((list) => (list.some((x) => x.id === c.id) ? list : [...list, c]));
      setForm((f) => ({ ...f, categoryId: c.id }));
      setNewCat(null);
      setSaved('');
    } catch (e) { setCatError((e as Error).message); }
    finally { setCatBusy(false); }
  };

  useEffect(() => {
    if (!editing) return;
    getProduct(editing).then((p) => {
      if (!p) { setError('No encontramos este producto. Puede que lo hayan borrado.'); return; }
      setForm({
        name: p.name, categoryId: p.categoryId ?? 'pocillos', description: p.description ?? '', price: p.price ?? '',
        wholesalePrice: p.wholesalePrice ?? '', wholesaleFrom: p.wholesaleFrom ?? '', size: p.size ?? '',
        material: p.material ?? '', leadTime: p.leadTime ?? '', model: p.model ?? 'ninguno'
      });
      setPhotos(p.photos ?? []);
      setSw({ tienda: p.status !== 'archivado', agotado: p.status === 'agotado', destacado: Boolean(p.featured) });
    }).catch((e) => setError((e as Error).message));
  }, [editing]);

  const field = (key: keyof Form) => ({
    value: (form[key] as string) ?? '',
    onChange: (e: { target: { value: string } }) => { setForm((f) => ({ ...f, [key]: e.target.value })); setSaved(''); }
  });

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files).filter((f) => /^image\/(png|jpeg|webp)$/.test(f.type)).map((f, i) => ({ id: `new-${Date.now()}-${i}`, url: URL.createObjectURL(f), file: f, clean: false }));
    setPhotos((p) => [...p, ...next]);
    setSaved('');
  };

  const save = async () => {
    if (!form.name.trim()) { setNameError(true); document.getElementById('p-nombre')?.focus(); return; }
    const status = !sw.tienda ? 'archivado' : sw.agotado ? 'agotado' : 'tienda';
    setSaving(true); setError(''); setSaved('Guardando… (las fotos pueden tardar un poco)');
    try {
      await saveProduct({
        ...form, id: editing ?? createdId.current ?? undefined, status, featured: sw.destacado, photos, removedPhotos: removed,
        onCreated: (newId) => { createdId.current = newId; },
        onPhotoSaved: (i, path) => setPhotos((prev) => prev.map((ph, k) => (k === i ? { ...ph, file: undefined, path } : ph)))
      });
      setSaved(sw.tienda ? 'Guardado. Ya aparece en tu tienda.' : 'Guardado. Está oculto en la tienda.');
      setTimeout(() => nav('/productos'), 900);
    } catch (e) {
      setSaved('');
      setError((e as Error).message);
    } finally { setSaving(false); }
  };

  return (
    <div className="panel">
      <PanelHeader narrow left={<Link to="/productos" className="ph__back">← Volver a mis productos</Link>} />
      <main className="p-main p-main--narrow">
        <div>
          <h1 className="p-h1">{editing ? 'Editar producto' : 'Agregar un producto nuevo'}</h1>
          <p className="p-sub">Llena lo que puedas. Solo el nombre es obligatorio; lo demás lo puedes completar después.</p>
        </div>

        <section className="p-card">
          <h2>1. Fotos</h2>
          <label className="drop">
            <strong>Toca aquí para elegir fotos</strong>
            <span>Puedes elegir varias a la vez. La primera es la que se ve en el catálogo.</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" multiple aria-label="Elegir fotos del producto" onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} />
          </label>
          <div className="photos">
            {photos.map((ph, i) => (
              <div key={ph.id} className="photo" data-main={i === 0}>
                <div className="photo__img" data-clean={ph.clean}>
                  <img src={ph.url} alt="" />
                  {i === 0 && <span className="photo__tag photo__tag--main">Principal</span>}
                  {ph.clean && <span className="photo__tag photo__tag--clean">Sin fondo</span>}
                </div>
                <div className="photo__actions">
                  <button type="button" className="p-btn p-btn--dark" onClick={() => setBgFor(ph.id)}>{ph.clean ? 'Ajustar el fondo' : 'Quitar fondo'}</button>
                  <div>
                    <button type="button" className="p-btn p-btn--soft" disabled={i === 0} onClick={() => setPhotos((p) => [ph, ...p.filter((x) => x.id !== ph.id)])}>Poner primera</button>
                    <button type="button" className="p-btn p-btn--danger" onClick={() => { setPhotos((p) => p.filter((x) => x.id !== ph.id)); if (ph.path) setRemoved((r) => [...r, ph]); setSaved(''); }}>Quitar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {photos.length === 0 && <p className="p-help">Todavía no hay fotos. Sin foto, en la tienda se ve un recuadro gris.</p>}
        </section>

        <section className="p-card">
          <h2>2. Nombre y descripción</h2>
          <label className="p-field">Nombre del producto *
            <input id="p-nombre" type="text" placeholder="Ej.: Pocillo con interior de color" aria-invalid={nameError} {...field('name')} onInput={() => setNameError(false)} />
            {nameError && <span role="alert" className="p-error">Escribe el nombre para poder guardarlo.</span>}
          </label>
          <div className="cat-row">
            <label className="p-field">Categoría
              <select {...field('categoryId')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
            </label>
            {newCat === null && <button type="button" className="p-btn" onClick={() => { setNewCat(''); setCatError(''); }}>+ Crear categoría nueva</button>}
          </div>
          {newCat !== null && (
            <div className="cat-new">
              <label className="p-field">Nombre de la categoría nueva
                <input type="text" autoFocus placeholder="Ej.: Termos, Mouse pads, Cojines" value={newCat} maxLength={40}
                  onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory(); } }} />
              </label>
              <div className="cat-new__actions">
                <button type="button" className="p-btn p-btn--dark" disabled={catBusy || !newCat.trim()} onClick={addCategory}>{catBusy ? 'Creando…' : 'Crear y usar'}</button>
                <button type="button" className="p-btn" onClick={() => { setNewCat(null); setCatError(''); }}>Cancelar</button>
              </div>
              {catError && <p role="alert" className="p-error">{catError}</p>}
              <p className="p-help">La categoría nueva aparece en el catálogo cuando tenga al menos un producto.</p>
            </div>
          )}
          <label className="p-field">Descripción
            <textarea rows={3} placeholder="Cuenta cómo es: colores, para qué sirve, qué la hace especial." {...field('description')} />
            <span className="p-help">Se muestra cuando el cliente abre la ficha del producto.</span>
          </label>
        </section>

        <section className="p-card">
          <h2>3. Precio <small>(opcional)</small></h2>
          <div className="p-grid3">
            <label className="p-field">Precio por unidad<input type="text" inputMode="numeric" placeholder="Ej.: 25000" {...field('price')} /></label>
            <label className="p-field">Precio por mayor<input type="text" inputMode="numeric" placeholder="Ej.: 20000" {...field('wholesalePrice')} /></label>
            <label className="p-field">Por mayor desde<input type="text" placeholder="Ej.: 12 unidades" {...field('wholesaleFrom')} /></label>
          </div>
          <p className="p-help">Si dejas el precio vacío, en la tienda dice «Consultar precio».</p>
        </section>

        <section className="p-card">
          <h2>4. Detalles para la ficha</h2>
          <div className="p-grid3">
            <label className="p-field">Medidas<input type="text" placeholder="Ej.: 9,5 cm de alto" {...field('size')} /></label>
            <label className="p-field">Material<input type="text" placeholder="Ej.: Cerámica" {...field('material')} /></label>
            <label className="p-field">Tiempo de entrega<input type="text" placeholder="Ej.: 3 días hábiles" {...field('leadTime')} /></label>
          </div>
        </section>

        <section className="p-card">
          <h2>5. ¿Cómo se ve en el probador?</h2>
          <p className="p-help">Elige la forma que más se parece. Así el cliente puede probar su diseño en este producto.</p>
          <div role="radiogroup" aria-label="Forma en el probador" className="models">
            {MODELS.map(([m, label]) => (
              <button key={m} type="button" role="radio" aria-checked={form.model === m} onClick={() => { setForm((f) => ({ ...f, model: m })); setSaved(''); }}>{label}</button>
            ))}
          </div>
        </section>

        <section className="p-card p-card--switches">
          <h2>6. ¿Dónde se ve?</h2>
          {SWITCHES.map(([k, label, help]) => (
            <div key={k} className="sw">
              <div><strong>{label}</strong><span>{help}</span></div>
              <button type="button" role="switch" aria-checked={sw[k]} aria-label={label} onClick={() => { setSw((s) => ({ ...s, [k]: !s[k] })); setSaved(''); }}>
                {sw[k] ? 'Sí' : 'No'}<span className="sw__track"><span /></span>
              </button>
            </div>
          ))}
        </section>
      </main>

      {error && <div className="p-main p-main--narrow" style={{ paddingTop: 0, paddingBottom: 0 }}><p role="alert" className="p-alert">{error}</p></div>}
      <div className="savebar">
        <div>
          <span role="status">{saved}</span>
          <div>
            <Link to="/productos" className="p-btn">Cancelar</Link>
            <button type="button" className="p-btn p-btn--primary" onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar producto'}</button>
          </div>
        </div>
      </div>

      {bgFor !== null && (
        <RemoveBackgroundDialog
          photoUrl={photos.find((p) => p.id === bgFor)?.url}
          onClose={() => setBgFor(null)}
          onApply={() => { setPhotos((p) => p.map((x) => (x.id === bgFor ? { ...x, clean: true } : x))); setBgFor(null); setSaved(''); }}
        />
      )}
    </div>
  );
}
