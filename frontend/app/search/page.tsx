import { fetchOffers, fetchRetailers } from "@/lib/api";
import OfferCard from "@/components/OfferCard";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Record<string, string>;
}) {
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(searchParams)) {
    if (v) params[k] = v;
  }
  const [offers, retailers] = await Promise.all([
    fetchOffers(params),
    fetchRetailers(),
  ]);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Search Offers</h1>

      <form
        className="mt-4 grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-4"
        action="/search"
      >
        <input
          name="q"
          defaultValue={searchParams.q || ""}
          placeholder="Product name..."
          className="rounded border px-3 py-2"
        />
        <select
          name="retailer_id"
          defaultValue={searchParams.retailer_id || ""}
          className="rounded border px-3 py-2"
        >
          <option value="">All retailers</option>
          {retailers.map((r: any) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={searchParams.sort || "cheapest"}
          className="rounded border px-3 py-2"
        >
          <option value="cheapest">Cheapest first</option>
          <option value="expensive">Most expensive</option>
          <option value="discount">Highest discount</option>
          <option value="expiring">Expiring soon</option>
        </select>
        <button
          type="submit"
          className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
        >
          Filter
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-500">{offers.length} offers found</p>

      {offers.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-slate-500">
          No offers match your search.
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((o: any) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </div>
      )}
    </main>
  );
}