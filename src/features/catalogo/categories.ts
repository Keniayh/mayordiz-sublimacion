import type { Category, CategoryId } from './types';

export const CATEGORIES: Category[] = [
  { id: 'camisetas', label: 'Camisetas', code: 'C', color: '#0072AE' },
  { id: 'pocillos', label: 'Pocillos', code: 'M', color: '#D1006F' },
  { id: 'rompecabezas', label: 'Rompecabezas', code: 'Y', color: '#7A5F00' },
  { id: 'aluminio', label: 'Láminas de aluminio', code: 'K', color: '#5A5670' },
  { id: 'relojes', label: 'Relojes', code: 'R', color: '#0072AE' }
];

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>;
