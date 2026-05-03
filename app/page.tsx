"use client";

import React from "react";
import Link from "next/link";
import { products, formatPrice } from "@/data/products";

export default function Page() {
  const [activeSlide, setActiveSlide] = React.useState(0);
  const [language, setLanguage] = React.useState<"vi" | "en">("vi");

  const theme = {
    brand: "UYENDOAN CHINA",
    fontFamily: "'Be Vietnam Pro', Arial, Helvetica, sans-serif",
    colors: {
      bg: "#ffffff",
      text: "#111111",
      muted: "#6b7280",
      border: "#111111",
      accent: "#111111",
      accentText: "#ffffff",
      panel: "#f7f7f7",
      overlay: "rgba(0,0,0,0.28)",
    },
  };

  const contactLinks = {
    zalo: "https://zalo.me/0906516896",
    facebook: "https://facebook.com/yourpage",
    instagram: "https://instagram.com/yourshop",
  };

  const content = {
    vi: {
      nav: {
        bestSeller: "BEST SELLER",
        boots: "BOOTS",
        heels: "GIÀY CAO GÓT",
        socks: "TẤT",
        accessories: "PHỤ KIỆN",
        contact: "LIÊN HỆ",
      },
      topbar: {
        subtitle: "Website thời trang nữ",
        order: "Đặt hàng qua Zalo / Facebook",
      },
      buttons: {
        shop: "XEM SẢN PHẨM",
        contact: "LIÊN HỆ NGAY",
        zalo: "Zalo",
        facebook: "Facebook",
        instagram: "Instagram",
      },
      hero: [
        {
          tag: "MỚI",
          title: "HÀNG MỚI VỀ",
          subtitle: "Các thiết kế thời trang nữ hiện đại, tinh tế và nổi bật.",
          image: "/hero/hero-1.jpg",
        },
        {
          tag: "BEST SELLER",
          title: "SẢN PHẨM BÁN CHẠY",
          subtitle: "Những mẫu boots và phụ kiện đang được yêu thích.",
          image: "/hero/hero-2.jpg",
        },
        {
          tag: "BOOTS",
          title: "BOOTS COLLECTION",
          subtitle: "Phong cách mạnh mẽ, hiện đại và đậm chất thời trang.",
          image: "/hero/hero-3.jpg",
        },
      ],
      sections: {
        catalog: "DANH MỤC",
        trending: "SẢN PHẨM NỔI BẬT",
        contact: "LIÊN HỆ",
        contactTitle: "Sẵn sàng đặt hàng?",
        contactText:
          "Khách hàng có thể nhắn trực tiếp để hỏi size, tồn kho, giá và vận chuyển.",
      },
      miniCards: ["MỚI", "BEST SELLER", "BOOTS", "PHỤ KIỆN"],
    },
    en: {
      nav: {
        bestSeller: "BEST SELLER",
        boots: "BOOTS",
        heels: "HEELS",
        socks: "SOCKS",
        accessories: "ACCESSORIES",
        contact: "CONTACT",
      },
      topbar: {
        subtitle: "Women fashion storefront",
        order: "Order via Zalo / Facebook",
      },
      buttons: {
        shop: "SHOP THE EDIT",
        contact: "CONTACT NOW",
        zalo: "Zalo",
        facebook: "Facebook",
        instagram: "Instagram",
      },
      hero: [
        {
          tag: "NEW",
          title: "NEW ARRIVALS",
          subtitle: "Editorial silhouettes for modern women fashion.",
          image: "/hero/hero-1.jpg",
        },
        {
          tag: "BEST SELLER",
          title: "BEST SELLERS",
          subtitle: "Trending boots and accessories with a bold seasonal mood.",
          image: "/hero/hero-2.jpg",
        },
        {
          tag: "BOOTS",
          title: "BOOTS COLLECTION",
          subtitle: "Sharp styling, clean display, premium fashion storefront feel.",
          image: "/hero/hero-3.jpg",
        },
      ],
      sections: {
        catalog: "CATALOG",
        trending: "TRENDING NOW",
        contact: "CONTACT",
        contactTitle: "Ready to order?",
        contactText:
          "Customers can message you directly for stock, price, size and shipping confirmation.",
      },
      miniCards: ["NEW", "BEST SELLER", "BOOTS", "ACCESSORIES"],
    },
  } as const;

  const t = content[language];
  const heroSlides = t.hero;

  const navItems = [
    { label: t.nav.bestSeller, link: "#catalog" },
    {
      label: t.nav.boots,
      children: [
        {
          label: "Boots ngắn",
          children: [
            { label: "12cm" },
            {
              label: "15cm",
              children: ["1 tầng loại A", "1 tầng loại B", "2 tầng", "3 tầng"],
            },
          ],
        },
        {
          label: "Boots dài",
          children: [
            { label: "10cm" },
            { label: "12cm" },
            {
              label: "15cm",
              children: [
                "Đế 2 tầng",
                "Đế 1 tầng loại A",
                "Đế 1 tầng loại B",
                "Đế 1 tầng loại C",
              ],
            },
            { label: "18cm" },
            { label: "20cm" },
          ],
        },
        { label: "Combat boots" },
      ],
    },
    { label: t.nav.heels, link: "#catalog" },
    { label: t.nav.socks, link: "#catalog" },
    { label: t.nav.accessories, link: "#catalog" },
    { label: t.nav.contact, link: "#contact" },
  ];

  const featuredCards = [
    { title: t.miniCards[0], image: "/products/boots-ngan-15cm-1.jpg" },
    { title: t.miniCards[1], image: "/products/boots-dai-15cm-1.jpg" },
    { title: t.miniCards[2], image: "/products/combat-boots-1.jpg" },
    { title: t.miniCards[3], image: "/products/boots-ngan-15cm-2.jpg" },
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <div
      className="min-h-screen"
      style={{
        background: theme.colors.bg,
        color: theme.colors.text,
        fontFamily: theme.fontFamily,
      }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&display=swap'); html { scroll-behavior: smooth; }`}</style>

      <div className="border-b" style={{ borderColor: theme.colors.border }}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4 overflow-x-auto whitespace-nowrap text-[11px] md:text-xs font-bold tracking-[0.12em] uppercase">
          <span>{theme.brand}</span>
          <span>{t.topbar.subtitle}</span>
          <span>{t.topbar.order}</span>
        </div>
      </div>

      <header
        className="sticky top-0 z-50 bg-white border-b"
        style={{ borderColor: theme.colors.border }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="min-h-[88px] md:min-h-[96px] py-3 flex items-center justify-between gap-6">
            <a
              href="#home"
              className="text-2xl md:text-[42px] font-black uppercase leading-[0.95] shrink-0"
              style={{ letterSpacing: "-0.03em" }}
            >
              {theme.brand}
            </a>

            <nav className="hidden xl:flex items-center gap-3">
              {navItems.map((item) => (
                <div key={item.label} className="relative group">
                  <a
                    href={item.link || "#catalog"}
                    className="min-w-[98px] min-h-[46px] px-4 py-2 flex items-center justify-center text-center text-[11px] font-bold uppercase leading-[1.18] border transition hover:bg-black hover:text-white"
                    style={{
                      borderColor: theme.colors.border,
                      letterSpacing: "0.055em",
                    }}
                  >
                    {item.label}
                  </a>

                  {"children" in item && item.children && (
                    <div className="absolute left-0 top-full pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition z-50">
                      <div className="w-[720px] bg-white border border-black shadow-xl p-6 grid grid-cols-3 gap-6">
                        {item.children.map((level1) => (
                          <div key={level1.label}>
                            <div className="text-sm font-black uppercase mb-3 border-b border-black pb-2">
                              {level1.label}
                            </div>

                            {"children" in level1 && level1.children && (
                              <div className="space-y-3">
                                {level1.children.map((level2) => (
                                  <div key={level2.label}>
                                    <a
                                      href="#catalog"
                                      className="text-sm font-bold hover:underline"
                                    >
                                      {level2.label}
                                    </a>

                                    {"children" in level2 && level2.children && (
                                      <div className="mt-2 ml-3 flex flex-col gap-1">
                                        {level2.children.map((level3) => (
                                          <a
                                            key={level3}
                                            href="#catalog"
                                            className="text-xs text-neutral-600 hover:text-black hover:underline"
                                          >
                                            {level3}
                                          </a>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLanguage("vi")}
                className="px-3 py-2 text-[11px] font-bold uppercase border"
                style={{
                  borderColor: theme.colors.border,
                  background:
                    language === "vi" ? theme.colors.accent : theme.colors.bg,
                  color:
                    language === "vi"
                      ? theme.colors.accentText
                      : theme.colors.text,
                }}
              >
                VI
              </button>

              <button
                type="button"
                onClick={() => setLanguage("en")}
                className="px-3 py-2 text-[11px] font-bold uppercase border"
                style={{
                  borderColor: theme.colors.border,
                  background:
                    language === "en" ? theme.colors.accent : theme.colors.bg,
                  color:
                    language === "en"
                      ? theme.colors.accentText
                      : theme.colors.text,
                }}
              >
                EN
              </button>

              <a
                href={contactLinks.zalo}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 text-[11px] font-bold uppercase border"
                style={{ borderColor: theme.colors.border }}
              >
                {t.buttons.zalo}
              </a>

              <a
                href={contactLinks.facebook}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 text-[11px] font-bold uppercase"
                style={{
                  background: theme.colors.accent,
                  color: theme.colors.accentText,
                }}
              >
                {t.buttons.facebook}
              </a>
            </div>
          </div>
        </div>
      </header>

      <main id="home">
        <section className="relative border-b" style={{ borderColor: theme.colors.border }}>
          <div className="relative min-h-[560px] md:min-h-[760px] overflow-hidden">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.title}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  index === activeSlide
                    ? "opacity-100"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: theme.colors.overlay }}
                />
              </div>
            ))}

            <div className="absolute inset-0 max-w-7xl mx-auto px-4 md:px-6 flex items-end pb-10 md:pb-16">
              <div className="max-w-xl">
                <div className="text-[11px] md:text-xs font-bold tracking-[0.18em] uppercase mb-3 text-white">
                  {theme.brand} / {heroSlides[activeSlide].tag}
                </div>

                <h1 className="text-4xl md:text-7xl font-black uppercase leading-none mb-4 text-white drop-shadow-sm">
                  {heroSlides[activeSlide].title}
                </h1>

                <p className="text-sm md:text-base leading-7 mb-6 max-w-lg text-white/90">
                  {heroSlides[activeSlide].subtitle}
                </p>

                <div className="flex flex-wrap gap-3 mb-6">
                  <a
                    href="#catalog"
                    className="px-5 py-3 text-xs font-bold tracking-[0.12em] uppercase"
                    style={{
                      background: theme.colors.accent,
                      color: theme.colors.accentText,
                    }}
                  >
                    {t.buttons.shop}
                  </a>

                  <a
                    href="#contact"
                    className="px-5 py-3 text-xs font-bold tracking-[0.12em] uppercase border-2 bg-white"
                    style={{
                      borderColor: theme.colors.border,
                      color: theme.colors.text,
                    }}
                  >
                    {t.buttons.contact}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 -mt-8 md:-mt-10 mb-8">
          <div className="bg-white border border-black px-5 md:px-7 py-5 grid md:grid-cols-[1.1fr_1fr_0.8fr] gap-4 items-center shadow-lg">
            <div>
              <div className="text-lg md:text-xl font-black uppercase">
                Uyendoan China
              </div>
              <div className="text-sm text-neutral-600">
                Nhập hàng Trung Quốc có VAT
              </div>
            </div>

            <div className="text-sm font-semibold text-neutral-700">
              Kho: Lạng Sơn · Hà Nội · Đà Nẵng
            </div>

            <a
              href="tel:0906516896"
              className="text-sm md:text-base font-black underline underline-offset-4"
            >
              0906 516 896
            </a>
          </div>
        </section>

        <section
          className="grid grid-cols-2 lg:grid-cols-4 border-y"
          style={{ borderColor: theme.colors.border }}
        >
          {featuredCards.map((item, index) => (
            <a
              key={item.title}
              href="#catalog"
              className={`relative min-h-[220px] md:min-h-[320px] ${
                index !== featuredCards.length - 1 ? "border-r" : ""
              }`}
              style={{ borderColor: theme.colors.border }}
            >
              <img
                src={item.image}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{ background: "rgba(0,0,0,0.15)" }}
              />
              <div
                className="absolute left-4 bottom-4 bg-white border px-3 py-2"
                style={{ borderColor: theme.colors.border }}
              >
                <span className="text-xs md:text-sm font-black uppercase tracking-[0.12em]">
                  {item.title}
                </span>
              </div>
            </a>
          ))}
        </section>

        <section id="catalog" className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] font-bold tracking-[0.18em] uppercase mb-2">
                {t.sections.catalog}
              </div>
              <h2 className="text-3xl md:text-5xl font-black uppercase">
                {t.sections.trending}
              </h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                className="group block"
              >
                <article>
                  <div
                    className="relative overflow-hidden border-2 aspect-[3/4]"
                    style={{ borderColor: theme.colors.border }}
                  >
                    <img
                      src={product.thumbnail}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                    />
                    <div
                      className="absolute left-3 top-3 bg-white border px-2 py-1 text-[10px] font-bold tracking-[0.12em] uppercase"
                      style={{ borderColor: theme.colors.border }}
                    >
                      {product.badge}
                    </div>
                    <div
                      className="absolute inset-x-0 bottom-0 opacity-0 group-hover:opacity-100 transition bg-white/95 border-t-2 p-3"
                      style={{ borderColor: theme.colors.border }}
                    >
                      <div className="text-[11px] font-bold uppercase tracking-[0.12em]">
                        Xem chi tiết sản phẩm
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 space-y-1">
                    <div
                      className="text-[11px] tracking-[0.12em] uppercase font-bold"
                      style={{ color: theme.colors.muted }}
                    >
                      {product.category}
                    </div>
                    <h3 className="font-bold text-sm md:text-base leading-5 uppercase">
                      {product.name}
                    </h3>
                    <div className="text-sm font-black">
                      Từ {formatPrice(product.basePrice)}
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>

        <section id="contact" className="border-t" style={{ borderColor: theme.colors.border }}>
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14 grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
            <div>
              <div className="text-[11px] font-bold tracking-[0.18em] uppercase mb-3">
                {t.sections.contact}
              </div>
              <h3 className="text-3xl md:text-5xl font-black uppercase leading-none mb-4">
                {t.sections.contactTitle}
              </h3>
              <p className="max-w-2xl leading-7 mb-6" style={{ color: theme.colors.muted }}>
                {t.sections.contactText}
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href={contactLinks.zalo}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 text-xs font-bold tracking-[0.12em] uppercase"
                  style={{
                    background: theme.colors.accent,
                    color: theme.colors.accentText,
                  }}
                >
                  {t.buttons.zalo}
                </a>
                <a
                  href={contactLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 text-xs font-bold tracking-[0.12em] uppercase border-2"
                  style={{ borderColor: theme.colors.border }}
                >
                  {t.buttons.facebook}
                </a>
                <a
                  href={contactLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 text-xs font-bold tracking-[0.12em] uppercase border-2"
                  style={{ borderColor: theme.colors.border }}
                >
                  {t.buttons.instagram}
                </a>
              </div>
            </div>

            <div
              className="border-2 p-6"
              style={{
                borderColor: theme.colors.border,
                background: theme.colors.panel,
              }}
            >
              <div className="text-lg font-black uppercase mb-4">
                Uyendoan China
              </div>
              <div className="space-y-3 text-sm leading-6" style={{ color: theme.colors.muted }}>
                <p>
                  <span className="font-bold text-black">Dịch vụ:</span> Nhập hàng Trung Quốc có VAT
                </p>
                <p>
                  <span className="font-bold text-black">Kho:</span> Lạng Sơn · Hà Nội · Đà Nẵng
                </p>
                <p>
                  <span className="font-bold text-black">Hotline:</span> 0906 516 896
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t" style={{ borderColor: theme.colors.border }}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] font-bold tracking-[0.12em] uppercase">
          <div>{theme.brand}</div>
          <div>{language === "vi" ? "Boots / Tất / Phụ kiện" : "Boots / Socks / Accessories"}</div>
          <div>{language === "vi" ? "Frontend sẵn để up hosting" : "Frontend ready for hosting"}</div>
        </div>
      </footer>
    </div>
  );
}