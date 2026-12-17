"use server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin-guard";
import { allow, hit } from "@/lib/rate-limit";
import { randomName, readUpload } from "@/lib/files";
import { safeHex } from "@/lib/art";
import { slugify } from "@/lib/format";
import { normalizeLebanesePhone } from "@/lib/phone";
import {
  deleteCategory, deleteLookbook, deleteProduct, deleteQuote, deleteSubscriber, driver, getProduct, getQuote, getSettings,
  listCategories, listLookbook, listProducts, newId, saveCategory, saveLookbook, saveProduct, saveQuote, saveSettings
} from "@/lib/store";
import type { Art, Category, Color, LookbookItem, Product, QuoteStatus } from "@/lib/types";

const arts: Art[] = ["tie", "bowtie", "shirt", "polo", "jacket", "vest", "scarf", "pocket", "belt", "cufflinks", "trousers", "giftbox"];
const occasionList = ["fathers-day", "birthday", "wedding", "christmas", "corporate"];
const s = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function loginAction(_: unknown, fd: FormData): Promise<{ error?: string }> {
  if (!(await allow("login", 5, 15 * 60 * 1000)) || !hit("login:global", 30, 15 * 60 * 1000)) {
    return { error: "Too many attempts. Wait 15 minutes and try again." };
  }
  const password = String(fd.get("password") || "");
  const encoded = process.env.ADMIN_PASSWORD_HASH || "";
  let hash = "";
  try {
    hash = Buffer.from(encoded, "base64").toString("utf8");
  } catch {}
  await new Promise((r) => setTimeout(r, 400));
  if (!hash.startsWith("$2") || !password || !(await bcrypt.compare(password, hash))) {
    return { error: "The password is not correct." };
  }
  const token = await createSession();
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

function parseColors(raw: string): Color[] {
  return raw.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 20).map((line) => {
    const [en = "", ar = "", hex = ""] = line.split("|").map((x) => x.trim());
    return { id: slugify(en) || newId().slice(0, 8), name_en: en.slice(0, 40), name_ar: ar.slice(0, 40), hex: safeHex(hex, "#1F2A44") };
  });
}

async function uploadImages(fd: FormData, field: string, folder: string) {
  const out: string[] = [];
  for (const f of fd.getAll(field).slice(0, 8)) {
    if (!(f instanceof File) || f.size === 0) continue;
    const r = await readUpload(f, { maxBytes: 8 * 1024 * 1024, allow: ["jpg", "png", "webp"] });
    if (!r.ok || !r.file) throw new Error("Images must be JPG, PNG or WebP files under 8 MB.");
    out.push(await driver().saveFile("public", `${folder}/${randomName(r.file.ext)}`, r.file.buf, r.file.type));
  }
  return out;
}

export async function saveProductAction(_: unknown, fd: FormData): Promise<{ error?: string }> {
  await requireAdmin();
  const id = s(fd, "id", 64);
  const existing = id ? await getProduct(id) : null;
  const name_en = s(fd, "name_en", 120);
  if (!name_en) return { error: "Enter the English product name." };
  const slug = slugify(s(fd, "slug", 80) || name_en);
  if (!slug) return { error: "Enter a web address (slug) using English letters." };
  const all = await listProducts({ includeHidden: true });
  if (all.some((p) => p.slug === slug && p.id !== existing?.id)) return { error: "Another product already uses this web address. Change the slug." };
  const priceRaw = s(fd, "price", 20);
  const price = priceRaw === "" ? null : Number(priceRaw);
  if (price !== null && (!Number.isFinite(price) || price < 0 || price > 100000)) return { error: "Enter a valid price or leave it empty." };
  const art = s(fd, "art", 20) as Art;
  let images: string[] = [];
  try {
    images = await uploadImages(fd, "images", "products");
  } catch (e) {
    return { error: (e as Error).message };
  }
  const remove = new Set(fd.getAll("remove_image").map(String));
  const kept = (existing?.images || []).filter((i) => !remove.has(i));
  for (const r of remove) if (existing?.images.includes(r)) await driver().deleteFile("public", r);
  const p: Product = {
    id: existing?.id || newId(),
    slug,
    category: s(fd, "category", 80),
    name_en,
    name_ar: s(fd, "name_ar", 120),
    desc_en: s(fd, "desc_en"),
    desc_ar: s(fd, "desc_ar"),
    price,
    colors: parseColors(s(fd, "colors", 2000)),
    sizes: s(fd, "sizes", 300).split(",").map((x) => x.trim()).filter(Boolean).slice(0, 20),
    fabric_en: s(fd, "fabric_en"),
    fabric_ar: s(fd, "fabric_ar"),
    care_en: s(fd, "care_en"),
    care_ar: s(fd, "care_ar"),
    images: [...kept, ...images].slice(0, 12),
    art: arts.includes(art) ? art : "tie",
    occasions: fd.getAll("occasions").map(String).filter((o) => occasionList.includes(o)),
    is_new: fd.get("is_new") === "on",
    hidden: fd.get("hidden") === "on",
    demo: false,
    created_at: existing?.created_at || new Date().toISOString()
  };
  await saveProduct(p);
  redirect(`/admin/products/${p.id}?saved=${existing ? "1" : "new"}`);
}

