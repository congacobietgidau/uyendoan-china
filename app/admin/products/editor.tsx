"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { categories, gallery, slugify, supportsShoeDetails, type Product } from "@/lib/catalog";
import { ProductPhoto } from "@/app/components/product-photo";

type Photo = { id: string; file?: File; url?: string };
const bucket = "product-images";
const maxPhotos = 12;
const maxBytes = 15 * 1024 * 1024;
const supported = ["image/jpeg", "image/png", "image/webp", "image/avif"];

async function prepareImage(file: File) {
  const source = await createImageBitmap(file).catch(() => { throw new Error(`Không đọc được ảnh ${file.name}.`); });
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(source.width, source.height));
    canvas.width = Math.max(1, Math.round(source.width * scale));
    canvas.height = Math.max(1, Math.round(source.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Trình duyệt không xử lý được ảnh.");
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    const image = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.88));
    if (!image || image.type !== "image/webp") throw new Error("Trình duyệt không xuất được ảnh WebP.");
    return image;
  } finally { source.close(); }
}

function FilePreview({ file }: { file: File }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const src = URL.createObjectURL(file);
    queueMicrotask(() => setUrl(src));
    return () => URL.revokeObjectURL(src);
  }, [file]);
  // Blob URLs are local previews only and cannot use the Next image optimizer.
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt="" className="image-cover" /> : null;
}

