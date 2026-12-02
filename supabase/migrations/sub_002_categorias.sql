-- =====================================================================
-- Mayordiz Sublimación · 002 categorías que se pueden crear desde el panel
-- Ejecutar en Supabase > SQL Editor, después de sub_001.
-- Solo toca tablas de sublimación (sub_*). Se puede ejecutar de nuevo sin romper nada.
-- =====================================================================

create table if not exists public.sub_categories (
  slug       text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  name       text not null unique check (char_length(btrim(name)) between 1 and 40),
  color      text not null default '#5A5670' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Las 5 de siempre
insert into public.sub_categories (slug, name, color, sort_order) values
  ('camisetas',    'Camisetas',           '#0072AE', 1),
  ('pocillos',     'Pocillos',            '#D1006F', 2),
  ('rompecabezas', 'Rompecabezas',        '#7A5F00', 3),
  ('aluminio',     'Láminas de aluminio', '#5A5670', 4),
  ('relojes',      'Relojes',             '#0072AE', 5)
on conflict (slug) do nothing;

-- Los productos ya no tienen una lista fija: apuntan a esta tabla
alter table public.sub_products drop constraint if exists sub_products_category_check;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'sub_products_category_fkey') then
    alter table public.sub_products
      add constraint sub_products_category_fkey
      foreign key (category) references public.sub_categories (slug)
      on update cascade on delete restrict;
  end if;
end $$;

-- Permisos y RLS: todos leen; solo la administradora crea, cambia o borra
revoke all on public.sub_categories from anon, authenticated;
grant select on public.sub_categories to anon, authenticated;
grant insert, update, delete on public.sub_categories to authenticated;

alter table public.sub_categories enable row level security;

drop policy if exists sub_categories_public_read on public.sub_categories;
create policy sub_categories_public_read on public.sub_categories
  for select to anon, authenticated using (true);

drop policy if exists sub_categories_admin_insert on public.sub_categories;
create policy sub_categories_admin_insert on public.sub_categories
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists sub_categories_admin_update on public.sub_categories;
create policy sub_categories_admin_update on public.sub_categories
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists sub_categories_admin_delete on public.sub_categories;
create policy sub_categories_admin_delete on public.sub_categories
  for delete to authenticated using ((select public.is_admin()));
