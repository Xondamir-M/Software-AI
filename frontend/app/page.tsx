import Link from "next/link";
import { fetchOffers, fetchRetailers } from "@/lib/api";
import OfferCard from "@/components/OfferCard";

export default async function HomePage() {
  const [offers, retailers] = await Promise.all([
    fetchOffers({ limit: "12" }),
    fetchRetailers(),
  ]);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <section className="py-12 text-center">
        <h1 className="text-4xl font-bold text-slate-900">
          Find the Best Prices in Fergana.
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Compare weekly supermarket promotions and save money on everyday shopping.
        </p>
        <form action="/search" className="mt-8 flex justify-center">
          <input
            type="search"
            name="q"
            placeholder="Search products in Uzbek, Russian, or English..."
            className="w-full max-w-xl rounded-xl border border-slate-300 px-4 py-3 shadow-sm focus:border-emerald-500 focus:outline-none"
          />
        </form>
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-semibold text-slate-800">
          Participating Supermarkets
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {retailers.map((r: any) => (
            <div key={r.id} className="rounded-xl border bg-white p-4 shadow-sm">
              <p className="font-semibold">{r.name}</p>
              {r.description && (
                <p className="mt-1 text-sm text-slate-500">{r.description}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold text-slate-800">
          Latest Verified Offers
        </h2>
        {offers.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center text-slate-500">
            No approved offers yet. Administrators can upload a brochure in the admin panel.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((o: any) => (
              <OfferCard key={o.id} offer={o} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-12 rounded-xl bg-emerald-50 p-6 text-center">
        <h2 className="text-xl font-semibold text-slate-800">Need help choosing?</h2>
        <p className="mt-1 text-slate-600">
          Ask our AI shopping assistant in Uzbek, Russian, or English.
        </p>
        <Link
          href="/assistant"
          className="mt-4 inline-block rounded-lg bg-emerald-600 px-6 py-2 text-white hover:bg-emerald-700"
        >
          Open Assistant
        </Link>
      </section>
    </main>
  );
}