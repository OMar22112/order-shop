"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).catch(() => null);
    if (res?.ok) {
      router.refresh();
    } else {
      setError(res?.status === 429 ? "Too many attempts — wait a few minutes." : "Wrong email or password.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-20 grid w-full max-w-sm gap-4 border border-burnt/20 bg-paper p-8">
      <h1 className="text-2xl">Admin login</h1>
      <label className="block text-sm">
        <span className="mb-1 block font-semibold">Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="hairline w-full bg-sand px-3 py-2" />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-semibold">Password</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="hairline w-full bg-sand px-3 py-2" />
      </label>
      <button type="submit" disabled={busy} className="press bg-burnt py-2.5 font-bold text-paper disabled:opacity-50">
        {busy ? "Signing in…" : "Sign in"}
      </button>
      {error && <p role="alert" className="text-sm font-semibold text-clay">{error}</p>}
    </form>
  );
}
