import type { Product } from "@/lib/catalog";

const examples = [
  ["boots-ngan-15cm", "Boots ngắn 15 cm · Đế 2 tầng", ["boots-ngan-15cm-2tang-1", "boots-ngan-15cm-2tang-2"]],
  ["boots-dai-15cm-den", "Boots dài 15 cm · Đen bóng", ["boot-dai-15cm-2tang"]],
  ["boots-dai-15cm-bac", "Boots dài 15 cm · Bạc", ["boots-dai-15cm-1tang-a"]],
  ["boots-dai-20cm-hong", "Boots dài 20 cm · Hồng", ["boots-dai-20cm-gottru"]],
  ["boots-dai-15cm-do", "Boots dài 15 cm · Đỏ", ["boots-dai-15cm-1tang-loaib"]],
  ["boots-dai-18cm", "Boots dài 18 cm · Bạc", ["boots-dai-18cm-3loai"]],
] as const;

export const demoProducts: Product[] = examples.map(([slug, name, images], i) => ({
  id: i + 1, slug, name, category: "boots", base_price: null, thumbnail_url: null,
  description: null, short_description: null,
  product_images: images.map((image, index) => ({ image_url: `/catalog/${image}.webp`, sort_order: index })),
}));
