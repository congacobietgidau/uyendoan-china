begin;

-- Run on a staging database first. Existing products keep their IDs, URLs and visibility.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name text not null,
  category text,
  base_price numeric,
  thumbnail_url text,
  short_description text,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0
);

alter table public.products
  add column if not exists short_description text,
  add column if not exists description text,
  add column if not exists thumbnail_url text,
  add column if not exists heel_cm numeric(4, 1),
  add column if not exists shaft text,
  add column if not exists sizes text,
  add column if not exists name_en text,
  add column if not exists sku text,
  add column if not exists revision integer not null default 1,
  alter column base_price drop not null;

-- Keep the old visibility when adding the column for the first time.
do $$
begin
  if not exists (select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'published')
  then
    alter table public.products add column published boolean not null default true;
    if exists (select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'products' and column_name = 'is_active')
    then
      update public.products set published = false where is_active = false;
    end if;
  end if;
end;
$$;

create unique index if not exists catalog_products_slug_unique on public.products(slug);
create unique index if not exists catalog_products_sku_unique on public.products(sku) where sku is not null;
create index if not exists catalog_product_images_product_id on public.product_images(product_id);

create table if not exists public.catalog_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.catalog_admins enable row level security;
revoke all on public.catalog_admins from public, anon, authenticated;

create or replace function public.catalog_is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.catalog_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.catalog_is_admin() from public, anon, authenticated;
grant execute on function public.catalog_is_admin() to authenticated;

alter table public.products enable row level security;
alter table public.product_images enable row level security;

-- Earlier versions may grant writes to everyone. Replace policies on these two catalog tables.
do $$
declare p record;
begin
  for p in select tablename, policyname from pg_policies
    where schemaname = 'public' and tablename in ('products', 'product_images')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end;
$$;

revoke all on public.products, public.product_images from public, anon, authenticated;
grant select on public.products, public.product_images to anon, authenticated;

create policy catalog_public_products on public.products
  for select to anon, authenticated using (published);
create policy catalog_admin_products on public.products
  for select to authenticated using ((select public.catalog_is_admin()));
create policy catalog_read_images on public.product_images
  for select to anon, authenticated using (
    exists (select 1 from public.products where products.id = product_images.product_id)
  );

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists catalog_storage_anon_read_guard on storage.objects;
drop policy if exists catalog_storage_auth_read_guard on storage.objects;
drop policy if exists catalog_storage_anon_guard on storage.objects;
drop policy if exists catalog_storage_admin_guard on storage.objects;
drop policy if exists catalog_storage_admin_write on storage.objects;

-- Restrictive policies override earlier permissive policies for this bucket only.
-- Storage public URLs serve the image bytes. Listing the bucket is admin-only.
create policy catalog_storage_anon_guard on storage.objects
  as restrictive for all to anon
  using (bucket_id <> 'product-images') with check (bucket_id <> 'product-images');
create policy catalog_storage_admin_guard on storage.objects
  as restrictive for all to authenticated
  using (bucket_id <> 'product-images' or (select public.catalog_is_admin()))
  with check (bucket_id <> 'product-images' or (
    (select public.catalog_is_admin()) and
    name ~ '^catalog/[0-9a-f-]{36}[.]webp$' and metadata->>'mimetype' = 'image/webp'
  ));
create policy catalog_storage_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'product-images' and (select public.catalog_is_admin()))
  with check (bucket_id = 'product-images' and (select public.catalog_is_admin()));

create or replace function public.catalog_save_product(input jsonb)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  target_id public.products.id%type;
  old_slug text;
  old_category text;
  keep_existing_without_images boolean := false;
  requested_slug text := btrim(input->>'slug');
  requested_category text := nullif(btrim(input->>'category'), '');
  product_name text := btrim(input->>'name');
  english_name text := nullif(btrim(input->>'name_en'), '');
  requested_sku text := nullif(upper(btrim(input->>'sku')), '');
  price numeric := (input->>'base_price')::numeric;
  heel numeric := (input->>'heel_cm')::numeric;
  visible boolean := coalesce((input->>'published')::boolean, false);
  urls jsonb := input->'images';
  expected_revision integer := (input->>'revision')::integer;
