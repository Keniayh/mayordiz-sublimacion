import { CATEGORY_COLORS, DEFAULT_CATEGORIES, toCategory, type CategoryId, type TryOnModel } from '@/features/catalogo';
import { PIJ_PHOTOS_BUCKET, publicPhotoUrl, SUB_PHOTOS_BUCKET, supabase } from '@/shared/lib/supabase';
import { prepareImage } from '../editar-producto/images';

/**
 * Datos del panel en Supabase.
 * - Sublimación: tablas sub_products y sub_product_images, fotos en el bucket «sub-photos».
 * - Pijamas: tablas products y product_images de la tienda de pijamas. Desde aquí solo se
 *   cambia si se ve, si está agotado o si se archiva; para editar un pijama se usa su panel.
 */
export type Store = 'sub' | 'pij';
export type Status = 'tienda' | 'agotado' | 'archivado';

export type PanelPhoto = { id: string; url: string; path?: string; file?: File; clean: boolean };

export type PanelProduct = {
  id: string;
  store: Store;
  name: string;
  category: string;        // etiqueta para mostrar
  categoryId?: CategoryId; // solo sublimación
  status: Status;
  cover?: string;
  description?: string;
  price?: string;
  wholesalePrice?: string;
  wholesaleFrom?: string;
  size?: string;
  material?: string;
  leadTime?: string;
  model?: TryOnModel;
  featured?: boolean;
  photos?: PanelPhoto[];
};

export type PanelCategory = { id: CategoryId; label: string };
let cats: PanelCategory[] = DEFAULT_CATEGORIES.map((c) => ({ id: c.id, label: c.label }));
const catLabel = (id: string) => cats.find((c) => c.id === id)?.label ?? id;

/** Categorías de sublimación (tabla sub_categories). */
export async function listCategories(): Promise<PanelCategory[]> {
  const r = await supabase().from('sub_categories').select('slug,name,color,sort_order').order('sort_order').order('name');
  if (r.error) {
    // Si todavía no se ejecutó la migración 002, se usan las 5 de siempre
    if (/sub_categories|schema cache|does not exist/i.test(r.error.message)) return cats;
    throw friendly(r.error);
  }
  const list = (r.data as { slug: string; name: string; color: string; sort_order: number }[]).map(toCategory).map((c) => ({ id: c.id, label: c.label }));
  if (list.length) cats = list;
  return cats;
}

/** Crea una categoría nueva y devuelve su id. Si ya existe una con ese nombre, devuelve esa. */
export async function createCategory(name: string): Promise<PanelCategory> {
  const label = name.trim().replace(/\s+/g, ' ');
  if (!label) throw new Error('Escribe el nombre de la categoría.');
  const existing = cats.find((c) => c.label.toLowerCase() === label.toLowerCase());
  if (existing) return existing;
  const slug = label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || `categoria-${Date.now()}`;
  const color = CATEGORY_COLORS[cats.length % CATEGORY_COLORS.length];
  const r = await supabase().from('sub_categories').insert({ slug, name: label, color, sort_order: cats.length + 1 }).select('slug,name').single();
  if (r.error) {
    if (/sub_categories|schema cache|does not exist/i.test(r.error.message)) throw new Error('Para crear categorías falta ejecutar la migración 002 en Supabase (supabase/migrations/sub_002_categorias.sql).');
    if (/duplicate key/i.test(r.error.message)) { await listCategories(); return cats.find((c) => c.id === slug) ?? { id: slug, label }; }
    throw friendly(r.error);
  }
  const created = { id: (r.data as { slug: string }).slug, label: (r.data as { name: string }).name };
  cats = [...cats, created];
  return created;
}

const toStatus = (status: string, availability: string): Status =>
  status === 'hidden' ? 'archivado' : availability === 'sold_out' ? 'agotado' : 'tienda';
const fromStatus = (s: Status) => ({
  status: s === 'archivado' ? 'hidden' : 'published',
  availability: s === 'agotado' ? 'sold_out' : 'available'
});

function friendly(e: unknown): Error {
  const msg = (e as { message?: string })?.message ?? String(e);
  if (/sub_products|relation .* does not exist|schema cache/i.test(msg)) return new Error('Falta ejecutar la migración de sublimación en Supabase (supabase/migrations/sub_001_sublimacion.sql).');
  if (/JWT|not authorized|permission|row-level security/i.test(msg)) return new Error('Tu sesión se cerró o no tienes permiso. Vuelve a entrar.');
  if (/fetch|network/i.test(msg)) return new Error('No hay conexión. Revisa el internet e intenta otra vez.');
  return new Error(msg);
}
function unwrap<T>(r: { data: T; error: unknown }): T {
  if (r.error) throw friendly(r.error);
  return r.data;
}

