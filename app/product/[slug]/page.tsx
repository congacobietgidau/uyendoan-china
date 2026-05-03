"use client";

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, getProductBySlug } from "@/data/products";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = React.use(params);
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [activeImage, setActiveImage] = React.useState(product.images[0]);

  const [selectedOptions, setSelectedOptions] = React.useState<
    Record<string, string>
  >(
    Object.fromEntries(
      product.optionGroups.map((group) => [
        group.key,
        group.values[0]?.id ?? "",
      ])
    )
  );

  const selectedPrices = product.optionGroups.flatMap((group) => {
    const selectedId = selectedOptions[group.key];
    const match = group.values.find((item) => item.id === selectedId);
    return match ? [match.price] : [];
  });

  const displayedPrice =
    selectedPrices.length > 0 ? Math.max(...selectedPrices) : product.basePrice;

  return (
    <div
      className="min-h-screen bg-white text-black"
      style={{ fontFamily: "'Be Vietnam Pro', Arial, sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&display=swap');`}</style>

      <header className="border-b border-black bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="text-2xl md:text-4xl font-black uppercase leading-none"
          >
            UYENDOAN CHINA
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold uppercase border border-black px-4 py-2 hover:bg-black hover:text-white transition"
          >
            Quay lại
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-start">
          <div>
            <div className="lg:hidden flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 mb-4">
              {product.images.map((image) => (
                <div
                  key={image}
                  className="min-w-full snap-center border border-black bg-neutral-100 aspect-[4/5] overflow-hidden"
                >
                  <img
                    src={image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>

            <div className="hidden lg:grid grid-cols-[96px_1fr] gap-4">
              <div className="flex flex-col gap-3">
                {product.images.map((image) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveImage(image)}
                    className={`border aspect-[4/5] overflow-hidden transition ${
                      activeImage === image
                        ? "border-black"
                        : "border-neutral-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>

              <div className="border border-black bg-neutral-100 aspect-[4/5] overflow-hidden">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-28">
            <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-neutral-500 mb-2">
              {product.category}
            </div>

            <h1 className="text-3xl md:text-5xl font-black uppercase leading-none mb-4">
              {product.name}
            </h1>

            <div className="text-2xl md:text-3xl font-black mb-5">
              {formatPrice(displayedPrice)}
            </div>

            <p className="text-base leading-7 text-neutral-700 mb-8">
              {product.shortDescription}
            </p>

            <div className="space-y-6 mb-8">
              {product.optionGroups.map((group) => (
                <div key={group.key}>
                  <div className="text-sm font-bold uppercase tracking-[0.12em] mb-3">
                    {group.label}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {group.values.map((value) => {
                      const isActive = selectedOptions[group.key] === value.id;

                      return (
                        <button
                          key={value.id}
                          type="button"
                          onClick={() =>
                            setSelectedOptions((prev) => ({
                              ...prev,
                              [group.key]: value.id,
                            }))
                          }
                          className="px-4 py-3 border text-sm font-semibold transition"
                          style={{
                            borderColor: "#111111",
                            background: isActive ? "#111111" : "#ffffff",
                            color: isActive ? "#ffffff" : "#111111",
                          }}
                        >
                          <span>{value.label}</span>
                          <span className="block text-[11px] opacity-80 mt-1">
                            {formatPrice(value.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 mb-8">
              <a
                href="https://zalo.me/0906516896"
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 bg-black text-white text-sm font-bold uppercase tracking-[0.12em]"
              >
                Nhắn Zalo
              </a>

              <a
                href="https://facebook.com/yourpage"
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 border border-black text-sm font-bold uppercase tracking-[0.12em]"
              >
                Nhắn Facebook
              </a>
            </div>

            <div className="border-t border-black pt-6">
              <div className="text-sm font-bold uppercase tracking-[0.12em] mb-3">
                Mô tả sản phẩm
              </div>

              <p className="text-base leading-7 text-neutral-700">
                {product.description}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}