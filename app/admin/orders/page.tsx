import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/types";
import AdminNav from "@/components/admin/AdminNav";

export const metadata = { title: "Admin — Orders", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { status } = await searchParams;
  const filter = ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])
    ? status
    : undefined;

  const orders = await prisma.order.findMany({
    where: filter ? { orderStatus: filter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { items: true },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AdminNav />
      <h1 className="text-3xl">Orders</h1>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link
          href="/admin/orders"
          className={`border px-3 py-1 ${!filter ? "border-burnt bg-burnt text-paper" : "border-burnt/30"}`}
        >
          all
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/orders?status=${s}`}
            className={`border px-3 py-1 ${filter === s ? "border-burnt bg-burnt text-paper" : "border-burnt/30"}`}
          >
            {s}
          </Link>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] border border-burnt/20 bg-paper text-sm">
          <thead>
            <tr className="border-b border-burnt/20 [&>th]:px-3 [&>th]:py-2.5 [&>th]:text-start">
              <th>Order</th>
              <th>Customer</th>
              <th>Total (EGP)</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-burnt/10 [&>td]:px-3 [&>td]:py-2.5">
                <td>
                  <Link href={`/admin/orders/${o.id}`} className="font-bold text-palm hover:underline" dir="ltr">
                    {o.orderNumber}
                  </Link>
                  <span className="block text-xs text-ink-soft">{o.items.length} item(s)</span>
                </td>
                <td>
                  {o.customerName}
                  <span className="block text-xs text-ink-soft" dir="ltr">{o.phone}</span>
                </td>
                <td>{o.total}</td>
                <td>
                  {o.paymentMethod}
                  <span className={`block text-xs font-semibold ${o.paymentStatus === "paid" ? "text-palm" : o.paymentStatus === "failed" ? "text-clay" : "text-oak"}`}>
                    {o.paymentStatus}
                  </span>
                </td>
                <td>{o.orderStatus}</td>
                <td className="whitespace-nowrap text-xs">{o.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-ink-soft">No orders yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
