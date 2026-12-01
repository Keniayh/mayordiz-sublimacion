-- =====================================================================
-- Mayordiz Sublimación · 001 tablas, seguridad (RLS) y fotos
-- Ejecutar en Supabase > SQL Editor del MISMO proyecto de la tienda de pijamas.
-- Solo CREA cosas nuevas con prefijo «sub_» y el bucket «sub-photos»:
-- no modifica ni borra las tablas, políticas ni fotos de la tienda de pijamas.
-- Se puede ejecutar de nuevo sin romper nada.
-- Reutiliza public.is_admin() (la misma administradora de pijamas) y
-- public.guard_slug_and_touch(), que ya existen por la migración 001 de pijamas.
-- =====================================================================

-- ---------- Productos de sublimación ----------
create table if not exists public.sub_products (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name            text not null check (char_length(btrim(name)) between 1 and 90),
  category        text not null check (category in ('camisetas', 'pocillos', 'rompecabezas', 'aluminio', 'relojes')),
  description     text check (description is null or char_length(description) <= 600),
  price           integer check (price is null or price >= 0),            -- pesos; null = «Consultar precio»
  wholesale_price integer check (wholesale_price is null or wholesale_price >= 0),
  wholesale_from  text check (wholesale_from is null or char_length(wholesale_from) <= 40),
  size            text check (size is null or char_length(size) <= 60),
  material        text check (material is null or char_length(material) <= 60),
  lead_time       text check (lead_time is null or char_length(lead_time) <= 60),
  model           text not null default 'ninguno'
                  check (model in ('camiseta', 'pocillo', 'rompecabezas', 'aluminio', 'led', 'pared', 'ninguno')),
  status          text not null default 'published' check (status in ('published', 'hidden')),
  availability    text not null default 'available' check (availability in ('available', 'sold_out')),
  is_featured     boolean not null default false,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists sub_products_public_idx on public.sub_products (status, is_featured desc, sort_order);

-- ---------- Fotos ----------
create table if not exists public.sub_product_images (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.sub_products (id) on delete cascade,
  storage_path text not null unique check (char_length(storage_path) <= 300),
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists sub_product_images_product_idx on public.sub_product_images (product_id, sort_order);

-- ---------- Slug inmutable y fecha de actualización ----------
drop trigger if exists sub_products_guard on public.sub_products;
create trigger sub_products_guard before update on public.sub_products
  for each row execute function public.guard_slug_and_touch();

-- ---------- Permisos de tabla ----------
revoke all on public.sub_products, public.sub_product_images from anon, authenticated;
grant select on public.sub_products, public.sub_product_images to anon, authenticated;
grant insert, update, delete on public.sub_products, public.sub_product_images to authenticated;

-- ---------- RLS: el público solo lee lo publicado; solo la administradora escribe ----------
alter table public.sub_products       enable row level security;
alter table public.sub_product_images enable row level security;

drop policy if exists sub_products_public_read on public.sub_products;
create policy sub_products_public_read on public.sub_products
  for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists sub_products_admin_insert on public.sub_products;
create policy sub_products_admin_insert on public.sub_products
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists sub_products_admin_update on public.sub_products;
create policy sub_products_admin_update on public.sub_products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists sub_products_admin_delete on public.sub_products;
create policy sub_products_admin_delete on public.sub_products
  for delete to authenticated using ((select public.is_admin()));

drop policy if exists sub_product_images_public_read on public.sub_product_images;
create policy sub_product_images_public_read on public.sub_product_images
  for select to anon, authenticated
  using (
    exists (select 1 from public.sub_products p where p.id = product_id and p.status = 'published')
    or (select public.is_admin())
  );

drop policy if exists sub_product_images_admin_insert on public.sub_product_images;
create policy sub_product_images_admin_insert on public.sub_product_images
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists sub_product_images_admin_update on public.sub_product_images;
create policy sub_product_images_admin_update on public.sub_product_images
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists sub_product_images_admin_delete on public.sub_product_images;
create policy sub_product_images_admin_delete on public.sub_product_images
  for delete to authenticated using ((select public.is_admin()));

-- ---------- Bucket de fotos de sublimación ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sub-photos', 'sub-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "sublimacion fotos admin select" on storage.objects;
create policy "sublimacion fotos admin select" on storage.objects
  for select to authenticated
  using (bucket_id = 'sub-photos' and (select public.is_admin()));

drop policy if exists "sublimacion fotos admin insert" on storage.objects;
create policy "sublimacion fotos admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'sub-photos' and (select public.is_admin()));

drop policy if exists "sublimacion fotos admin update" on storage.objects;
create policy "sublimacion fotos admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'sub-photos' and (select public.is_admin()))
  with check (bucket_id = 'sub-photos' and (select public.is_admin()));

drop policy if exists "sublimacion fotos admin delete" on storage.objects;
create policy "sublimacion fotos admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'sub-photos' and (select public.is_admin()));
