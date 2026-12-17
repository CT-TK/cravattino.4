import { z } from "zod";
import { allow } from "@/lib/rate-limit";
import { json, sameOrigin } from "@/lib/request-guard";
import { normalizeLebanesePhone } from "@/lib/phone";
import { addSubscriber, newId } from "@/lib/store";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().max(80).optional().nullable(),
  phone: z.string().trim().min(5).max(24),
  consent: z.literal(true),
  locale: z.enum(["en", "ar"]),
  website: z.string().optional().nullable()
});

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "origin" }, 403);
  if (!(await allow("newsletter", 5, 10 * 60 * 1000))) return json({ error: "rate" }, 429);
  const body = await req.json().catch(() => null);
  const p = schema.safeParse(body);
  if (!p.success) return json({ error: "invalid", field: String(p.error.issues[0]?.path[0] || "") }, 400);
  if (p.data.website) return json({ status: "added" });
  const phone = normalizeLebanesePhone(p.data.phone);
  if (!phone) return json({ error: "invalid", field: "phone" }, 400);
  const now = new Date().toISOString();
  const status = await addSubscriber({ id: newId(), name: p.data.name || undefined, phone, locale: p.data.locale, consent_at: now, created_at: now });
  return json({ status });
}
