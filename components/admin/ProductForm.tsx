"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type ProductFormValues = {
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number;
  compareAtPrice: number | null;
  category: string;
  woodType: string;
  dimensions: string;
  leadTimeDays: number;
  allowsPersonalization: boolean;
  personalizationFee: number;
  personalizationMax: number;
  stock: number;
  featured: boolean;
};

const EMPTY: ProductFormValues = {
  slug: "",
  nameAr: "",
  nameEn: "",
  descriptionAr: "",
  descriptionEn: "",
  price: 100,
  compareAtPrice: null,
  category: "keychains",
  woodType: "olive",
  dimensions: "",
  leadTimeDays: 3,
  allowsPersonalization: true,
  personalizationFee: 0,
  personalizationMax: 30,
  stock: 10,
  featured: false,
};

export default function ProductForm({
  id,
  initial,
  categories,
}: {
  id?: string;
  initial?: ProductFormValues;
  categories: { slug: string; nameEn: string }[];
}) {
  const router = useRouter();
  const [v, setV] = useState<ProductFormValues>(initial ?? EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) =>
    setV((s) => ({ ...s, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch(id ? `/api/admin/products/${id}` : "/api/admin/products", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(v),
    }).catch(() => null);
    if (res?.ok) {
      router.push("/admin/products");
      router.refresh();
      return;
    }
    const data = (await res?.json().catch(() => null)) as { error?: string } | null;
    setError(
      data?.error === "slug_taken"
        ? "That slug is already used by another product."
        : "Check the fields — something is invalid."
    );
    setBusy(false);
  };

  const input = "hairline w-full bg-sand px-3 py-2 text-sm";
  const label = "block text-sm";
  const caption = "mb-1 block font-semibold";

  return (
    <form onSubmit={submit} className="mt-6 grid max-w-3xl gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          <span className={caption}>Slug (kebab-case, sets photo file names)</span>
          <input value={v.slug} onChange={(e) => set("slug", e.target.value)} required pattern="[a-z0-9]+(-[a-z0-9]+)*" dir="ltr" className={input} />
        </label>
        <label className={label}>
          <span className={caption}>Category</span>
          <select value={v.category} onChange={(e) => set("category", e.target.value)} className={input}>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.nameEn}</option>
            ))}
          </select>
        </label>
        <label className={label}>
          <span className={caption}>Name (Arabic)</span>
          <input value={v.nameAr} onChange={(e) => set("nameAr", e.target.value)} required dir="rtl" className={input} />
        </label>
        <label className={label}>
          <span className={caption}>Name (English)</span>
          <input value={v.nameEn} onChange={(e) => set("nameEn", e.target.value)} required className={input} />
        </label>
      </div>
      <label className={label}>
        <span className={caption}>Description (Arabic)</span>
        <textarea value={v.descriptionAr} onChange={(e) => set("descriptionAr", e.target.value)} required rows={3} dir="rtl" className={input} />
      </label>
      <label className={label}>
        <span className={caption}>Description (English)</span>
        <textarea value={v.descriptionEn} onChange={(e) => set("descriptionEn", e.target.value)} required rows={3} className={input} />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className={label}>
          <span className={caption}>Price (EGP)</span>
          <input type="number" min={1} value={v.price} onChange={(e) => set("price", Number(e.target.value))} required className={input} />
        </label>
        <label className={label}>
          <span className={caption}>Compare-at price (optional)</span>
          <input
            type="number"
            min={1}
            value={v.compareAtPrice ?? ""}
            onChange={(e) => set("compareAtPrice", e.target.value === "" ? null : Number(e.target.value))}
            className={input}
          />
        </label>
        <label className={label}>
          <span className={caption}>Stock</span>
          <input type="number" min={0} value={v.stock} onChange={(e) => set("stock", Number(e.target.value))} required className={input} />
        </label>
        <label className={label}>
          <span className={caption}>Wood type</span>
          <input value={v.woodType} onChange={(e) => set("woodType", e.target.value)} required className={input} placeholder="olive, palm, cedar…" />
        </label>
        <label className={label}>
          <span className={caption}>Dimensions</span>
          <input value={v.dimensions} onChange={(e) => set("dimensions", e.target.value)} required className={input} placeholder="10 × 10 cm" />
        </label>
        <label className={label}>
          <span className={caption}>Lead time (days)</span>
          <input type="number" min={0} value={v.leadTimeDays} onChange={(e) => set("leadTimeDays", Number(e.target.value))} required className={input} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={v.allowsPersonalization} onChange={(e) => set("allowsPersonalization", e.target.checked)} />
          Allows personalization
        </label>
        <label className={label}>
          <span className={caption}>Personalization fee (EGP)</span>
          <input type="number" min={0} value={v.personalizationFee} onChange={(e) => set("personalizationFee", Number(e.target.value))} className={input} />
        </label>
        <label className={label}>
          <span className={caption}>Max characters</span>
          <input type="number" min={0} max={60} value={v.personalizationMax} onChange={(e) => set("personalizationMax", Number(e.target.value))} className={input} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={v.featured} onChange={(e) => set("featured", e.target.checked)} />
        Featured
      </label>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={busy} className="press bg-burnt px-6 py-2.5 text-sm font-bold text-paper disabled:opacity-50">
          {busy ? "Saving…" : id ? "Save changes" : "Create product"}
        </button>
        {error && <p role="alert" className="text-sm font-semibold text-clay">{error}</p>}
      </div>
    </form>
  );
}
