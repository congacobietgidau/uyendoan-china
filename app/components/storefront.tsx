"use client";

import Link from "next/link";
import { useState } from "react";
import { categories, categoryLabel, facebook, gallery, labels, priceLabel, productCategory, productName, searchable, shoeDetails, zalo, type Product } from "@/lib/catalog";
import { DocumentLanguage, ProductPhoto } from "./product-photo";
import { StoreLanguage } from "./store-language";

export function Storefront({ products, demo, error, english }: { products: Product[]; demo: boolean; error: boolean; english: boolean }) {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const [heel, setHeel] = useState("");
  const [shaft, setShaft] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const l = (vi: string, en: string) => english ? en : vi;
  const heels = Array.from(new Set(products.map((product) => shoeDetails(product).heel).filter((value) => value !== null))).sort((a, b) => a - b);
  const extraCategories = Array.from(new Set(products.map((p) => p.category).filter((value): value is string => !!value && !Object.hasOwn(categories, value))));
  const tokens = searchable(search.trim()).split(/\s+/).filter(Boolean);
  const selectedFilterCount = Number(!!heel) + Number(!!shaft) + Number(sort !== "recent");
  const matching = products.filter((product) => {
    const details = shoeDetails(product);
    const haystack = searchable([product.name, product.name_en, product.sku, product.short_description, categoryLabel(productCategory(product)), categoryLabel(productCategory(product), true), product.sizes].join(" "));
    return (category === "all" || productCategory(product) === category) &&
      (!heel || details.heel === Number(heel)) && (!shaft || details.shaft === shaft) &&
      tokens.every((token) => haystack.includes(token));
  });
  if (sort !== "recent") {
    const direction = sort === "low" ? 1 : -1;
    matching.sort((a, b) => {
      if (a.base_price === null) return b.base_price === null ? 0 : 1;
      if (b.base_price === null) return -1;
      return direction * (Number(a.base_price) - Number(b.base_price));
    });
  }
  function reset(nextCategory = "all") {
    setCategory(nextCategory);
    setSearch("");
    setHeel("");
    setShaft("");
    setSort("recent");
    setFiltersOpen(false);
  }
  const categoryEntries = ["all", "boots", "clothes", "socks", "accessories", ...(products.some((p) => p.category === "best-seller") ? ["best-seller"] : []), ...extraCategories];
  return <>
    <DocumentLanguage english={english} />
    <header className="site-header"><div className="wrap masthead store-masthead">
      <Link className="wordmark" href={english ? "/?lang=en" : "/"}>UYENDOAN<span> CHINA</span></Link>
      <nav className="store-nav" aria-label={l("Điều hướng chính", "Main navigation")}>
        <a href="#catalog" onClick={() => reset()}>{l("Sản phẩm", "Shop")}</a>
        <a href="#catalog" onClick={() => reset("boots")}>Boots</a>
        <a href="#contact">{l("Liên hệ", "Contact")}</a>
      </nav>
      <StoreLanguage english={english} vietnameseHref="/" englishHref="/?lang=en" />
    </div></header>
    <main id="main">
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">{l("Boots & phụ kiện cho dancer", "Boots & accessories for dancers")}</p>
          <h1>{l("Lên sàn.", "Own the")}<br /><em>{l("Lên chất.", "dance floor.")}</em></h1>
          <p>{l("Chọn boots, quần áo và phụ kiện cho buổi tập hay đêm diễn của bạn.", "Find boots, clothes and accessories for rehearsal or show night.")}</p>
          <a className="button accent" href="#catalog">{l("Khám phá bộ sưu tập", "Explore the collection")}</a>
        </div>
        <div className="hero-photo"><ProductPhoto src="/catalog/boot-dai-15cm-2tang.webp" alt={l("Boots dài đen bóng, gót cao", "Tall black patent platform boots")} sizes="(max-width: 680px) 100vw, 55vw" priority /></div>
      </section>
      <section className="wrap catalog" id="catalog" aria-labelledby="catalog-title">
        <div className="section-title"><h2 id="catalog-title">{l("Bộ sưu tập", "The collection")}</h2>{!error && <p aria-live="polite">{matching.length} {l("sản phẩm", matching.length === 1 ? "product" : "products")}</p>}</div>
        {demo && <p className="notice">{l("Danh mục xem trước · Giá và tình trạng hàng cần xác nhận với shop.", "Preview catalog · Confirm pricing and availability with the shop.")}</p>}
        {error ? <div className="notice" role="alert">{l("Danh mục tạm thời chưa tải được.", "The catalog is temporarily unavailable.")} <a href={english ? "/?lang=en#catalog" : "/?refresh=1#catalog"} onClick={(event) => { event.preventDefault(); window.location.reload(); }}>{l("Thử lại", "Try again")}</a></div> : <>
          <div className="chips" role="group" aria-label={l("Danh mục", "Categories")}>{categoryEntries.map((value) =>
            <button key={value} type="button" aria-pressed={value === category} onClick={() => { setCategory(value); setHeel(""); setShaft(""); }}>{value === "all" ? l("Tất cả", "All") : categoryLabel(value, english)}</button>)}</div>
          <div className="catalog-tools">
            <label className="catalog-search">{l("Tìm sản phẩm", "Search products")}<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={l("Tên hoặc mã sản phẩm", "Name or product code")} /></label>
            <button type="button" className="button outline filter-toggle" aria-expanded={filtersOpen} aria-controls="catalog-filters"
              onClick={() => setFiltersOpen((open) => !open)}>{l("Bộ lọc", "Filters")}{selectedFilterCount > 0 ? ` (${selectedFilterCount})` : ""}</button>
            <div className="filters" id="catalog-filters" data-expanded={filtersOpen}>
            {(category === "all" || category === "boots") && heels.length > 0 &&
              <label>{l("Chiều cao gót", "Heel height")}<select value={heel} onChange={(event) => setHeel(event.target.value)}><option value="">{l("Mọi chiều cao", "Any height")}</option>{heels.map((height) => <option key={height} value={height}>{height} cm</option>)}</select></label>}
            {(category === "all" || category === "boots") && products.some((p) => shoeDetails(p).shaft) &&
              <label>{l("Kiểu boots", "Boot style")}<select value={shaft} onChange={(event) => setShaft(event.target.value)}><option value="">{l("Mọi kiểu", "Any style")}</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label[Number(english)]}</option>)}</select></label>}
            <label>{l("Sắp xếp", "Sort by")}<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">{l("Mới nhất", "Newest")}</option><option value="low">{l("Giá tăng dần", "Price: low to high")}</option><option value="high">{l("Giá giảm dần", "Price: high to low")}</option></select></label>
            </div>
          </div>
          {matching.length ? <ul className="product-grid">{matching.map((product, index) => (
            <li key={product.id}><Link className="product-card" href={`/product/${encodeURIComponent(product.slug)}${english ? "?lang=en" : ""}`}>
              <div className="card-photo"><ProductPhoto src={gallery(product)[0]} alt="" sizes="(max-width: 680px) 50vw, (max-width: 960px) 33vw, 25vw" priority={index === 0 && !demo} /></div>
              <div className="card-copy">
                {product.sku && <span className="card-sku">{product.sku}</span>}
                <h3 lang={english && !product.name_en ? "vi" : undefined}>{productName(product, english)}</h3>
                <p>{priceLabel(product.base_price, english)}</p>
                <span className="card-action" aria-hidden="true">{l("Xem chi tiết", "View details")}</span>
              </div>
            </Link></li>
          ))}</ul> : <div className="empty"><p>{l("Chưa tìm thấy sản phẩm phù hợp.", "No matching products.")}</p><button type="button" className="button outline" onClick={() => reset()}>{l("Xóa bộ lọc", "Clear filters")}</button></div>}
        </>}
      </section>
      <section className="contact-band" id="contact"><div className="wrap contact">
        <div><h2>{l("Cần tư vấn trước khi đặt?", "Need help before ordering?")}</h2><p>{l("Nhắn shop để hỏi cỡ, tình trạng hàng và phí giao hàng.", "Ask us about sizing, availability and delivery costs.")}</p></div>
        <div className="actions"><a className="button accent" href={zalo} target="_blank" rel="noreferrer">{l("Nhắn qua Zalo", "Chat on Zalo")}</a><a className="button light" href={facebook} target="_blank" rel="noreferrer">Facebook</a></div>
      </div></section>
    </main>
    <footer className="wrap footer"><span className="wordmark">UYENDOAN<span> CHINA</span></span><a href="tel:0906516896">0906 516 896</a><Link href="/admin/products">{l("Quản trị", "Admin")}</Link></footer>
  </>;
}
