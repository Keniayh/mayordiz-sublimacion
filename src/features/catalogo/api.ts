import type { CategoryId, Product, TryOnModel } from './types';
import { publicPhotoUrl, SUB_PHOTOS_BUCKET, supabase, withTimeout } from '@/shared/lib/supabase';

/**
 * Datos del catálogo desde Supabase (tablas sub_products y sub_product_images).
 * Si Supabase no responde, las tablas aún no existen o todavía no hay productos,
 * la tienda muestra los productos de ejemplo (demo = true) para no quedar vacía.
 */
type Row = {
  id: string; name: string; category: CategoryId; description: string | null;
  price: number | null; wholesale_price: number | null; wholesale_from: string | null;
  size: string | null; material: string | null; lead_time: string | null;
  model: TryOnModel; availability: 'available' | 'sold_out'; is_featured: boolean;
  sub_product_images: { storage_path: string; sort_order: number }[] | null;
};

export type Catalog = { products: Product[]; demo: boolean };

export async function fetchCatalog(): Promise<Catalog> {
  try {
    const { data, error } = await withTimeout(
      supabase()
        .from('sub_products')
        .select('id,name,category,description,price,wholesale_price,wholesale_from,size,material,lead_time,model,availability,is_featured,sub_product_images(storage_path,sort_order)')
        .eq('status', 'published')
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
    );
    if (error) throw error;
    const rows = (data ?? []) as Row[];
    if (!rows.length) return { products: sample(), demo: true };
    return { products: rows.map(toProduct), demo: false };
  } catch (e) {
    console.warn('[catalogo] usando productos de ejemplo:', e);
    return { products: sample(), demo: true };
  }
}

function toProduct(r: Row): Product {
  const photos = [...(r.sub_product_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => publicPhotoUrl(SUB_PHOTOS_BUCKET, img.storage_path));
  return {
    id: r.id, name: r.name, category: r.category, description: r.description ?? undefined,
    price: r.price, wholesalePrice: r.wholesale_price, wholesaleFrom: r.wholesale_from,
    size: r.size, material: r.material, leadTime: r.lead_time,
    photos, model: r.model, soldOut: r.availability === 'sold_out', featured: r.is_featured
  };
}

const SAMPLE: [CategoryId, string, TryOnModel][] = [
  ['camisetas', 'Camiseta con foto', 'camiseta'], ['camisetas', 'Camiseta de cumpleaños', 'camiseta'],
  ['camisetas', 'Camiseta de equipo', 'camiseta'], ['camisetas', 'Camiseta para tu negocio', 'camiseta'],
  ['camisetas', 'Camiseta de grado', 'camiseta'], ['camisetas', 'Camisetas de pareja', 'camiseta'],
  ['pocillos', 'Pocillo blanco con foto', 'pocillo'], ['pocillos', 'Pocillo con interior de color', 'pocillo'],
  ['pocillos', 'Pocillo con frase', 'pocillo'], ['pocillos', 'Pocillo para regalo', 'pocillo'],
  ['pocillos', 'Pocillo de empresa', 'pocillo'], ['pocillos', 'Pocillos de pareja', 'pocillo'],
  ['rompecabezas', 'Rompecabezas con foto', 'rompecabezas'], ['rompecabezas', 'Rompecabezas familiar', 'rompecabezas'],
  ['rompecabezas', 'Rompecabezas de mascota', 'rompecabezas'], ['rompecabezas', 'Rompecabezas para regalo', 'rompecabezas'],
  ['aluminio', 'Cuadro en aluminio', 'aluminio'], ['aluminio', 'Placa para negocio', 'aluminio'],
  ['aluminio', 'Lámina con foto familiar', 'aluminio'], ['aluminio', 'Placa de reconocimiento', 'aluminio'],
  ['relojes', 'Reloj LED con 3 fotos', 'led'], ['relojes', 'Reloj de pared en vidrio', 'pared'], ['munecos', 'Muñeco de tela con tu foto', 'muneco']
];

function sample(): Product[] {
  return SAMPLE.map(([category, name, model], i) => ({
    id: `demo-${i + 1}`, name, category, photos: [], model, soldOut: false, featured: false
  }));
}
