"use client";

import { useState } from "react";
import { ProductPhoto } from "./product-photo";

export function Gallery({ images, name, english }: { images: string[]; name: string; english: boolean }) {
  const [active, setActive] = useState(0);
  return <div className="gallery">
    <div className="detail-photo"><ProductPhoto key={images[active]} src={images[active]} alt={name} priority sizes="(max-width: 760px) 100vw, 50vw" contain /></div>
    {images.length > 1 && <div className="thumbs" role="group" aria-label={english ? "Product images" : "Ảnh sản phẩm"}>{images.map((url, i) =>
      <button key={url} type="button" aria-pressed={active === i} aria-label={english ? `View photo ${i + 1}` : `Xem ảnh ${i + 1}`} onClick={() => setActive(i)}>
        <ProductPhoto src={url} alt="" sizes="72px" />
      </button>)}</div>}
  </div>;
}
