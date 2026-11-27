import "server-only";
import { demoProducts } from "@/data/products";
import { localizedProductFields, productDetailFields, productFields, type Product } from "./catalog";
import { publicDb } from "./supabase";

const demo = process.env.CATALOG_DEMO === "1" ||
  (process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_SUPABASE_URL);

export async function readCatalog(slug?: string) {
  if (demo) return { products: demoProducts.filter((p) => !slug || p.slug === slug), demo: true, error: false };
  const db = publicDb();
  if (!db) return { products: [], demo: false, error: true };
  try {
    const query = (select: string) => {
      const list = db.from("products").select(select).order("created_at", { ascending: false }).order("id");
      return slug ? list.eq("slug", slug).limit(1) : list;
    }
    let products: Product[] = [];
    const fieldSets = [localizedProductFields, productDetailFields, productFields];
    let selection = 0;
    // Supabase applies a per-request row cap. Page through larger catalogs.
    for (let offset = 0; ; offset += 200) {
      let result = await query(fieldSets[selection]).range(offset, offset + 199);
      while (offset === 0 && result.error?.code === "42703" && selection < fieldSets.length - 1) {
        result = await query(fieldSets[++selection]).range(0, 199);
      }
      if (result.error) throw result.error;
      products = products.concat((result.data ?? []) as unknown as Product[]);
      if (slug || (result.data?.length ?? 0) < 200) break;
    }
    return { products, demo: false, error: false };
  } catch (error) {
    console.error("Catalog read failed", error);
    return { products: [], demo: false, error: true };
  }
}
