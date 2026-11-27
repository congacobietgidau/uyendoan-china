import Link from "next/link";
export default function NotFound() {
  return <main id="main" className="wrap empty"><h1>Không tìm thấy trang</h1><p>Đường dẫn có thể đã thay đổi hoặc sản phẩm đã được ẩn.</p><Link className="button accent" href="/#catalog">Về bộ sưu tập</Link></main>;
}
