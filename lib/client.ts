export type StoredSeat = { token: string; role: "a" | "b" };

export function seatKey(id: string): string {
  return `cct:${id}`;
}

export function readSeat(id: string): StoredSeat | null {
  try {
    const raw = localStorage.getItem(seatKey(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSeat;
    if (!parsed?.token || (parsed.role !== "a" && parsed.role !== "b")) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeSeat(id: string, seat: StoredSeat): void {
  localStorage.setItem(seatKey(id), JSON.stringify(seat));
}

export function withCurrentSearch(path: string): string {
  if (typeof window === "undefined") return path;
  const search = window.location.search;
  if (!search) return path;
  return path.includes("?") ? `${path}&${search.slice(1)}` : `${path}${search}`;
}

export async function api<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  if (token) headers.set("x-player-token", token);
  const response = await fetch(path, { ...init, headers, cache: "no-store" });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}
