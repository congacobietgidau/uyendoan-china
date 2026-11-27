import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const owner = "11111111-1111-4111-8111-111111111111";
const outsider = "22222222-2222-4222-8222-222222222222";
await db.exec(`
create role anon;
create role authenticated;
create schema auth;
create schema storage;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  \$\$select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid\$\$;
create table storage.buckets (id text primary key, name text, public boolean);
create table storage.objects (name text, bucket_id text, metadata jsonb, primary key (bucket_id,name));
alter table storage.objects enable row level security;
grant usage on schema storage, auth to anon, authenticated;
grant select,insert,update,delete on storage.objects to anon, authenticated;
create policy legacy_storage on storage.objects for all to public using (true) with check (true);
insert into auth.users values ('${owner}'), ('${outsider}');
create table public.products (
  id bigint generated always as identity primary key, slug text not null,
  name text not null, category text, base_price numeric not null,
  thumbnail_url text not null, short_description text, description text, is_active boolean,
  created_at timestamptz not null default now()
);
create table public.product_images (
  id bigint generated always as identity primary key, product_id bigint not null references products,
  image_url text not null, sort_order integer not null
);
alter table products enable row level security;
create policy legacy_catalog on products for all to public using (true) with check (true);
insert into products(slug,name,category,base_price,thumbnail_url) values
 ('mau-cu', 'Mẫu cũ', 'legacy', 1230000, 'https://example.com/legacy.jpg');
insert into product_images(product_id,image_url,sort_order) values (1,'https://example.com/legacy.jpg',0);
insert into products(slug,name,base_price,thumbnail_url,is_active) values
 ('legacy-no-image','Legacy with no image',100000,'',true),
 ('legacy-hidden','Legacy hidden',100000,'',false);
`);
const migration = await readFile(new URL("../supabase/catalog.sql", import.meta.url), "utf8");
await db.exec(migration);
await db.exec(migration);
await db.query("insert into public.catalog_admins values ($1)", [owner]);
async function identity(role, user = "") {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user]);
  await db.exec(`set role ${role}`);
}
async function query(sql, values = []) { return (await db.query(sql, values)).rows; }
const save = (data) => query("select public.catalog_save_product($1::jsonb) as id", [JSON.stringify(data)]);
const pic = "/catalog/boot-dai-15cm-2tang.webp";
const pic2 = "/catalog/boots-ngan-15cm-2tang-2.webp";
const draft = { name: "Boots thử", name_en: "Sample Tall Boots", sku: " l15b2 ", slug: "boots-thu", base_price: 1500000, category: "boots", heel_cm: 15, shaft:"tall", sizes:"EU 36–40", published: false, images: [pic, pic2] };
const imageInsert = "insert into storage.objects values ($1,$2,$3::jsonb)";
const object = ["catalog/11111111-1111-4111-8111-111111111111.webp", "product-images", JSON.stringify({mimetype:"image/webp"})];

await identity("anon");
assert.deepEqual(await query("select slug,published from products order by id"), [
  {slug:"mau-cu",published:true}, {slug:"legacy-no-image",published:true},
]);
await assert.rejects(save(draft), {code:"42501"});
await assert.rejects(query(imageInsert, object), {code:"42501"});
await query(imageInsert, ["unrelated.jpg","another-bucket","{}"]);

await identity("authenticated", outsider);
assert.deepEqual(await query("select public.catalog_is_admin() as allowed"), [{allowed:false}]);
await assert.rejects(save(draft), {code:"42501"});
await assert.rejects(query(imageInsert, object), {code:"42501"});
await assert.rejects(query("update products set base_price = 1"), {code:"42501"});

