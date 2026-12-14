import { fetchOffer } from "@/lib/api";
import { notFound } from "next/navigation";

export default async function ProductPage({ params }: { params: { id: string } }) {
  const offer = await fetchOffer(params.id);
  if (!offer) notFound();

  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold">{offer.product_name_original}</h1>
        {offer.product_name_normalized && (
          <p className="mt-1 text-slate-500">{offer.product_name_normalized}</p>
        )}

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-4xl font-bold text-emerald-600">
              {offer.promotional_price.toLocaleString()} {offer.currency}
            </p>
            {offer.regular_price && (
              <p className="mt-1 text-lg text-slate-400 line-through">
                {offer.regular_price.toLocaleString()} {offer.currency}
              </p>
            )}
            {offer.discount_percentage && (
              <p className="mt-2 inline-block rounded bg-orange-100 px-2 py-1 text-sm font-semibold text-orange-700">
                -{Math.round(offer.discount_percentage)}%
              </p>
            )}
          </div>

          <dl className="space-y-2 text-sm">
            {offer.brand && (
              <>
                <dt className="text-slate-500">Brand</dt>
                <dd>{offer.brand}</dd>
              </>
            )}
            {offer.quantity && offer.unit && (
              <>
                <dt className="text-slate-500">Size</dt>
                <dd>
                  {offer.quantity} {offer.unit}
                </dd>
              </>
            )}
            {offer.category && (
              <>
                <dt className="text-slate-500">Category</dt>
                <dd>{offer.category}</dd>
              </>
            )}
            {offer.valid_from && (
              <>
                <dt className="text-slate-500">Valid from</dt>
                <dd>{offer.valid_from}</dd>
              </>
            )}
            {offer.valid_until && (
              <>
                <dt className="text-slate-500">Valid until</dt>
                <dd>{offer.valid_until}</dd>
              </>
            )}
            <dt className="text-slate-500">Confidence</dt>
            <dd>{(offer.confidence_score * 100).toFixed(0)}%</dd>
          </dl>
        </div>

        {offer.is_demo && (
          <div className="mt-6 rounded-lg bg-orange-50 p-4 text-sm text-orange-700">
            ⚠️ This is a DEMO offer — not real data.
          </div>
        )}
      </div>
    </main>
  );
}