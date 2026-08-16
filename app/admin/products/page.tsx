import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { resolveImages } from "@/lib/productImages";
import AdminNav from "@/components/admin/AdminNav";
import ProductRowActions from "@/components/admin/ProductRowActions";

export const metadata = { title: "Admin — Products", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  if (!(await isAdmin())) redirect("/admin");
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AdminNav />
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Products</h1>
        <Link href="/admin/products/new" className="press bg-burnt px-5 py-2 text-sm font-bold text-paper">
          + New product
        </Link>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] border border-burnt/20 bg-paper text-sm">
          <thead>
            <tr className="border-b border-burnt/20 text-start [&>th]:px-3 [&>th]:py-2.5 [&>th]:text-start">
              <th>Name</th>
              <th>Category</th>
              <th>Price (EGP)</th>
              <th>Stock</th>
              <th>Photos</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const real = resolveImages(p.images).length;
              return (
                <tr key={p.id} className="border-b border-burnt/10 [&>td]:px-3 [&>td]:py-2.5">
                  <td>
                    <span className="font-semibold">{p.nameEn}</span>
                    <span className="block text-xs text-ink-soft">{p.nameAr} · {p.slug}</span>
                  </td>
                  <td>{p.category}</td>
                  <td>{p.price}</td>
                  <td className={p.stock === 0 ? "font-bold text-clay" : ""}>{p.stock}</td>
                  <td>
                    {real > 0 ? (
                      `${real}/3`
                    ) : (
                      <span className="text-xs font-semibold text-oak">placeholder</span>
                    )}
                  </td>
                  <td>
                    <ProductRowActions id={p.id} stock={p.stock} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
