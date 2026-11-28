import Link from "next/link";

export function StoreLanguage({ english, vietnameseHref, englishHref }: {
  english: boolean; vietnameseHref: string; englishHref: string;
}) {
  return <div className="store-language" role="group" aria-label={english ? "Language" : "Ngôn ngữ"}>
    <Link href={vietnameseHref} scroll={false} hrefLang="vi" lang="vi" aria-label="Tiếng Việt" aria-current={english ? undefined : "true"}>VI</Link>
    <Link href={englishHref} scroll={false} hrefLang="en" lang="en" aria-label="English" aria-current={english ? "true" : undefined}>EN</Link>
  </div>;
}