type Img = { id?: string; storage_path: string; sort_order: number };
const firstPhoto = (imgs: Img[] | null | undefined, bucket: string) => {
  const s = [...(imgs ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0];
  return s ? publicPhotoUrl(bucket, s.storage_path) : undefined;
};

export async function listProducts(store: Store): Promise<PanelProduct[]> {
  const sb = supabase();
  if (store === 'sub') {
    await listCategories().catch(() => cats);
    const rows = unwrap(await sb.from('sub_products')
      .select('id,name,category,status,availability,sub_product_images(storage_path,sort_order)')
      .order('is_featured', { ascending: false }).order('sort_order').order('created_at', { ascending: false })) as {
        id: string; name: string; category: string; status: string; availability: string; sub_product_images: Img[];
      }[];
    return rows.map((r) => ({
      id: r.id, store, name: r.name, category: catLabel(r.category), status: toStatus(r.status, r.availability),
      cover: firstPhoto(r.sub_product_images, SUB_PHOTOS_BUCKET)
    }));
  }
  const rows = unwrap(await sb.from('products')
    .select('id,name,status,availability,categories(name),product_images(storage_path,sort_order)')
    .order('sort_order').order('created_at', { ascending: false })) as unknown as {
      id: string; name: string; status: string; availability: string; categories: { name: string } | null; product_images: Img[];
    }[];
  return rows.map((r) => ({
    id: r.id, store, name: r.name, category: r.categories?.name ?? 'Sin categoría', status: toStatus(r.status, r.availability),
    cover: firstPhoto(r.product_images, PIJ_PHOTOS_BUCKET)
  }));
}

export async function setStatus(store: Store, id: string, status: Status): Promise<void> {
  const table = store === 'sub' ? 'sub_products' : 'products';
  unwrap(await supabase().from(table).update(fromStatus(status)).eq('id', id).select('id'));
}

export async function restore(snapshot: PanelProduct[]): Promise<void> {
  for (const p of snapshot) await setStatus(p.store, p.id, p.status);
}

export async function getProduct(id: string): Promise<PanelProduct | undefined> {
  await listCategories().catch(() => cats);
  const r = unwrap(await supabase().from('sub_products')
    .select('*,sub_product_images(id,storage_path,sort_order)').eq('id', id).maybeSingle()) as null | (Record<string, unknown> & {
      sub_product_images: Img[];
    });
  if (!r) return undefined;
  const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  return {
    id: String(r.id), store: 'sub', name: str(r.name), category: catLabel(str(r.category)), categoryId: r.category as CategoryId,
    status: toStatus(str(r.status), str(r.availability)), description: str(r.description),
    price: str(r.price), wholesalePrice: str(r.wholesale_price), wholesaleFrom: str(r.wholesale_from),
    size: str(r.size), material: str(r.material), leadTime: str(r.lead_time),
    model: r.model as TryOnModel, featured: Boolean(r.is_featured),
    photos: [...r.sub_product_images].sort((a, b) => a.sort_order - b.sort_order).map((img) => ({
      id: img.id!, path: img.storage_path, url: publicPhotoUrl(SUB_PHOTOS_BUCKET, img.storage_path), clean: false
    }))
  };
}

function slugify(name: string) {
  const base = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'producto';
  return `${base}-${Math.random().toString(36).slice(2, 7)}`;
}
const num = (v?: string) => {
  const n = Number(String(v ?? '').replace(/[^\d]/g, ''));
  return String(v ?? '').trim() && Number.isFinite(n) ? n : null;
};
const txt = (v?: string) => (v && v.trim() ? v.trim() : null);

export type SaveInput = {
  id?: string;
  name: string; categoryId: CategoryId; description?: string;
  price?: string; wholesalePrice?: string; wholesaleFrom?: string;
  size?: string; material?: string; leadTime?: string;
  model: TryOnModel; status: Status; featured: boolean;
  photos: PanelPhoto[];
  /** Se llama cuando el producto nuevo ya quedó creado (para que un reintento no lo duplique). */
  onCreated?: (id: string) => void;
  /** Se llama cuando una foto nueva ya quedó subida (para no subirla otra vez al reintentar). */
  onPhotoSaved?: (index: number, path: string) => void;
  removedPhotos: PanelPhoto[];
};

export async function saveProduct(p: SaveInput): Promise<string> {
  const sb = supabase();
  const row = {
    name: p.name.trim(), category: p.categoryId, description: txt(p.description),
    price: num(p.price), wholesale_price: num(p.wholesalePrice), wholesale_from: txt(p.wholesaleFrom),
    size: txt(p.size), material: txt(p.material), lead_time: txt(p.leadTime),
    model: p.model, is_featured: p.featured, ...fromStatus(p.status)
  };
  let id = p.id;
  if (id) unwrap(await sb.from('sub_products').update(row).eq('id', id).select('id'));
  else {
    id = (unwrap(await sb.from('sub_products').insert({ ...row, slug: slugify(p.name) }).select('id').single()) as { id: string }).id;
    p.onCreated?.(id);
  }

  // Fotos quitadas: fila y archivo
  const gone = p.removedPhotos.filter((ph) => ph.path);
  if (gone.length) {
    unwrap(await sb.from('sub_product_images').delete().in('storage_path', gone.map((g) => g.path!)).select('id'));
    await sb.storage.from(SUB_PHOTOS_BUCKET).remove(gone.map((g) => g.path!));
  }

  // Fotos nuevas y orden
  for (let i = 0; i < p.photos.length; i++) {
    const ph = p.photos[i];
    if (ph.file) {
      const blob = await prepareImage(ph.file);
      const path = `${id}/${Date.now()}-${i}.webp`;
      const up = await sb.storage.from(SUB_PHOTOS_BUCKET).upload(path, blob, { contentType: 'image/webp', upsert: false });
      if (up.error) throw friendly(up.error);
      unwrap(await sb.from('sub_product_images').insert({ product_id: id, storage_path: path, sort_order: i }).select('id'));
      p.onPhotoSaved?.(i, path);
    } else if (ph.path) {
      unwrap(await sb.from('sub_product_images').update({ sort_order: i }).eq('storage_path', ph.path).select('id'));
    }
  }
  return id!;
}
