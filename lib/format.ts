import type { Locale } from "./types";

export function price(n: number | null, locale: Locale) {
  if (n === null || n === undefined) return locale === "ar" ? "السعر عند الطلب" : "Price on request";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
}

export function pick<T extends Record<string, unknown>>(obj: T, field: string, locale: Locale): string {
  const v = obj[`${field}_${locale}`] ?? obj[`${field}_en`];
  return typeof v === "string" && v ? v : String(obj[`${field}_en`] ?? "");
}

export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 80);
}
