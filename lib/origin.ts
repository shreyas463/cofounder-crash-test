import { headers } from "next/headers";

function firstHeader(value: string | null): string {
  return value?.split(",")[0]?.trim() ?? "";
}

export async function requestOrigin(): Promise<string> {
  const configured = process.env.PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (configured) return configured;

  const h = await headers();
  const host = firstHeader(h.get("x-forwarded-host")) || firstHeader(h.get("host")) || "localhost:3000";
  const local = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const proto = firstHeader(h.get("x-forwarded-proto")) || (local ? "http" : "https");
  return `${proto}://${host}`;
}

export function absoluteUrl(origin: string, path: string): string {
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
