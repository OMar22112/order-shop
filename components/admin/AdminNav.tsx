"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/requests", label: "Custom requests" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };
  return (
    <nav className="mb-8 flex flex-wrap items-center gap-1 border-b border-burnt/20 pb-3 text-sm">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`px-3 py-1.5 font-semibold ${
            pathname === l.href ? "bg-burnt text-paper" : "hover:bg-burnt/10"
          }`}
        >
          {l.label}
        </Link>
      ))}
      <span className="flex-1" />
      <Link href="/" className="px-3 py-1.5 text-ink-soft hover:underline">← Shop</Link>
      <button onClick={logout} className="px-3 py-1.5 font-semibold text-clay hover:underline">
        Log out
      </button>
    </nav>
  );
}
