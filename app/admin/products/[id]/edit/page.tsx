import { Admin } from "../../admin";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Admin productId={(await params).id} />;
}
