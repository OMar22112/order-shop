import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { resolveImages } from "@/lib/productImages";
import AdminNav from "@/components/admin/AdminNav";
import ProductForm from "@/components/admin/ProductForm";
import ImageUploader from "@/components/admin/ImageUploader";

export const metadata = { title: "Admin — Edit product", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AdminNav />
      <h1 className="text-3xl">Edit: {product.nameEn}</h1>
      <ProductForm
        id={product.id}
        categories={categories.map((c) => ({ slug: c.slug, nameEn: c.nameEn }))}
        initial={{
          slug: product.slug,
          nameAr: product.nameAr,
          nameEn: product.nameEn,
          descriptionAr: product.descriptionAr,
          descriptionEn: product.descriptionEn,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          category: product.category,
          woodType: product.woodType,
          dimensions: product.dimensions,
          leadTimeDays: product.leadTimeDays,
          allowsPersonalization: product.allowsPersonalization,
          personalizationFee: product.personalizationFee,
          personalizationMax: product.personalizationMax,
          stock: product.stock,
          featured: product.featured,
        }}
      />
      <ImageUploader
        productId={product.id}
        slug={product.slug}
        existing={resolveImages(product.images)}
      />
    </div>
  );
}
