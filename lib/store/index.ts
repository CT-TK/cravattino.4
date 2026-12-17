import "server-only";
import crypto from "node:crypto";
import { useSupabase } from "../config";
import type { Driver } from "./driver";
import { fileDriver } from "./file-driver";
import { supabaseDriver } from "./supabase-driver";
import { defaultSettings, seedCategories, seedLookbook, seedProducts } from "../seed";
import type { Category, LookbookItem, Product, Quote, Settings, Subscriber } from "../types";

export const driver = (): Driver => (useSupabase() ? supabaseDriver : fileDriver);

let seeded: Promise<void> | null = null;
async function ensureSeeded() {
  if (!seeded) {
    seeded = (async () => {
      const d = driver();
      const s = await d.get("settings", "settings");
      if (s) return;
      await d.put("settings", defaultSettings);
      for (const c of seedCategories) await d.put("categories", c);
      for (const p of seedProducts) await d.put("products", p);
      for (const l of seedLookbook) await d.put("lookbook", l);
    })().catch((e) => {
      seeded = null;
      throw e;
    });
  }
  return seeded;
}

export const newId = () => crypto.randomUUID();

export async function getSettings(): Promise<Settings> {
  await ensureSeeded();
  const s = await driver().get("settings", "settings");
  return {
    ...defaultSettings,
    ...s,
    social: { ...defaultSettings.social, ...s?.social },
    business: { ...defaultSettings.business, ...s?.business },
    home: { ...defaultSettings.home, ...s?.home }
  };
}
export async function saveSettings(s: Settings) {
  await driver().put("settings", { ...s, id: "settings" });
}

export async function listCategories(includeHidden = false): Promise<Category[]> {
  await ensureSeeded();
  const all = await driver().list("categories");
  return all.filter((c) => includeHidden || !c.hidden).sort((a, b) => a.sort - b.sort);
}
export async function getCategoryBySlug(slug: string) {
  return (await listCategories()).find((c) => c.slug === slug) || null;
}
export const saveCategory = (c: Category) => driver().put("categories", c);
export const deleteCategory = (id: string) => driver().remove("categories", id);

export async function listProducts(opts: { includeHidden?: boolean } = {}): Promise<Product[]> {
  await ensureSeeded();
  const all = await driver().list("products");
  return all.filter((p) => opts.includeHidden || !p.hidden).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
export async function getProductBySlug(slug: string, includeHidden = false) {
  return (await listProducts({ includeHidden })).find((p) => p.slug === slug) || null;
}
export async function getProduct(id: string) {
  await ensureSeeded();
  return driver().get("products", id);
}
export const saveProduct = (p: Product) => driver().put("products", p);
export const deleteProduct = (id: string) => driver().remove("products", id);

export async function listLookbook(): Promise<LookbookItem[]> {
  await ensureSeeded();
  return (await driver().list("lookbook")).sort((a, b) => a.sort - b.sort);
}
export const saveLookbook = (l: LookbookItem) => driver().put("lookbook", l);
export const deleteLookbook = (id: string) => driver().remove("lookbook", id);

export async function listQuotes(): Promise<Quote[]> {
  return (await driver().list("quotes")).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
export const getQuote = (id: string) => driver().get("quotes", id);
export const saveQuote = (q: Quote) => driver().put("quotes", q);
export const deleteQuote = (id: string) => driver().remove("quotes", id);

export async function listSubscribers(): Promise<Subscriber[]> {
  return (await driver().list("subscribers")).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
export async function addSubscriber(s: Subscriber): Promise<"added" | "exists"> {
  const all = await driver().list("subscribers");
  if (all.some((x) => x.phone === s.phone)) return "exists";
  await driver().put("subscribers", s);
  return "added";
}
export const deleteSubscriber = (id: string) => driver().remove("subscribers", id);
export async function deleteSubscriberByPhone(phone: string) {
  const all = await driver().list("subscribers");
  const hit = all.filter((x) => x.phone === phone);
  for (const h of hit) await driver().remove("subscribers", h.id);
  return hit.length > 0;
}

export function mediaUrl(path: string) {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("/")) return path;
  return driver().publicUrl(path);
}
