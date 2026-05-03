export type ProductVariant = {
  id: string;
  label: string;
  price: number;
};

export type ProductOptionGroup = {
  key: string;
  label: string;
  values: ProductVariant[];
};

export type ProductItem = {
  id: number;
  slug: string;
  name: string;
  badge: string;
  category: string;
  basePrice: number;
  thumbnail: string;
  images: string[];
  shortDescription: string;
  description: string;
  optionGroups: ProductOptionGroup[];
};

export const products: ProductItem[] = [
  {
    id: 1,
    slug: "boots-ngan-15cm",
    name: "Boots ngắn 15cm",
    badge: "BEST SELLER",
    category: "Boots ngắn",
    basePrice: 1290000,
    thumbnail: "/products/boots-ngan-15cm-1.jpg",
    images: [
      "/products/boots-ngan-15cm-1.jpg",
      "/products/boots-ngan-15cm-2.jpg",
      "/products/boots-ngan-15cm-3.jpg",
      "/products/boots-ngan-15cm-4.jpg",
    ],
    shortDescription:
      "Mẫu boots ngắn 15cm với nhiều lựa chọn đế và phong cách hiện đại.",
    description:
      "Thiết kế boots ngắn 15cm phù hợp phong cách thời trang nữ hiện đại. Có nhiều lựa chọn đế khác nhau để báo giá và trưng bày sản phẩm.",
    optionGroups: [
      {
        key: "sole",
        label: "Loại đế",
        values: [
          { id: "1tang-a", label: "1 tầng loại A", price: 1290000 },
          { id: "1tang-b", label: "1 tầng loại B", price: 1350000 },
          { id: "2tang", label: "2 tầng", price: 1390000 },
          { id: "3tang", label: "3 tầng", price: 1450000 },
        ],
      },
    ],
  },
];

export function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN").format(price) + "đ";
}

export function getProductBySlug(slug: string) {
  return products.find((item) => item.slug === slug);
}