/** Slug de la categoría (las 5 de siempre o las que se creen en el panel). */
export type CategoryId = string;

/** Modelo 3D que usa el producto en el probador. */
export type TryOnModel = 'camiseta' | 'pocillo' | 'rompecabezas' | 'aluminio' | 'led' | 'pared' | 'muneco' | 'ninguno';

export type Category = { id: CategoryId; label: string; code: string; color: string };

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  description?: string;
  price?: number | null;
  wholesalePrice?: number | null;
  wholesaleFrom?: string | null;
  size?: string | null;
  material?: string | null;
  leadTime?: string | null;
  photos: string[];
  model: TryOnModel;
  soldOut: boolean;
  featured: boolean;
};
