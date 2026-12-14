import { fetchRetailers } from "@/lib/api";

export default async function RetailersPage() {
  const retailers = await fetchRetailers();
  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Supermarkets</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {retailers.map((r: any) => (
          <div key={r.id} className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">{r.name}</h2>
            {r.description && <p className="mt-2 text-slate-600">{r.description}</p>}
            {r.website && (
              <a
                href={r.website}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-emerald-600"
              >
                Visit website →
              </a>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}