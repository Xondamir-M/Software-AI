import { fetchBrochures, fetchRetailers } from "@/lib/api";

export default async function BrochuresPage() {
  const [brochures, retailers] = await Promise.all([
    fetchBrochures(),
    fetchRetailers(),
  ]);
  const retailerMap: Record<string, string> = {};
  for (const r of retailers) retailerMap[r.id] = r.name;

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Promotional Brochures</h1>
      {brochures.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed p-8 text-center text-slate-500">
          No brochures uploaded yet.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brochures.map((b: any) => (
            <div key={b.id} className="rounded-xl border bg-white p-4 shadow-sm">
              <p className="font-semibold">{b.title}</p>
              <p className="text-sm text-slate-500">
                {retailerMap[b.retailer_id] || "Unknown"}
              </p>
              {b.valid_from && b.valid_until && (
                <p className="mt-2 text-xs text-slate-500">
                  {b.valid_from} → {b.valid_until}
                </p>
              )}
              <span className="mt-2 inline-block rounded bg-slate-100 px-2 py-1 text-xs">
                {b.status}
              </span>
              {b.source_url && (
                <a
                  href={b.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 block text-xs text-emerald-600"
                >
                  View original →
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}