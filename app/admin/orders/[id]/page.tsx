import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { GOVERNORATES } from "@/lib/governorates";
import AdminNav from "@/components/admin/AdminNav";
import OrderStatusControls from "@/components/admin/OrderStatusControls";

export const metadata = { title: "Admin — Order", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();
  const gov = GOVERNORATES.find((g) => g.id === order.governorate);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AdminNav />
      <h1 className="text-3xl" dir="ltr">{order.orderNumber}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {order.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="border border-burnt/20 bg-paper p-5">
          <h2 className="text-xl">Customer</h2>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div><dt className="inline font-semibold">Name: </dt><dd className="inline">{order.customerName}</dd></div>
            <div><dt className="inline font-semibold">Phone: </dt><dd className="inline" dir="ltr">{order.phone}</dd></div>
            {order.email && <div><dt className="inline font-semibold">Email: </dt><dd className="inline" dir="ltr">{order.email}</dd></div>}
            <div><dt className="inline font-semibold">Governorate: </dt><dd className="inline">{gov?.en ?? order.governorate}</dd></div>
            <div><dt className="inline font-semibold">Address: </dt><dd className="inline">{order.address}</dd></div>
            {order.notes && <div><dt className="inline font-semibold">Notes: </dt><dd className="inline">{order.notes}</dd></div>}
          </dl>
          <a
            href={`https://wa.me/2${order.phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm font-bold text-palm hover:underline"
          >
            Open WhatsApp chat →
          </a>
        </section>

        <section className="border border-burnt/20 bg-paper p-5">
          <h2 className="text-xl">Payment</h2>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div><dt className="inline font-semibold">Method: </dt><dd className="inline">{order.paymentMethod}</dd></div>
            {order.transferReference && (
              <div><dt className="inline font-semibold">Transfer ref: </dt><dd className="inline" dir="ltr">{order.transferReference}</dd></div>
            )}
            {order.receiptUrl && (
              <div>
                <dt className="inline font-semibold">Receipt: </dt>
                <dd className="inline">
                  <a href={order.receiptUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-palm hover:underline">
                    view image →
                  </a>
                </dd>
              </div>
            )}
            {order.paymobOrderId && (
              <div><dt className="inline font-semibold">Paymob order: </dt><dd className="inline" dir="ltr">{order.paymobOrderId}</dd></div>
            )}
          </dl>
          <div className="mt-5">
            <OrderStatusControls id={order.id} orderStatus={order.orderStatus} paymentStatus={order.paymentStatus} />
          </div>
        </section>
      </div>

      <section className="mt-6 border border-burnt/20 bg-paper p-5">
        <h2 className="text-xl">Items</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-burnt/20 [&>th]:py-2 [&>th]:text-start">
              <th>Product</th><th>Engraving</th><th>Qty</th><th>Unit (EGP)</th><th>Line (EGP)</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i) => {
              const name = JSON.parse(i.nameSnapshot) as { ar: string; en: string };
              return (
                <tr key={i.id} className="border-b border-burnt/10 [&>td]:py-2">
                  <td>{name.en}<span className="block text-xs text-ink-soft">{name.ar}</span></td>
                  <td>{i.personalizationText ?? "—"}</td>
                  <td>{i.quantity}</td>
                  <td>{i.priceSnapshot}</td>
                  <td className="font-semibold">{i.priceSnapshot * i.quantity}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <dl className="mt-4 max-w-xs space-y-1 text-sm ms-auto">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{order.subtotal}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt>Discount ({order.promoCode})</dt><dd>−{order.discount}</dd></div>}
          <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping}</dd></div>
          <div className="flex justify-between border-t border-burnt/20 pt-1 font-bold"><dt>Total</dt><dd>{order.total}</dd></div>
        </dl>
      </section>

      <Link href="/admin/orders" className="mt-6 inline-block text-sm font-semibold text-ink-soft hover:underline">
        ← Back to orders
      </Link>
    </div>
  );
}
