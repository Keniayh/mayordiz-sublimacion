import type { TryOnModel } from '@/features/catalogo';

export type Store = 'sub' | 'pij';
export type Status = 'tienda' | 'agotado' | 'archivado';

export type PanelProduct = {
  id: number;
  store: Store;
  name: string;
  category: string;
  status: Status;
  description?: string;
  price?: string;
  wholesalePrice?: string;
  wholesaleFrom?: string;
  size?: string;
  material?: string;
  leadTime?: string;
  model?: TryOnModel;
  featured?: boolean;
};

/**
 * Datos del panel. Hoy viven en memoria (modo demostración);
 * al conectar Supabase, estas funciones leen y escriben la tabla de sublimación
 * (y la de pijamas cuando se elige esa tienda), sin cambiar las pantallas.
 */
let items: PanelProduct[] = [
  { id: 1, store: 'sub', name: 'Pocillo con interior de color', category: 'Pocillos', status: 'tienda', model: 'pocillo' },
  { id: 2, store: 'sub', name: 'Camiseta con foto', category: 'Camisetas', status: 'tienda', model: 'camiseta' },
  { id: 3, store: 'sub', name: 'Reloj LED con 3 fotos', category: 'Relojes', status: 'agotado', model: 'led' },
  { id: 4, store: 'sub', name: 'Rompecabezas de mascota', category: 'Rompecabezas', status: 'tienda', model: 'rompecabezas' },
  { id: 5, store: 'sub', name: 'Placa para negocio', category: 'Láminas de aluminio', status: 'archivado', model: 'aluminio' },
  { id: 6, store: 'sub', name: 'Reloj de pared en vidrio', category: 'Relojes', status: 'tienda', model: 'pared' },
  { id: 7, store: 'pij', name: 'Pijama de niña con estampado', category: 'Pijamas', status: 'tienda' }
];

export async function listProducts(store: Store): Promise<PanelProduct[]> {
  return items.filter((it) => it.store === store);
}

export async function getProduct(id: number): Promise<PanelProduct | undefined> {
  return items.find((it) => it.id === id);
}

export async function saveProduct(p: Omit<PanelProduct, 'id'> & { id?: number }): Promise<PanelProduct> {
  if (p.id) {
    items = items.map((it) => (it.id === p.id ? { ...it, ...p, id: it.id } : it));
    return items.find((it) => it.id === p.id)!;
  }
  const created = { ...p, id: Math.max(0, ...items.map((i) => i.id)) + 1 };
  items = [...items, created];
  return created;
}

export async function setStatus(id: number, status: Status): Promise<void> {
  items = items.map((it) => (it.id === id ? { ...it, status } : it));
}

export async function restore(snapshot: PanelProduct[]): Promise<void> {
  const byId = new Map(snapshot.map((s) => [s.id, s]));
  items = items.map((it) => byId.get(it.id) ?? it);
}
