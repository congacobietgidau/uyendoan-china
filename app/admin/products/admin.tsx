"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { categoryLabel, gallery, localizedProductFields, priceLabel, searchable, type Product } from "@/lib/catalog";
import { browserDb, databaseConfigured } from "@/lib/supabase";
import { ProductPhoto } from "@/app/components/product-photo";
import { ProductEditor } from "./editor";

const fields = `${localizedProductFields},published,revision`;

export function Admin({ productId }: { productId?: string }) {
  const [access, setAccess] = useState<"wait" | "guest" | "denied" | "ok" | "error">("wait");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!browserDb) return;
    const db = browserDb;
    let currentUser: string | undefined;
    let checking = false;
    let verified = false;
    let ticket = 0;
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      const user = session?.user.id;
      if (user && user === currentUser && (checking || verified)) return;
      const run = ++ticket;
      currentUser = user;
      checking = !!user;
      verified = false;
      if (!user) { setAccess("guest"); return; }
      setAccess("wait");
      // Run RPC after the auth callback releases its lock.
      setTimeout(async () => {
        if (run !== ticket) return;
        try {
          const { data: allowed, error } = await db.rpc("catalog_is_admin");
          if (run !== ticket) return;
          verified = !error && allowed === true;
          setAccess(error ? "error" : verified ? "ok" : "denied");
        } catch {
          if (run === ticket) setAccess("error");
        } finally {
          if (run === ticket) checking = false;
        }
      }, 0);
    });
    return () => { ticket++; data.subscription.unsubscribe(); };
  }, [retry]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!browserDb || busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const { error } = await browserDb.auth.signInWithPassword({ email: String(form.get("email")).trim(), password: String(form.get("password")) });
      if (error) setMessage(error.status === 429 ? "Quá nhiều lần thử. Vui lòng đợi một lúc." : "Không đăng nhập được. Kiểm tra email, mật khẩu và kết nối.");
    } catch {
      setMessage("Mất kết nối. Vui lòng thử lại.");
    } finally { setBusy(false); }
  }

  async function logout() {
    setMessage("");
    const result = await browserDb?.auth.signOut({ scope: "local" }).catch(() => ({ error: true }));
    if (result?.error) setMessage("Chưa đăng xuất được. Vui lòng thử lại.");
  }

  return <><header className="site-header"><div className="wrap masthead"><Link className="wordmark" href="/">UYENDOAN<span> CHINA</span></Link><div className="actions">
    <Link href="/">Xem shop</Link>{browserDb && (access === "ok" || access === "denied" || access === "error") && <button className="button outline" type="button" onClick={logout}>Đăng xuất</button>}
  </div></div></header>
    <main id="main" className="wrap admin">
      {!databaseConfigured ? <p className="notice">Quản trị chưa kết nối Supabase. Kiểm tra cấu hình của website.</p> :
        access === "ok" && browserDb ? <AdminContent key={productId ?? "list"} db={browserDb} productId={productId} /> :
        access === "wait" ? <p role="status">Đang kiểm tra phiên đăng nhập…</p> :
        access === "denied" ? <p role="alert" className="notice">Tài khoản này chưa được cấp quyền quản trị danh mục.</p> :
        access === "error" ? <div role="alert" className="notice">Chưa kiểm tra được quyền quản trị. Kiểm tra kết nối và bản cập nhật cơ sở dữ liệu. <button type="button" onClick={() => setRetry((i) => i + 1)}>Thử lại</button></div> :
        <form className="panel login" onSubmit={login}><h1>Đăng nhập quản trị</h1>
          <label>Email<input type="email" name="email" autoComplete="username" required /></label>
          <label>Mật khẩu<input name="password" type="password" autoComplete="current-password" required /></label>
          <button type="submit" className="button accent" disabled={busy}>{busy ? "Đang đăng nhập…" : "Đăng nhập"}</button>
        </form>}
      {message && <p className="notice" role="alert">{message}</p>}
    </main></>;
}

function AdminContent({ db, productId }: { db: SupabaseClient; productId?: string }) {
  const [result, setResult] = useState<{ products: Product[]; error: boolean } | null>(null);
  const [search, setSearch] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (productId === "new") return;
    const signal = new AbortController();
    async function load() {
      const products: Product[] = [];
      try {
        for (let offset = 0; ; offset += 200) {
          const query = db.from("products").select(fields).order("created_at", { ascending: false }).order("id").abortSignal(signal.signal);
          const response = productId ? await query.eq("id", productId).limit(1) : await query.range(offset, offset + 199);
          if (response.error) throw response.error;
          products.push(...((response.data ?? []) as unknown as Product[]));
          if (productId || (response.data?.length ?? 0) < 200) break;
        }
        if (!signal.signal.aborted) setResult({ products, error: false });
      } catch {
        if (!signal.signal.aborted) setResult({ products: [], error: true });
      }
    }
    void load();
    return () => signal.abort();
  }, [db, productId, retry]);

  if (productId === "new") return <ProductEditor db={db} />;
  if (!result) return <p role="status">Đang tải sản phẩm…</p>;
  if (result.error) return <div className="notice" role="alert">Chưa tải được dữ liệu. <button type="button" onClick={() => { setResult(null); setRetry((i) => i + 1); }}>Thử lại</button></div>;
  if (productId) return result.products[0] ? <ProductEditor db={db} product={result.products[0]} /> : <p className="notice">Không tìm thấy sản phẩm. <Link href="/admin/products">Về danh sách</Link></p>;

  const matching = result.products.filter((p) => searchable([p.name, p.name_en, p.sku, p.slug].join(" ")).includes(searchable(search.trim())));
  return <>
    <div className="admin-heading"><div><h1>Quản lý sản phẩm</h1><p>Ảnh, giá, thông số và trạng thái hiển thị.</p></div><Link className="button accent" href="/admin/products/new">Thêm sản phẩm</Link></div>
    <label className="admin-search">Tìm theo tên, mã hoặc đường dẫn<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
    <ul className="admin-list">
      {matching.map((p) => <li key={p.id}>
        <div className="admin-photo"><ProductPhoto src={gallery(p)[0]} alt="" sizes="72px" /></div>
        <div><h2>{p.name}</h2><p>{p.sku && `${p.sku} · `}{categoryLabel(p.category)} · {priceLabel(p.base_price)} · {p.published ? "Đang hiển thị" : "Đã ẩn"}</p></div>
        <Link className="button outline" href={`/admin/products/${encodeURIComponent(String(p.id))}/edit`}>Chỉnh sửa</Link>
      </li>)}
    </ul>
    {!matching.length && <p className="notice">{search ? "Không tìm thấy sản phẩm phù hợp." : "Chưa có sản phẩm. Hãy thêm sản phẩm đầu tiên."}</p>}
  </>;
}
