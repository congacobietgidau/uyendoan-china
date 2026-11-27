export const categories = {
  boots: ["Boots", "Boots"],
  clothes: ["Quần áo", "Clothes"],
  heels: ["Giày cao gót", "Heels"],
  socks: ["Tất", "Socks"],
  accessories: ["Phụ kiện", "Accessories"],
  "best-seller": ["Bán chạy", "Best sellers"],
} as const;

export type Category = keyof typeof categories;
export type Product = {
  id: string | number;
  slug: string;
  name: string;
  name_en?: string | null;
  sku?: string | null;
  category: string | null;
  base_price: number | string | null;
  description: string | null;
  short_description: string | null;
  thumbnail_url: string | null;
  product_images: { image_url: string; sort_order: number | null }[] | null;
  heel_cm?: number | null;
  shaft?: string | null;
  sizes?: string | null;
  published?: boolean;
  revision?: number;
};

export const labels = { short: ["Boots ngắn", "Ankle boots"], tall: ["Boots dài", "Tall boots"], combat: ["Combat boots", "Combat boots"] } as const;
export const zalo = "https://zalo.me/0906516896";
export const facebook = "https://www.facebook.com/uyendoantaobao1688";

export const productFields = "id,slug,name,category,base_price,description,short_description,thumbnail_url,product_images(image_url,sort_order)";
export const productDetailFields = `${productFields},heel_cm,shaft,sizes`;
export const localizedProductFields = `${productDetailFields},name_en,sku`;

export function productName(product: Product, english: boolean) {
  return (english ? product.name_en?.trim() : null) || product.name;
}

export function searchable(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replaceAll("đ", "d");
}

export function slugify(value: string) {
  return searchable(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120).replace(/-$/, "");
}

export function priceLabel(price: Product["base_price"], english = false) {
  if (price === null || price === "" || !Number.isFinite(Number(price))) return english ? "Ask for price" : "Liên hệ báo giá";
  return new Intl.NumberFormat(english ? "en" : "vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(Number(price));
}

export function safeImage(value: string | null | undefined): value is string {
  if (!value) return false;
  if (/^\/catalog\/[a-z0-9-]+\.webp$/.test(value)) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function gallery(product: Product) {
  const images = [...(product.product_images ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  return Array.from(new Set([product.thumbnail_url, ...images.map((item) => item.image_url)].filter(safeImage)));
}

export function supportsShoeDetails(category: string | null) {
  return category !== "clothes" && category !== "socks" && category !== "accessories";
}

export function shoeDetails(product: Product) {
  if (!supportsShoeDetails(product.category)) return { heel: null, shaft: null };
  const name = searchable(product.name);
  const fallbackHeel = name.match(/(\d+(?:[.,]\d+)?)\s*cm\b/);
  const descriptor = `${name} ${searchable(product.slug).replace(/[-_]+/g, " ")}`;
  const shaft = product.shaft || (descriptor.includes("combat") ? "combat" :
    /\bboots? ngan\b/.test(descriptor) ? "short" : /\bboots? dai\b/.test(descriptor) ? "tall" : null);
  return { heel: product.heel_cm ?? (fallbackHeel ? Number(fallbackHeel[1].replace(",", ".")) : null), shaft };
}

export function productCategory(product: Product) {
  return product.category?.trim() ||
    (/\bboots?\b/.test(searchable(`${product.name} ${product.slug}`)) ? "boots" : null);
}

export function categoryLabel(category: string | null, english = false) {
  return category && Object.hasOwn(categories, category) ? categories[category as Category][Number(english)] : category || (english ? "Other" : "Khác");
}
