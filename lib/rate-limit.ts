import "server-only";
import { headers } from "next/headers";

type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

export async function clientIp() {
  const h = await headers();
  const real = h.get("x-real-ip");
  if (real) return real.trim();
  const fwd = (h.get("x-forwarded-for") || "").split(",").map((x) => x.trim()).filter(Boolean);
  return fwd[fwd.length - 1] || "unknown";
}

export function hit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 10000) for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

export async function allow(scope: string, limit: number, windowMs: number) {
  const perIp = hit(`${scope}:${await clientIp()}`, limit, windowMs);
  const global = hit(`${scope}:*`, limit * 40, windowMs);
  return perIp && global;
}
