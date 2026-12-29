const CONTROL = /[\u0000-\u001F\u007F]/g;

export function cleanText(input: unknown, max: number, min = 1): string | null {
  if (typeof input !== "string") return null;
  const value = input.replace(CONTROL, "").replace(/\s+/g, " ").trim();
  if (value.length < min || value.length > max) return null;
  return value;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 80);
  }
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 80);
  return "unknown";
}

export function readToken(request: Request): string | null {
  const header = request.headers.get("x-player-token")?.trim() ?? "";
  if (header.length < 16 || header.length > 128) return null;
  return header;
}
