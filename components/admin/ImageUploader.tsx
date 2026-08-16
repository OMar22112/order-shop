"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Uploads product photos into public/media/products/{slug}-{slot}.jpg — the
 * naming convention the placeholder system watches. Uploading here is the
 * normal way to replace generated placeholders with real photography.
 */
export default function ImageUploader({
  productId,
  slug,
  existing,
}: {
  productId: string;
  slug: string;
  existing: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [bust, setBust] = useState(0);

  const upload = async (slot: number, file: File) => {
    setBusy(slot);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("slot", String(slot));
    await fetch(`/api/admin/products/${productId}/images`, { method: "POST", body: fd });
    setBust(Date.now());
    router.refresh();
    setBusy(null);
  };

  const remove = async (slot: number) => {
    if (!window.confirm(`Remove photo ${slot}?`)) return;
    setBusy(slot);
    await fetch(`/api/admin/products/${productId}/images?slot=${slot}`, { method: "DELETE" });
    setBust(Date.now());
    router.refresh();
    setBusy(null);
  };

  return (
    <div className="mt-8 max-w-3xl border-t border-burnt/20 pt-6">
      <h2 className="text-xl">Photos</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Each slot saves as <code dir="ltr">/media/products/{slug}-N.jpg</code>. Slots without a photo
        show the generated wood placeholder in the shop.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-4">
        {[1, 2, 3].map((slot) => {
          const path = `/media/products/${slug}-${slot}.jpg`;
          const has = existing.includes(path);
          return (
            <div key={slot} className="border border-burnt/20 bg-paper p-2">
              <div className="relative aspect-square bg-sand">
                {has ? (
                  <Image
                    src={`${path}?v=${bust}`}
                    alt={`${slug} photo ${slot}`}
                    fill
                    sizes="200px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-xs text-ink-soft">
                    placeholder
                  </span>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <label className="cursor-pointer font-semibold text-palm hover:underline">
                  {busy === slot ? "Working…" : has ? "Replace" : "Upload"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={busy !== null}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void upload(slot, f);
                      e.target.value = "";
                    }}
                  />
                </label>
                {has && (
                  <button
                    onClick={() => remove(slot)}
                    disabled={busy !== null}
                    className="font-semibold text-clay hover:underline disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
