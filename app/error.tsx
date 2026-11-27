"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main id="main" className="wrap empty"><h1>Trang tạm thời chưa tải được</h1><button className="button accent" onClick={reset}>Thử lại</button><Link className="button outline" href="/">Về trang chủ</Link></main>;
}
