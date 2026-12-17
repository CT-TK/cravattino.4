import { z } from "zod";
import { allow } from "@/lib/rate-limit";
import { json, sameOrigin } from "@/lib/request-guard";
import { normalizeLebanesePhone } from "@/lib/phone";
import { deleteSubscriberByPhone } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "origin" }, 403);
  if (!(await allow("stop", 5, 10 * 60 * 1000))) return json({ error: "rate" }, 429);
  const body = await req.json().catch(() => null);
  const p = z.object({ phone: z.string().trim().min(5).max(24) }).safeParse(body);
  if (!p.success) return json({ error: "invalid" }, 400);
  const phone = normalizeLebanesePhone(p.data.phone);
  if (!phone) return json({ error: "invalid" }, 400);
  const removed = await deleteSubscriberByPhone(phone);
  return json({ status: removed ? "removed" : "missing" });
}
