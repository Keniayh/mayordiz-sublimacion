import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { TryOnModel } from '@/features/catalogo';
import { PanelHeader } from '../../shared/PanelHeader';
import { getProduct, saveProduct, type PanelProduct } from '../productos/api';
import { RemoveBackgroundDialog } from './RemoveBackgroundDialog';
import './editar.css';

type Photo = { id: number; url?: string; clean: boolean };

const CATEGORIES = ['Pocillos', 'Camisetas', 'Rompecabezas', 'Láminas de aluminio', 'Relojes'];
const MODELS: [TryOnModel, string][] = [['camiseta', 'Camiseta'], ['pocillo', 'Pocillo'], ['rompecabezas', 'Rompecabezas'], ['aluminio', 'Lámina'], ['led', 'Reloj LED'], ['pared', 'Reloj de pared'], ['ninguno', 'No va en el probador']];
const SWITCHES = [
  ['tienda', 'Se ve en la tienda', 'Si lo apagas, el producto queda guardado pero los clientes no lo ven.'],
  ['agotado', 'Está agotado', 'Se sigue viendo, con la etiqueta «Agotado». El cliente puede preguntar cuándo vuelve.'],
  ['destacado', 'Destacarlo', 'Aparece de primero en el catálogo.']
] as const;

type Form = Omit<PanelProduct, 'id' | 'status' | 'store'>;
const EMPTY: Form = { name: '', category: 'Pocillos', description: '', price: '', wholesalePrice: '', wholesaleFrom: '', size: '', material: '', leadTime: '', model: 'pocillo', featured: false };

export function ProductEditPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const editing = id ? Number(id) : null;
  const [form, setForm] = useState<Form>(EMPTY);
  const [sw, setSw] = useState({ tienda: true, agotado: false, destacado: false });
  const [photos, setPhotos] = useState<Photo[]>([{ id: 1, clean: false }, { id: 2, clean: true }, { id: 3, clean: false }]);
  const [bgFor, setBgFor] = useState<number | null>(null);
  const [saved, setSaved] = useState('');
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (!editing) return;
    getProduct(editing).then((p) => {
      if (!p) return;
      setForm({ ...EMPTY, ...p });
      setSw({ tienda: p.status !== 'archivado', agotado: p.status === 'agotado', destacado: Boolean(p.featured) });
    });
  }, [editing]);

  const field = (key: keyof Form) => ({
    value: (form[key] as string) ?? '',
    onChange: (e: { target: { value: string } }) => { setForm((f) => ({ ...f, [key]: e.target.value })); setSaved(''); }
  });

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files).filter((f) => /^image\//.test(f.type)).map((f, i) => ({ id: Date.now() + i, url: URL.createObjectURL(f), clean: false }));
    setPhotos((p) => [...p, ...next]);
    setSaved('');
  };

  const save = async () => {
    if (!form.name.trim()) { setNameError(true); document.getElementById('p-nombre')?.focus(); return; }
    const status = !sw.tienda ? 'archivado' : sw.agotado ? 'agotado' : 'tienda';
    await saveProduct({ ...form, id: editing ?? undefined, store: 'sub', status, featured: sw.destacado });
    setSaved('Guardado. Ya aparece en tu tienda.');
    if (!editing) setTimeout(() => nav('/productos'), 900);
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
                  {ph.url ? <img src={ph.url} alt="" /> : <div className="photo__mock" aria-hidden="true" />}
                  {i === 0 && <span className="photo__tag photo__tag--main">Principal</span>}
                  {ph.clean && <span className="photo__tag photo__tag--clean">Sin fondo</span>}
                </div>
                <div className="photo__actions">
                  <button type="button" className="p-btn p-btn--dark" onClick={() => setBgFor(ph.id)}>{ph.clean ? 'Ajustar el fondo' : 'Quitar fondo'}</button>
                  <div>
                    <button type="button" className="p-btn p-btn--soft" disabled={i === 0} onClick={() => setPhotos((p) => [ph, ...p.filter((x) => x.id !== ph.id)])}>Poner primera</button>
                    <button type="button" className="p-btn p-btn--danger" onClick={() => setPhotos((p) => p.filter((x) => x.id !== ph.id))}>Quitar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="p-card">
          <h2>2. Nombre y descripción</h2>
          <label className="p-field">Nombre del producto *
            <input id="p-nombre" type="text" placeholder="Ej.: Pocillo con interior de color" aria-invalid={nameError} {...field('name')} onInput={() => setNameError(false)} />
            {nameError && <span role="alert" className="p-error">Escribe el nombre para poder guardarlo.</span>}
          </label>
          <div className="cat-row">
            <label className="p-field">Categoría
              <select {...field('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <button type="button" className="p-btn">+ Crear categoría nueva</button>
          </div>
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

      <div className="savebar">
        <div>
          <span role="status">{saved}</span>
          <div>
            <Link to="/productos" className="p-btn">Cancelar</Link>
            <button type="button" className="p-btn p-btn--primary" onClick={save}>Guardar producto</button>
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
