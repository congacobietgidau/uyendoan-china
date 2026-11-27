"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function ProductPhoto({ src, alt, priority = false, sizes, contain = false }: {
  src?: string; alt: string; priority?: boolean; sizes: string; contain?: boolean;
}) {
  const [failed, setFailed] = useState<string>();
  if (!src || failed === src) return <span className="photo-empty" role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={!alt}>UYENDOAN<br />CHINA</span>;
  return <Image src={src} alt={alt} fill sizes={sizes} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined}
    className={contain ? "image-contain" : "image-cover"} onError={() => setFailed(src)} unoptimized={!src.startsWith("/")} />;
}

export function DocumentLanguage({ english }: { english: boolean }) {
  useEffect(() => {
    document.documentElement.lang = english ? "en" : "vi";
    return () => { document.documentElement.lang = "vi"; };
  }, [english]);
  return null;
}