export function ProductEditor({ db, product }: { db: SupabaseClient; product?: Product }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>(() => product ? gallery(product).map((url) => ({ id: url, url })) : []);
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [customSlug, setCustomSlug] = useState(!!product);
  const [category, setCategory] = useState(product ? product.category ?? "" : "boots");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState("");
  const [unknown, setUnknown] = useState(false);
  const saving = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => { if (message) errorRef.current?.focus(); }, [message]);

  function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    if (photos.length + files.length > maxPhotos || files.some((file) => !supported.includes(file.type) || file.size > maxBytes)) {
      setMessage("Tối đa 12 ảnh. Chọn JPG, PNG, WebP hoặc AVIF, mỗi ảnh tối đa 15 MB.");
      return;
    }
    setMessage("");
    setPhotos((current) => [...current, ...files.map((file) => ({ id: crypto.randomUUID(), file }))]);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || unknown) return;
    setMessage("");
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const data = {
      name: name.trim(), name_en: text("name_en"), sku: text("sku").toUpperCase(),
      slug: slug.trim(), category: text("category"),
      base_price: text("price") === "" ? null : Number(text("price")),
      short_description: text("short_description"), description: text("description"),
      heel_cm: text("heel") === "" ? null : Number(text("heel")), shaft: text("shaft"), sizes: text("sizes"),
      published: form.has("published"),
    };
    const preserveLegacySlug = product && data.slug === product.slug;
    const keepExistingWithoutImages = product?.published && !product.thumbnail_url?.trim() &&
      !product.product_images?.length;
    if (!data.name || (!preserveLegacySlug && (!data.slug || data.slug !== slugify(data.slug))) ||
        (data.base_price !== null && (!Number.isSafeInteger(data.base_price) || data.base_price < 0 || data.base_price > 999999999)) ||
        (data.heel_cm !== null && (!Number.isFinite(data.heel_cm) || data.heel_cm <= 0 || data.heel_cm > 30)) ||
        (data.published && photos.length === 0 && !keepExistingWithoutImages)) {
      setMessage("Kiểm tra tên, đường dẫn, giá và chiều cao gót. Sản phẩm hiển thị cần ít nhất một ảnh.");
      return;
    }
    if (data.sku && !/^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(data.sku)) {
      setMessage("Mã sản phẩm tối đa 40 ký tự. Dùng chữ, số, dấu gạch ngang hoặc gạch dưới.");
      return;
    }
    saving.current = true;
    setBusy(true);
    const uploadPaths: string[] = [];
    let uncertain = false;
    let committed = false;
    try {
      const images: string[] = [];
      for (const [i, photo] of photos.entries()) {
        if (photo.url) { images.push(photo.url); continue; }
        setProgress(`Đang tải ảnh ${i + 1}/${photos.length}…`);
        const image = await prepareImage(photo.file!);
        const path = `catalog/${photo.id}.webp`;
        // The upload can finish on Storage even if the browser loses its response.
        uploadPaths.push(path);
        const result = await db.storage.from(bucket).upload(path, image, { contentType: "image/webp", cacheControl: "31536000", upsert: true });
        if (result.error) throw new Error("Tải ảnh chưa thành công. Kiểm tra kết nối, quyền và dung lượng.");
        images.push(db.storage.from(bucket).getPublicUrl(path).data.publicUrl);
      }
      setProgress("Đang lưu sản phẩm…");
      uncertain = true;
      const response = await db.rpc("catalog_save_product", {
        input: { ...data, images, id: product ? String(product.id) : null, revision: product?.revision ?? null },
      });
      if (response.error) {
        // A gateway/network response does not establish whether Postgres committed.
        uncertain = !/^[A-Z0-9]{5}$/.test(response.error.code ?? "") || response.status >= 500;
        if (response.error.code === "23505") {
          throw new Error(response.error.message.includes("catalog_products_sku_unique")
            ? "Mã sản phẩm đã được dùng. Hãy nhập mã khác."
            : "Đường dẫn đã được dùng. Hãy chọn đường dẫn khác.");
        }
        if (response.error.code === "40001") throw new Error("Sản phẩm đã được cập nhật ở nơi khác. Hãy mở lại sản phẩm trước khi lưu.");
        if (response.error.code === "42501") throw new Error("Phiên đăng nhập hoặc quyền quản trị không còn hiệu lực.");
        throw new Error("Không lưu được sản phẩm. Kiểm tra dữ liệu và kết nối.");
      }
      committed = true;
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      if (uncertain) {
        setUnknown(true);
        setMessage("Chưa xác nhận được kết quả lưu. Mở danh sách để kiểm tra sản phẩm trước khi thử lại.");
      } else {
        const cleanupFailed = uploadPaths.length > 0 &&
          await db.storage.from(bucket).remove(uploadPaths).then(({ error }) => !!error, () => true);
        const detail = error instanceof Error ? error.message : "Không lưu được sản phẩm.";
        setMessage(cleanupFailed ? `${detail} Chưa xác nhận được việc dọn ảnh tải dở.` : detail);
      }
    } finally {
      if (!committed) {
        saving.current = false;
        setBusy(false);
        setProgress("");
      }
    }
  }

  const legacyCategory = product?.category ?? "";
  const hasShoeDetails = supportsShoeDetails(category);
  return <>
    <Link className="breadcrumb" href="/admin/products">Danh sách sản phẩm</Link>
    <h1>{product ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"}</h1>
    <form onSubmit={save}>
      <fieldset disabled={busy || unknown} className="editor-grid">
        <section className="panel" aria-label="Thông tin sản phẩm">
          <label>Tên sản phẩm tiếng Việt<input required maxLength={160} value={name} onChange={(e) => { setName(e.target.value); if (!customSlug) setSlug(slugify(e.target.value)); }} /></label>
          <label>Tên sản phẩm tiếng Anh<input name="name_en" lang="en" maxLength={160} defaultValue={product?.name_en ?? ""} placeholder="Ví dụ: White Tall Boots" /></label>
          <label>Mã sản phẩm (SKU)<input name="sku" maxLength={40} defaultValue={product?.sku ?? ""} placeholder="Ví dụ: L15B2" autoCapitalize="characters" spellCheck={false} /></label>
          <div className="slug-fields">
            <label>Đường dẫn sản phẩm<input required maxLength={120} value={slug} onChange={(e) => { setCustomSlug(true); setSlug(e.target.value); }} onBlur={() => { if (slug !== product?.slug) setSlug(slugify(slug)); }} /></label>
            <button type="button" className="button outline" disabled={!slugify(name)} onClick={() => { setSlug(slugify(name)); setCustomSlug(true); }}>Tạo từ tên</button>
          </div>
          {product && <p className="muted">Đổi đường dẫn sẽ đổi URL chia sẻ của sản phẩm.</p>}
          <div className="form-row"><label>Danh mục<select name="category" value={category} onChange={(event) => setCategory(event.target.value)}>
            {product && !Object.hasOwn(categories, legacyCategory) &&
              <option value={legacyCategory}>{legacyCategory || "Chưa chọn"}</option>}
            {Object.entries(categories).map(([key, value]) => <option value={key} key={key}>{value[0]}</option>)}
          </select></label>
          <label>Giá (₫)<input name="price" type="number" inputMode="numeric" min={0} max={999999999} step={1} placeholder="Để trống nếu cần báo giá" defaultValue={product?.base_price ?? ""} /></label></div>
          <div className="form-row" hidden={!hasShoeDetails}><label>Chiều cao gót (cm)<input name="heel" disabled={!hasShoeDetails} type="number" inputMode="decimal" min="0.1" max={30} step="0.1" defaultValue={product?.heel_cm ?? ""} /></label>
          <label>Kiểu boots<select name="shaft" disabled={!hasShoeDetails} defaultValue={product?.shaft ?? ""}><option value="">Chưa chọn</option><option value="short">Boots ngắn</option><option value="tall">Boots dài</option><option value="combat">Combat boots</option></select></label></div>
          <label>Cỡ<input name="sizes" maxLength={180} defaultValue={product?.sizes ?? ""} placeholder="Ví dụ: EU 35–40" /></label>
          <label>Mô tả ngắn<input name="short_description" maxLength={300} defaultValue={product?.short_description ?? ""} /></label>
          <label>Mô tả chi tiết<textarea name="description" rows={5} maxLength={8000} defaultValue={product?.description ?? ""} /></label>
          <label className="checkbox"><input name="published" type="checkbox" defaultChecked={product?.published ?? false} /> Hiển thị trên cửa hàng</label>
        </section>
        <section className="panel" aria-labelledby="photos-heading">
          <h2 id="photos-heading">Ảnh sản phẩm</h2>
          <p className="muted">Tối đa 12 ảnh, 15 MB mỗi ảnh. Ảnh bìa xuất hiện đầu tiên.</p>
          <label>Thêm ảnh<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={addPhotos} /></label>
          <ol className="editor-photos">{photos.map((photo, index) => <li key={photo.id}>
            <div className="editor-photo">{photo.file ? <FilePreview file={photo.file} /> : <ProductPhoto src={photo.url} alt="" sizes="100px" />}</div>
            <div className="actions">
              {index === 0 ? <strong>Ảnh bìa</strong> : <button type="button" className="button outline" aria-label={`Đặt ảnh ${index + 1} làm bìa`} onClick={() => setPhotos((current) => [photo, ...current.filter((p) => p.id !== photo.id)])}>Làm bìa</button>}
              <button type="button" className="button outline" aria-label={`Bỏ ảnh ${index + 1}`} onClick={() => setPhotos((current) => current.filter((p) => p.id !== photo.id))}>Bỏ ảnh</button>
            </div>
          </li>)}</ol>
        </section>
      </fieldset>
      {message && <p className="notice form-message" tabIndex={-1} ref={errorRef} role="alert">{message}</p>}
      <div className="actions editor-actions"><button type="submit" className="button accent" disabled={busy || unknown}>Lưu sản phẩm</button>
        <Link className="button outline" href="/admin/products">{unknown ? "Kiểm tra danh sách" : "Quay lại"}</Link>
        {progress && <p role="status">{progress}</p>}
      </div>
    </form>
  </>;
}
