-- Mayordiz Sublimación · 003: categoría «Muñecos» y modelo 3D «muneco» en el probador.
-- Se puede ejecutar más de una vez.

-- 1. El producto puede usar el modelo 3D del muñeco
alter table public.sub_products drop constraint if exists sub_products_model_check;
alter table public.sub_products add constraint sub_products_model_check
  check (model in ('camiseta', 'pocillo', 'rompecabezas', 'aluminio', 'led', 'pared', 'muneco', 'ninguno'));

-- 2. Categoría nueva (si ya existe, no se toca)
insert into public.sub_categories (slug, name, color, sort_order)
values ('munecos', 'Muñecos', '#00737D', 6)
on conflict (slug) do nothing;
