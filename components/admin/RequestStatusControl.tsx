"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["new", "in_discussion", "accepted", "done", "declined"] as const;

export default function RequestStatusControl({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const change = async (next: string) => {
    setBusy(true);
    await fetch(`/api/admin/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    router.refresh();
    setBusy(false);
  };

  return (
    <select
      value={status}
      disabled={busy}
      onChange={(e) => change(e.target.value)}
      className="hairline bg-sand px-2 py-1.5 text-sm"
      aria-label="Request status"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}
