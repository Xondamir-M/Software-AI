"use client";
import { useEffect, useState } from "react";
import { getToken } from "@/lib/api";

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [retailers, setRetailers] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const token = getToken();

  useEffect(() => {
    if (!token) {
      window.location.href = "/login";
      return;
    }
    refresh();
  }, []);

  const refresh = async () => {
    const headers = { Authorization: `Bearer ${token}` };
    const [s, p, r] = await Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/stats`, { headers }).then((x) => x.json()),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/offers?status=pending`, { headers }).then((x) => x.json()),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/retailers`).then((x) => x.json()),
    ]);
    setStats(s);
    setPending(p);
    setRetailers(r);
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUploading(true);
    setMessage("");
    const form = new FormData(e.currentTarget);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/brochures`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    if (res.ok) {
      setMessage("Brochure uploaded. AI extraction running in background.");
      (e.target as HTMLFormElement).reset();
    } else {
      setMessage("Upload failed.");
    }
    setUploading(false);
  };

  const approve = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/offers/${id}/approve`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    refresh();
  };

  const reject = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/offers/${id}/reject`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    refresh();
  };

  if (!stats) return <main className="mx-auto max-w-6xl p-6">Loading...</main>;

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <section className="mt-6 grid gap-4 sm:grid-cols-5">
        {Object.entries(stats).map(([k, v]) => (
          <div key={k} className="rounded-xl border bg-white p-4 text-center">
            <p className="text-2xl font-bold">{String(v)}</p>
            <p className="text-xs text-slate-500">{k}</p>
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-xl border bg-white p-6">
        <h2 className="text-xl font-semibold">Upload Brochure</h2>
        <form onSubmit={handleUpload} className="mt-4 grid gap-3 sm:grid-cols-2">
          <select name="retailer_id" required className="rounded border px-3 py-2">
            <option value="">Select retailer...</option>
            {retailers.map((r: any) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <input
            name="title"
            placeholder="Brochure title"
            required
            className="rounded border px-3 py-2"
          />
          <input name="valid_from" type="date" className="rounded border px-3 py-2" />
          <input name="valid_until" type="date" className="rounded border px-3 py-2" />
          <input
            name="file"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            required
            className="rounded border px-3 py-2"
          />
          <button
            type="submit"
            disabled={uploading}
            className="rounded bg-emerald-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload & Extract"}
          </button>
        </form>
        {message && <p className="mt-3 text-sm text-emerald-600">{message}</p>}
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          Pending Offers ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="mt-4 text-slate-500">No pending offers.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {pending.map((o: any) => (
              <div key={o.id} className="rounded-xl border bg-white p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{o.product_name_original}</p>
                    <p className="text-sm text-slate-500">
                      {o.promotional_price.toLocaleString()} {o.currency}
                      {o.regular_price && ` (was ${o.regular_price.toLocaleString()})`}
                    </p>
                    <p className="text-xs text-slate-400">
                      Confidence: {(o.confidence_score * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => approve(o.id)}
                      className="rounded bg-emerald-600 px-3 py-1 text-sm text-white"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => reject(o.id)}
                      className="rounded bg-red-600 px-3 py-1 text-sm text-white"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}