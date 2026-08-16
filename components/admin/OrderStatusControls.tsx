"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUSES } from "@/lib/types";

const PAYMENT_STATUSES = ["pending", "pending_verification", "paid", "failed"] as const;

export default function OrderStatusControls({
  id,
  orderStatus,
  paymentStatus,
}: {
  id: string;
  orderStatus: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const patch = async (data: Record<string, string>) => {
    setBusy(true);
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    router.refresh();
    setBusy(false);
  };

  return (
    <div className="flex flex-wrap gap-4 text-sm">
      <label className="block">
        <span className="mb-1 block font-semibold">Order status</span>
        <select
          value={orderStatus}
          disabled={busy}
          onChange={(e) => patch({ orderStatus: e.target.value })}
          className="hairline bg-sand px-3 py-2"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block font-semibold">Payment status</span>
        <select
          value={paymentStatus}
          disabled={busy}
          onChange={(e) => patch({ paymentStatus: e.target.value })}
          className="hairline bg-sand px-3 py-2"
        >
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