begin
  if not public.catalog_is_admin() then
    raise exception using errcode = '42501', message = 'Catalog admin required';
  end if;

  if input->>'id' is not null then
    target_id := input->>'id';
    select slug, category, published and nullif(btrim(thumbnail_url), '') is null
      and not exists (select 1 from public.product_images where product_id = target_id)
    into old_slug, old_category, keep_existing_without_images
    from public.products where id = target_id;
  end if;

  if product_name is null or char_length(product_name) not between 1 and 160
    or char_length(english_name) > 160
    or (requested_sku is not null and requested_sku !~ '^[A-Z0-9][A-Z0-9_-]{0,39}$')
    or requested_slug is null or char_length(requested_slug) not between 1 and 120
    or (requested_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' and requested_slug is distinct from old_slug)
    or (coalesce(requested_category, '') not in ('boots', 'clothes', 'heels', 'socks', 'accessories', 'best-seller')
        and requested_category is distinct from old_category)
    or (price is not null and (price not between 0 and 999999999 or price <> trunc(price)))
    or (heel is not null and (heel <= 0 or heel > 30 or heel <> round(heel, 1)))
    or coalesce(input->>'shaft', '') not in ('', 'short', 'tall', 'combat')
    or char_length(coalesce(input->>'sizes', '')) > 180
    or char_length(coalesce(input->>'short_description', '')) > 300
    or char_length(coalesce(input->>'description', '')) > 8000
    or jsonb_typeof(urls) is distinct from 'array'
  then raise exception using errcode = '22023', message = 'Invalid product data';
  end if;

  if jsonb_array_length(urls) > 12
    or (visible and jsonb_array_length(urls) = 0 and not coalesce(keep_existing_without_images, false))
    or exists (select 1 from jsonb_array_elements(urls) as photo(value)
      where jsonb_typeof(value) <> 'string'
         or char_length(value #>> '{}') > 2048
         or (value #>> '{}') !~ '^(https://[^[:space:]]+|/catalog/[a-z0-9-]+[.]webp)$')
    or (select count(distinct value) from jsonb_array_elements_text(urls) as photo(value)) <> jsonb_array_length(urls)
  then raise exception using errcode = '22023', message = 'Invalid product images';
  end if;

  if target_id is null then
    insert into public.products
      (name, name_en, sku, slug, category, base_price, thumbnail_url, short_description, description, heel_cm, shaft, sizes, published)
    values (product_name, english_name, requested_sku, requested_slug, requested_category, price, coalesce(urls->>0, ''),
      nullif(input->>'short_description', ''), nullif(input->>'description', ''), heel,
      nullif(input->>'shaft', ''), nullif(input->>'sizes', ''), visible)
    returning id into target_id;
  else
    update public.products set name = product_name, slug = requested_slug, category = requested_category,
      name_en = case when input ? 'name_en' then english_name else name_en end,
      sku = case when input ? 'sku' then requested_sku else sku end,
      base_price = price, thumbnail_url = coalesce(urls->>0, ''),
      short_description = nullif(input->>'short_description', ''), description = nullif(input->>'description', ''),
      heel_cm = heel, shaft = nullif(input->>'shaft', ''), sizes = nullif(input->>'sizes', ''), published = visible,
      revision = revision + 1
    where id = target_id and revision = expected_revision;
    if not found then
      raise exception using errcode = '40001', message = 'Product changed or no longer exists';
    end if;
  end if;

  -- Keep existing rows when only price or product text changes.
  if (select coalesce(jsonb_agg(image_url order by sort_order, image_url), '[]'::jsonb)
      from public.product_images where product_id = target_id) is distinct from urls then
    delete from public.product_images where product_id = target_id;
    insert into public.product_images (product_id, image_url, sort_order)
      select target_id, photo.url, (photo.ordinal - 1)::integer
      from jsonb_array_elements_text(urls) with ordinality as photo(url, ordinal);
  end if;

  return target_id::text;
end;
$$;

revoke all on function public.catalog_save_product(jsonb) from public, anon, authenticated;
grant execute on function public.catalog_save_product(jsonb) to authenticated;

commit;
