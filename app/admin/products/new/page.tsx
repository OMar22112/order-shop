import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "Admin — New product", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  if (!(await isAdmin())) redirect("/admin");
  const categories = await prisma.category.findMany({ orderBy: { sort: "asc" } });
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AdminNav />
      <h1 className="text-3xl">New product</h1>
      <ProductForm categories={categories.map((c) => ({ slug: c.slug, nameEn: c.nameEn }))} />
    </div>
  );
}