export async function deleteProductAction(fd: FormData) {
  await requireAdmin();
  const p = await getProduct(s(fd, "id", 64));
  if (p) {
    for (const i of p.images) await driver().deleteFile("public", i);
    await deleteProduct(p.id);
  }
  redirect("/admin/products?deleted=1");
}

export async function toggleProductAction(fd: FormData) {
  await requireAdmin();
  const p = await getProduct(s(fd, "id", 64));
  if (p) {
    p.hidden = !p.hidden;
    await saveProduct(p);
  }
  redirect("/admin/products");
}

export async function hideDemoAction() {
  await requireAdmin();
  for (const p of await listProducts({ includeHidden: true })) if (p.demo) await deleteProduct(p.id);
  for (const l of await listLookbook()) if (l.demo) await deleteLookbook(l.id);
  redirect("/admin?demo=removed");
}

export async function saveCategoryAction(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id", 64);
  const cats = await listCategories(true);
  const existing = cats.find((c) => c.id === id);
  const name_en = s(fd, "name_en", 60);
  const slug = slugify(s(fd, "slug", 60) || name_en);
  if (!name_en || !slug || cats.some((c) => c.slug === slug && c.id !== existing?.id)) redirect("/admin/categories?error=1");
  let image = existing?.image;
  try {
    const up = await uploadImages(fd, "image", "categories");
    if (up[0]) {
      if (image) await driver().deleteFile("public", image);
      image = up[0];
    }
  } catch {
    redirect("/admin/categories?error=2");
  }
  if (fd.get("remove_image") === "on" && image) {
    await driver().deleteFile("public", image);
    image = undefined;
  }
  const art = s(fd, "art", 20) as Art;
  const c: Category = {
    id: existing?.id || newId(),
    slug,
    name_en,
    name_ar: s(fd, "name_ar", 60),
    sort: Number(s(fd, "sort", 4)) || 0,
    art: arts.includes(art) ? art : "tie",
    image,
    hidden: fd.get("hidden") === "on"
  };
  await saveCategory(c);
  redirect("/admin/categories?saved=1");
}

export async function deleteCategoryAction(fd: FormData) {
  await requireAdmin();
  await deleteCategory(s(fd, "id", 64));
  redirect("/admin/categories?deleted=1");
}

export async function saveLookAction(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id", 64);
  const existing = (await listLookbook()).find((l) => l.id === id);
  let image = existing?.image;
  try {
    const up = await uploadImages(fd, "image", "lookbook");
    if (up[0]) {
      if (image) await driver().deleteFile("public", image);
      image = up[0];
    }
  } catch {
    redirect("/admin/lookbook?error=2");
  }
  if (fd.get("remove_image") === "on" && image) {
    await driver().deleteFile("public", image);
    image = undefined;
  }
  const art = s(fd, "art", 20) as Art;
  const l: LookbookItem = {
    id: existing?.id || newId(),
    image,
    art: arts.includes(art) ? art : "jacket",
    tint: safeHex(s(fd, "tint", 7), "#1F2A44"),
    caption_en: s(fd, "caption_en", 200),
    caption_ar: s(fd, "caption_ar", 200),
    product_ids: fd.getAll("product_ids").map(String).slice(0, 10),
    sort: Number(s(fd, "sort", 4)) || 0,
    demo: false
  };
  if (!l.caption_en) redirect("/admin/lookbook?error=1");
  await saveLookbook(l);
  redirect("/admin/lookbook?saved=1");
}

