"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProductRowActions({
  id,
  stock,
}: {
  id: string;
  stock: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const patch = async (data: Record<string, unknown>) => {
    setBusy(true);
    await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    router.refresh();
    setBusy(false);
  };

  const del = async () => {
    if (!window.confirm("Delete this product?")) return;
    setBusy(true);
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2 text-sm">
      <Link href={`/admin/products/${id}`} className="font-semibold text-palm hover:underline">
        Edit
      </Link>
      <button
        onClick={() => patch({ stock: stock > 0 ? 0 : 10 })}
        disabled={busy}
        className="font-semibold hover:underline disabled:opacity-50"
      >
        {stock > 0 ? "Set out of stock" : "Restock (10)"}
      </button>
      <button onClick={del} disabled={busy} className="font-semibold text-clay hover:underline disabled:opacity-50">
        Delete
      </button>
    </div>
  );
}
