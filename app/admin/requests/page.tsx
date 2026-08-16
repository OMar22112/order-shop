import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";
import RequestStatusControl from "@/components/admin/RequestStatusControl";

export const metadata = { title: "Admin — Custom requests", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  if (!(await isAdmin())) redirect("/admin");
  const requests = await prisma.customRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <AdminNav />
      <h1 className="text-3xl">Custom requests</h1>
      <ul className="mt-6 space-y-4">
        {requests.map((r) => (
          <li key={r.id} className="border border-burnt/20 bg-paper p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">
                  {r.name}
                  <span className="ms-3 text-sm font-normal text-ink-soft" dir="ltr">{r.phone}</span>
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {r.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
                </p>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={`https://wa.me/2${r.phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-bold text-palm hover:underline"
                >
                  WhatsApp →
                </a>
                <RequestStatusControl id={r.id} status={r.status} />
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm">{r.description}</p>
            {r.referenceImageUrl && (
              <a
                href={r.referenceImageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm font-semibold text-palm hover:underline"
              >
                Reference image →
              </a>
            )}
          </li>
        ))}
        {requests.length === 0 && (
          <li className="border border-burnt/20 bg-paper p-8 text-center text-ink-soft">
            No custom requests yet.
          </li>
        )}
      </ul>
    </div>
  );
}
