import Link from "next/link";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";
import AdminNav from "@/components/admin/AdminNav";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <LoginForm />
      </div>
    );
  }

  const [productCount, pendingOrders, verifyOrders, newRequests] = await Promise.all([
    prisma.product.count(),
    prisma.order.count({ where: { orderStatus: "pending" } }),
    prisma.order.count({ where: { paymentStatus: "pending_verification" } }),
    prisma.customRequest.count({ where: { status: "new" } }),
  ]);

  const cards = [
    { label: "Products", value: productCount, href: "/admin/products" },
    { label: "Pending orders", value: pendingOrders, href: "/admin/orders?status=pending" },
    { label: "Transfers to verify", value: verifyOrders, href: "/admin/orders" },
    { label: "New custom requests", value: newRequests, href: "/admin/requests" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AdminNav />
      <h1 className="text-3xl">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="border border-burnt/20 bg-paper p-5 hover:border-burnt">
            <p className="text-sm text-ink-soft">{c.label}</p>
            <p className="mt-1 text-4xl font-bold">{c.value}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
