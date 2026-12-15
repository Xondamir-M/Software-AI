const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function fetchOffers(params: Record<string, string> = {}) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${API_URL}/offers?${qs}`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export async function fetchOffer(id: string) {
  const res = await fetch(`${API_URL}/offers/${id}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchRetailers() {
  const res = await fetch(`${API_URL}/retailers`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export async function fetchBrochures() {
  const res = await fetch(`${API_URL}/brochures`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export async function fetchBranches() {
  const res = await fetch(`${API_URL}/branches`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
}