import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Gallery } from "@/app/components/gallery";
import { DocumentLanguage } from "@/app/components/product-photo";
import { StoreLanguage } from "@/app/components/store-language";
import { categoryLabel, facebook, gallery, labels, priceLabel, productCategory, productName, shoeDetails, zalo } from "@/lib/catalog";
import { readCatalog } from "@/lib/read-catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }> };
const readProduct = cache((slug: string) => readCatalog(slug));

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  const { products: [product] } = await readProduct(slug);
  return product ? { title: productName(product, lang === "en"), description: product.short_description || undefined } : { title: lang === "en" ? "Product" : "Sản phẩm" };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  const english = lang === "en";
  const l = (vi: string, en: string) => english ? en : vi;
  const home = english ? "/?lang=en" : "/";
  const { products: [product], error, demo } = await readProduct(slug);
  if (error) return <main className="wrap empty" id="main"><h1>{l("Tạm thời chưa tải được sản phẩm", "Product temporarily unavailable")}</h1><Link href={home}>{l("Về trang chủ", "Back to home")}</Link></main>;
  if (!product) notFound();
  const { heel, shaft } = shoeDetails(product);
  const path = `/product/${encodeURIComponent(slug)}`;
  const kind = shaft && Object.hasOwn(labels, shaft) ? labels[shaft as keyof typeof labels][Number(english)] : null;
  return <>
    <DocumentLanguage english={english} />
    <header className="site-header"><div className="wrap masthead"><Link className="wordmark" href={home}>UYENDOAN<span> CHINA</span></Link>
      <StoreLanguage english={english} vietnameseHref={path} englishHref={`${path}?lang=en`} />
    </div></header>
    <main className="wrap detail" id="main">
      <nav aria-label={l("Đường dẫn", "Breadcrumb")} className="breadcrumb"><Link href={`${home}#catalog`}>{l("Bộ sưu tập", "The collection")}</Link><span>{categoryLabel(productCategory(product), english)}</span></nav>
      <div className="detail-grid">
        <Gallery key={slug} images={gallery(product)} name={productName(product, english)} english={english} />
        <section className="detail-copy">
          {product.sku && <p className="kicker">{product.sku}</p>}
          <h1 lang={english && !product.name_en ? "vi" : undefined}>{productName(product, english)}</h1>
          <p className="detail-price">{priceLabel(product.base_price, english)}</p>
          {demo && <p className="notice">{l("Mẫu xem trước", "Preview product")}</p>}
          {product.short_description && <p>{product.short_description}</p>}
          <div className="actions detail-order"><a className="button accent" href={zalo} target="_blank" rel="noreferrer">{l("Đặt qua Zalo", "Order via Zalo")}</a><a className="button outline" href={facebook} target="_blank" rel="noreferrer">Facebook</a></div>
          {(heel !== null || kind || product.sizes) && <dl className="specs">
            {heel !== null && <div><dt>{l("Chiều cao gót", "Heel height")}</dt><dd>{heel} cm</dd></div>}
            {kind && <div><dt>{l("Kiểu boots", "Boot style")}</dt><dd>{kind}</dd></div>}
            {product.sizes && <div><dt>{l("Cỡ", "Sizes")}</dt><dd>{product.sizes}</dd></div>}
          </dl>}
          <details className="fit-help"><summary>{l("Hướng dẫn chọn cỡ", "Sizing help")}</summary><p>{l("Đứng trên giấy, đánh dấu điểm xa nhất của gót và ngón dài nhất. Đo cả hai chân và gửi số đo lớn hơn (cm) cùng tên mẫu cho shop để được tư vấn.", "Stand on paper and mark your heel and longest toe. Measure both feet and send the larger measurement (cm) and the product name to the shop.")}</p></details>
          {product.description && product.description !== product.short_description && <div className="description"><h2>{l("Mô tả sản phẩm", "Description")}</h2><p>{product.description}</p></div>}
        </section>
      </div>
    </main>
  </>;
}
