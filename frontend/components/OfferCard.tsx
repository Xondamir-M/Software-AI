import Link from "next/link";

export default function OfferCard({ offer }: { offer: any }) {
  return (
    <Link
      href={`/product/${offer.id}`}
      className="block rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-medium text-slate-900">{offer.product_name_original}</p>
          {offer.brand && <p className="text-xs text-slate-500">{offer.brand}</p>}
        </div>
        {offer.discount_percentage && (
          <span className="rounded bg-orange-100 px-2 py-1 text-xs font-semibold text-orange-700">
            -{Math.round(offer.discount_percentage)}%
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-bold text-emerald-600">
        {offer.promotional_price.toLocaleString()} UZS
      </p>
      {offer.regular_price && (
        <p className="text-sm text-slate-400 line-through">
          {offer.regular_price.toLocaleString()} UZS
        </p>
      )}
      {offer.valid_until && (
        <p className="mt-2 text-xs text-slate-500">Until {offer.valid_until}</p>
      )}
      {offer.is_demo && (
        <span className="mt-2 inline-block rounded bg-orange-100 px-2 py-1 text-xs text-orange-700">
          DEMO
        </span>
      )}
    </Link>
  );
}