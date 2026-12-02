import { useEffect, useMemo, useState } from 'react';
import { fetchCatalog } from './api';
import { DEFAULT_CATEGORIES, fetchCategories, setCategories } from './categories';
import type { Category } from './types';
import type { CategoryId, Product } from './types';
import { MOBILE_QUERY, useMediaQuery } from '@/shared/lib/useMediaQuery';

export type CatFilter = 'todos' | CategoryId;

/** Filtro por categoría + paginación: 12 por página en computador, 6 en celular. */
export function useCatalog() {
  const [all, setAll] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [categories, setCats] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [cat, setCat] = useState<CatFilter>('todos');
  const [page, setPage] = useState(1);
  const small = useMediaQuery(MOBILE_QUERY);
  const perPage = small ? 6 : 12;

  useEffect(() => {
    let alive = true;
    Promise.all([fetchCatalog(), fetchCategories()]).then(([c, cats]) => {
      if (!alive) return;
      setCategories(cats);
      setCats(cats);
      setAll(c.products); setDemo(c.demo); setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  // Al girar el celular o cambiar de tamaño, volver a la página 1.
  useEffect(() => { setPage(1); }, [small]);

  const filtered = useMemo(() => {
    const list = cat === 'todos' ? all : all.filter((p) => p.category === cat);
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [all, cat]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * perPage;
  const items = filtered.slice(start, start + perPage);

  const countBy = (id: CatFilter) => (id === 'todos' ? all.length : all.filter((p) => p.category === id).length);

  return {
    loading, demo, all, items, categories, cat, page: current, totalPages, start, total: filtered.length,
    countBy,
    pickCat: (id: CatFilter) => { setCat(id); setPage(1); },
    goPage: (n: number) => {
      setPage(n);
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
}
