import type { Category, CategoryId } from './types';
import { supabase, withTimeout } from '@/shared/lib/supabase';

/** Las categorías de siempre (se usan si Supabase no responde). */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'camisetas', label: 'Camisetas', code: 'C', color: '#0072AE' },
  { id: 'pocillos', label: 'Pocillos', code: 'M', color: '#D1006F' },
  { id: 'rompecabezas', label: 'Rompecabezas', code: 'Y', color: '#7A5F00' },
  { id: 'aluminio', label: 'Láminas de aluminio', code: 'K', color: '#5A5670' },
  { id: 'relojes', label: 'Relojes', code: 'R', color: '#0072AE' },
  { id: 'munecos', label: 'Muñecos', code: 'Ñ', color: '#00737D' }
];

/** Colores para categorías nuevas: todos se leen bien sobre blanco y con texto blanco encima. */
export const CATEGORY_COLORS = ['#0072AE', '#D1006F', '#7A5F00', '#5A5670', '#00737D', '#6A3FB5'];

let current: Category[] = DEFAULT_CATEGORIES;

export function setCategories(list: Category[]) { current = list.length ? list : DEFAULT_CATEGORIES; }
export function allCategories() { return current; }

export function getCategory(id: CategoryId): Category {
  return current.find((c) => c.id === id)
    ?? DEFAULT_CATEGORIES.find((c) => c.id === id)
    ?? { id, label: id.replace(/-/g, ' ').replace(/^./, (m) => m.toUpperCase()), code: id.charAt(0).toUpperCase(), color: '#5A5670' };
}

type Row = { slug: string; name: string; color: string; sort_order: number };

export function toCategory(r: Row): Category {
  const known = DEFAULT_CATEGORIES.find((c) => c.id === r.slug);
  return { id: r.slug, label: r.name, color: r.color || known?.color || '#5A5670', code: known?.code ?? r.name.trim().charAt(0).toUpperCase() };
}

/** Categorías desde Supabase (tabla sub_categories). Si falla, las 5 de siempre. */
export async function fetchCategories(): Promise<Category[]> {
  try {
    const { data, error } = await withTimeout(
      supabase().from('sub_categories').select('slug,name,color,sort_order').order('sort_order').order('name')
    );
    if (error) throw error;
    const list = ((data ?? []) as Row[]).map(toCategory);
    return list.length ? list : DEFAULT_CATEGORIES;
  } catch (e) {
    console.warn('[catalogo] categorías por defecto:', e);
    return DEFAULT_CATEGORIES;
  }
}
