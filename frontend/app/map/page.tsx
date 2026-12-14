"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function MapPage() {
  const [branches, setBranches] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/branches`)
      .then((r) => r.json())
      .then((data) => setBranches(data))
      .catch(() => {});
  }, []);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Store Locations</h1>
      <p className="mt-1 text-slate-600">{branches.length} verified branches</p>
      <div className="mt-6">
        <MapView branches={branches} />
      </div>
    </main>
  );
}