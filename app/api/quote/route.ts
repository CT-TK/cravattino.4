import { z } from "zod";
import crypto from "node:crypto";
import { allow } from "@/lib/rate-limit";
import { json, sameOrigin } from "@/lib/request-guard";
import { normalizeLebanesePhone } from "@/lib/phone";
import { randomName, readUpload } from "@/lib/files";
import { driver, newId, saveQuote } from "@/lib/store";
import { sendQuoteToTelegram } from "@/lib/telegram";
import type { Quote, QuoteLine } from "@/lib/types";

export const runtime = "nodejs";

const str = (max: number) => z.string().trim().max(max);
const base = z.object({
  kind: z.enum(["uniform", "wedding", "gift", "general"]),
  locale: z.enum(["en", "ar"]),
  company: str(120).optional().default(""),
  name: str(80).min(1),
  phone: str(24).min(5),
  email: z.union([z.literal(""), z.string().trim().max(120).email()]).optional().default(""),
  city: str(80).min(1),
  consent: z.literal("yes"),
  notes: str(1500).optional().default(""),
  deadline: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional().default("")
});

const uniform = z.object({
  product: z.enum(["tie", "shirt", "polo", "vest", "scarf"]),
  color: str(40).min(1),
  fabric: z.enum(["cotton", "poly", "silk", "wool", "pique"]),
  position: z.union([z.literal(""), z.enum(["chest", "center", "low", "sleeve"])]).default(""),
  logo_size: z.union([z.literal(""), z.enum(["s", "m", "l"])]).default(""),
  quantities: z.string().max(400)
});
const wedding = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  people: z.coerce.number().int().min(1).max(200),
  theme: str(200).optional().default(""),
  items: z.string().max(200).optional().default(""),
  sizes: str(1500).optional().default("")
});
const gift = z.object({
  gift_qty: z.coerce.number().int().min(1).max(10000),
  budget: z.union([z.literal(""), z.coerce.number().min(0).max(100000)]).optional().default("")
});

const labels = {
  product: { tie: "Tie", shirt: "Shirt", polo: "Polo", vest: "Waistcoat", scarf: "Scarf" },
  fabric: { cotton: "Cotton", poly: "Polyester blend", silk: "Silk", wool: "Wool blend", pique: "Cotton piqué" },
  position: { chest: "Chest left", center: "Centre", low: "Lower tip", sleeve: "Sleeve" },
  size: { s: "Small", m: "Medium", l: "Large" },
  items: { ties: "Ties", bowties: "Bow ties", squares: "Pocket squares", shirts: "Shirts", vests: "Waistcoats", cufflinks: "Cufflinks" } as Record<string, string>
};

function quoteNumber() {
  const d = new Date();
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, "");
  return `CV-${ymd}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "origin" }, 403);
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 12 * 1024 * 1024) return json({ error: "file" }, 413);
  if (!(await allow("quote", 6, 10 * 60 * 1000))) return json({ error: "rate" }, 429);

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return json({ error: "invalid" }, 400);
  }

  if (String(fd.get("website") || "")) return json({ number: quoteNumber() });

  const raw = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const b = base.safeParse(raw);
  if (!b.success) return json({ error: "invalid", field: String(b.error.issues[0]?.path[0] || "") }, 400);
  const phone = normalizeLebanesePhone(b.data.phone);
  if (!phone) return json({ error: "invalid", field: "phone" }, 400);

  const lines: QuoteLine[] = [];
  let logo: { buf: Buffer; type: string; ext: string } | undefined;
  let preview: { buf: Buffer; type: string } | undefined;

  if (b.data.kind === "uniform") {
    const u = uniform.safeParse(raw);
    if (!u.success) return json({ error: "invalid", field: String(u.error.issues[0]?.path[0] || "") }, 400);
    let qty: Record<string, number> = {};
    try {
      const parsed = JSON.parse(u.data.quantities);
      for (const [k, v] of Object.entries(parsed)) {
        if (/^[A-Za-z0-9]{1,4}$/.test(k) && Number.isInteger(v) && (v as number) > 0 && (v as number) <= 10000) qty[k] = v as number;
      }
    } catch {
      qty = {};
    }
    const total = Object.values(qty).reduce((a, n) => a + n, 0);
    if (total < 1) return json({ error: "invalid", field: "quantities" }, 400);
    const lu = await readUpload(fd.get("logo") as File | null, { maxBytes: 5 * 1024 * 1024, allow: ["png", "jpg", "webp", "pdf"] });
    if (!lu.ok) return json({ error: "file" }, 400);
    const pv = await readUpload(fd.get("preview") as File | null, { maxBytes: 4 * 1024 * 1024, allow: ["png"] });
    if (lu.file) logo = lu.file;
    if (pv.ok && pv.file) preview = { buf: pv.file.buf, type: pv.file.type };
    lines.push(
      { label: "Product", value: labels.product[u.data.product] },
      { label: "Colour", value: u.data.color },
      { label: "Fabric", value: labels.fabric[u.data.fabric] },
      { label: "Logo", value: logo ? `${labels.position[u.data.position as keyof typeof labels.position] || "-"}, ${labels.size[u.data.logo_size as keyof typeof labels.size] || "-"}` : "No logo yet" },
      { label: "Quantities", value: Object.entries(qty).map(([k, v]) => `${k === "one" ? "One size" : k}: ${v}`).join(", ") },
      { label: "Total pieces", value: String(total) }
    );
  } else if (b.data.kind === "wedding") {
    const w = wedding.safeParse(raw);
    if (!w.success) return json({ error: "invalid", field: String(w.error.issues[0]?.path[0] || "") }, 400);
    const items = w.data.items.split(",").map((x) => labels.items[x]).filter(Boolean);
    lines.push(
      { label: "Wedding date", value: w.data.date },
      { label: "People", value: String(w.data.people) },
      { label: "Colours or theme", value: w.data.theme || "-" },
      { label: "Items", value: items.join(", ") || "-" },
      { label: "Sizes", value: w.data.sizes || "-" }
    );
  } else if (b.data.kind === "gift") {
    const g = gift.safeParse(raw);
    if (!g.success) return json({ error: "invalid", field: String(g.error.issues[0]?.path[0] || "") }, 400);
    lines.push({ label: "Number of gifts", value: String(g.data.gift_qty) }, { label: "Budget per gift", value: g.data.budget === "" ? "-" : `$${g.data.budget}` });
  }
  if (b.data.deadline) lines.push({ label: "Needed by", value: b.data.deadline });
  if (b.data.notes) lines.push({ label: "Notes", value: b.data.notes });

  const now = new Date().toISOString();
  const q: Quote = {
    id: newId(),
    number: quoteNumber(),
    kind: b.data.kind,
    status: "new",
    created_at: now,
    locale: b.data.locale,
    contact: { company: b.data.company || undefined, name: b.data.name, phone, email: b.data.email || undefined, city: b.data.city },
    lines,
    consent_at: now
  };

  const d = driver();
  try {
    if (logo) {
      q.logo_path = await d.saveFile("private", `logos/${randomName(logo.ext)}`, logo.buf, logo.type);
      q.logo_type = logo.type;
    }
    if (preview) q.preview_path = await d.saveFile("private", `previews/${randomName("png")}`, preview.buf, "image/png");
    await saveQuote(q);
  } catch (e) {
    console.error("quote save failed", e);
    return json({ error: "server" }, 500);
  }

  try {
    q.telegram_sent = await sendQuoteToTelegram(q, { preview, logo });
    await saveQuote(q);
  } catch (e) {
    console.error("telegram failed", e);
  }

  return json({ number: q.number });
}