export async function deleteLookAction(fd: FormData) {
  await requireAdmin();
  const l = (await listLookbook()).find((x) => x.id === s(fd, "id", 64));
  if (l?.image) await driver().deleteFile("public", l.image);
  if (l) await deleteLookbook(l.id);
  redirect("/admin/lookbook?deleted=1");
}

export async function saveHomepageAction(fd: FormData) {
  await requireAdmin();
  const st = await getSettings();
  const h = { ...st.home };
  for (const k of Object.keys(h) as (keyof typeof h)[]) {
    if (k === "hero_image" || k === "campaign_image") continue;
    if (fd.has(k)) h[k] = s(fd, k, 400);
  }
  if (!h.campaign_link.startsWith("/") || h.campaign_link.startsWith("//")) h.campaign_link = "/new";
  try {
    const hero = await uploadImages(fd, "hero_image", "home");
    if (hero[0]) h.hero_image = hero[0];
    const camp = await uploadImages(fd, "campaign_image", "home");
    if (camp[0]) h.campaign_image = camp[0];
  } catch {
    redirect("/admin/homepage?error=1");
  }
  if (fd.get("remove_hero") === "on") h.hero_image = "";
  if (fd.get("remove_campaign") === "on") h.campaign_image = "";
  await saveSettings({ ...st, home: h });
  redirect("/admin/homepage?saved=1");
}

export async function saveSettingsAction(fd: FormData) {
  await requireAdmin();
  const st = await getSettings();
  const wa = s(fd, "whatsapp", 24);
  const whatsapp = wa ? normalizeLebanesePhone(wa) : "";
  if (wa && !whatsapp) redirect("/admin/settings?error=phone");
  const url = (k: string) => {
    const v = s(fd, k, 200);
    return /^https:\/\/[\w.-]+\.[a-z]{2,}(\/[\w\-./?=&%@]*)?$/i.test(v) ? v : "";
  };
  const email = s(fd, "email", 120);
  await saveSettings({
    ...st,
    whatsapp: whatsapp || "",
    announcement_en: s(fd, "announcement_en", 160),
    announcement_ar: s(fd, "announcement_ar", 160),
    delivery_en: s(fd, "delivery_en", 800),
    delivery_ar: s(fd, "delivery_ar", 800),
    social: { instagram: url("instagram"), tiktok: url("tiktok"), facebook: url("facebook") },
    business: {
      legal_name: s(fd, "legal_name", 120),
      trade_name: s(fd, "trade_name", 80) || "Cravattino",
      cr_number: s(fd, "cr_number", 60),
      address_en: s(fd, "address_en", 300),
      address_ar: s(fd, "address_ar", 300),
      phone: s(fd, "phone", 24),
      email: z.string().email().safeParse(email).success ? email : "",
      hours_en: s(fd, "hours_en", 200),
      hours_ar: s(fd, "hours_ar", 200)
    },
    policy_version: /^\d{4}-\d{2}-\d{2}$/.test(s(fd, "policy_version", 10)) ? s(fd, "policy_version", 10) : st.policy_version
  });
  redirect("/admin/settings?saved=1");
}

export async function updateQuoteAction(fd: FormData) {
  await requireAdmin();
  const q = await getQuote(s(fd, "id", 64));
  if (!q) redirect("/admin/quotes");
  const status = s(fd, "status", 20) as QuoteStatus;
  if (["new", "contacted", "quoted", "won", "lost"].includes(status)) q.status = status;
  q.admin_notes = s(fd, "admin_notes", 3000);
  await saveQuote(q);
  redirect(`/admin/quotes/${q.id}?saved=1`);
}

export async function deleteQuoteAction(fd: FormData) {
  await requireAdmin();
  const q = await getQuote(s(fd, "id", 64));
  if (q) {
    if (q.logo_path) await driver().deleteFile("private", q.logo_path);
    if (q.preview_path) await driver().deleteFile("private", q.preview_path);
    await deleteQuote(q.id);
  }
  redirect("/admin/quotes?deleted=1");
}

export async function deleteSubscriberAction(fd: FormData) {
  await requireAdmin();
  await deleteSubscriber(s(fd, "id", 64));
  redirect("/admin/subscribers?deleted=1");
}