await identity("authenticated", owner);
assert.deepEqual(await query("select public.catalog_is_admin() as allowed"), [{allowed:true}]);
await query(imageInsert, object);
await assert.rejects(query(imageInsert, [object[0].replace("1111.webp","2222.webp"), object[1], '{"mimetype":"image/svg+xml"}']), {code:"42501"});
const [{id}] = await save(draft);
assert.deepEqual(await query("select name_en,sku from products where id = $1",[id]), [{name_en:"Sample Tall Boots",sku:"L15B2"}]);
await assert.rejects(save({ ...draft, sku:"L15B2", slug:"boots-trung-ma" }), {code:"23505"});
await assert.rejects(save({ ...draft, sku:"L15 B2", slug:"boots-ma-sai" }), {code:"22023"});
await assert.rejects(save({ ...draft, name_en:"A".repeat(161), slug:"boots-ten-dai" }), {code:"22023"});
const [{id: clothesId}] = await save({ ...draft, slug:"ao-tap", name:"Áo tập", name_en: "Training Top", sku:"AT01", category:"clothes", images:[] });
assert.deepEqual(await query("select category from products where id = $1",[clothesId]), [{category:"clothes"}]);
assert.equal((await query("select count(*)::int as n from product_images where product_id=$1",[id]))[0].n, 2);
await assert.rejects(save({ ...draft, id, revision:1, images: [pic, pic] }), {code:"22023"});
await assert.rejects(save({ ...draft, id, revision:1, base_price:-1 }), {code:"22023"});
await assert.rejects(save({ ...draft, slug:"mau-cu" }), {code:"23505"});
await assert.rejects(save({ ...draft, published:true, images:[] }), {code:"22023"});

await identity("anon");
assert.equal((await query("select slug from products where id = $1",[id])).length, 0);
assert.equal((await query("select image_url from product_images where product_id = $1",[id])).length, 0);
assert.deepEqual(await query("select bucket_id from storage.objects"), [{bucket_id:"another-bucket"}]);

await identity("authenticated", owner);
await save({ ...draft, id, revision:1, published:true, base_price:1990000, images:[pic2,pic] });
await assert.rejects(save({ ...draft, id, revision:1, base_price:1 }), {code:"40001"});
const before = await query("select id from product_images where product_id = $1 order by sort_order",[id]);
await save({ ...draft, name_en:undefined, sku:undefined, id, revision:2, published:true, base_price:1990000, images:[pic2,pic] });
assert.deepEqual(await query("select id from product_images where product_id = $1 order by sort_order",[id]), before);
assert.deepEqual(await query("select name_en,sku from products where id = $1",[id]), [{name_en:"Sample Tall Boots",sku:"L15B2"}]);
await save({ id:"1", revision:1, name:"Mẫu cũ", slug:"mau-cu", category:"legacy", base_price:null, images:["https://example.com/legacy.jpg"], published:true });
await save({ id:"2", revision:1, name:"Legacy with no image", slug:"legacy-no-image", base_price:150000, images:[], published:true });
await assert.rejects(save({ id:"3", revision:1, name:"Legacy hidden", slug:"legacy-hidden", base_price:150000, images:[], published:true }), {code:"22023"});

await identity("anon");
assert.deepEqual(await query("select base_price::text,thumbnail_url,revision from products where id = $1",[id]), [{base_price:"1990000",thumbnail_url:pic2,revision:3}]);
assert.deepEqual(await query("select base_price,thumbnail_url from products where id = 1"), [{base_price:null,thumbnail_url:"https://example.com/legacy.jpg"}]);
assert.deepEqual(await query("select base_price::text from products where id = 2"), [{base_price:"150000"}]);
assert.deepEqual(await query("select image_url from product_images where product_id = $1 order by sort_order",[id]), [{image_url:pic2},{image_url:pic}]);

await identity("authenticated", owner);
await save({ ...draft, id, revision:3, published:false });
await identity("anon");
assert.equal((await query("select slug from products where id = $1",[id])).length, 0);
await db.close();
console.log("Migration applied twice. Legacy IDs, read permissions, admin writes, image ordering, duplicate and stale edits, price changes and unpublishing passed.");
