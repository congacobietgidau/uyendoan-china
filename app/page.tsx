import { connection } from "next/server";
import { readCatalog } from "@/lib/read-catalog";
import { Storefront } from "./components/storefront";

export default async function Home({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  await connection();
  const [{ lang }, data] = await Promise.all([searchParams, readCatalog()]);
  return <Storefront {...data} english={lang === "en"} />;
}
