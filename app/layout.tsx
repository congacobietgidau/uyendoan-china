import type { Metadata } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/be-vietnam-pro/900.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Uyendoan China · Boots & phụ kiện dancer", template: "%s | Uyendoan China" },
  description: "Khám phá boots, giày cao gót và phụ kiện cho dancer. Tư vấn chọn cỡ và đặt hàng qua Zalo.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body><a className="skip-link" href="#main">Đến nội dung chính</a>{children}</body></html>;
}
