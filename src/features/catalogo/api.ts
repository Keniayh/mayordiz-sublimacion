import type { CategoryId, Product, TryOnModel } from './types';

/**
 * Acceso a datos del catálogo.
 * Hoy devuelve productos de ejemplo; cuando conectemos Supabase, solo cambia este archivo
 * (tabla separada para sublimación, sin tocar la de pijamas).
 */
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
  ['relojes', 'Reloj LED con 3 fotos', 'led'], ['relojes', 'Reloj de pared en vidrio', 'pared']
];

export async function fetchProducts(): Promise<Product[]> {
  return SAMPLE.map(([category, name, model], i) => ({
    id: `demo-${i + 1}`,
    name,
    category,
    photos: [],
    model,
    soldOut: false,
    featured: false
  }));
}
