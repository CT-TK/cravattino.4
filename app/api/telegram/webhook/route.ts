import crypto from "node:crypto";
import { config } from "@/lib/config";
import { json } from "@/lib/request-guard";
import { getQuote, saveQuote } from "@/lib/store";
import { answerCallback, editQuoteMessage } from "@/lib/telegram";

export const runtime = "nodejs";

const safeEq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export async function POST(req: Request) {
  const secret = req.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!config.telegramWebhookSecret || !safeEq(secret, config.telegramWebhookSecret)) return json({ ok: false }, 401);
  const update = await req.json().catch(() => null);
  const cb = update?.callback_query;
  if (!cb) return json({ ok: true });
  const chatId = String(cb.message?.chat?.id ?? "");
  if (chatId !== String(config.telegramChatId)) return json({ ok: true });
  const data = String(cb.data || "");
  const m = /^acc:([0-9a-f-]{36})$/.exec(data);
  if (!m) return json({ ok: true });
  const q = await getQuote(m[1]);
  if (!q) {
    await answerCallback(cb.id, "Quotation not found").catch(() => {});
    return json({ ok: true });
  }
  if (q.status === "new") {
    q.status = "contacted";
    await saveQuote(q);
  }
  const who = [cb.from?.first_name, cb.from?.last_name].filter(Boolean).join(" ") || "you";
  await answerCallback(cb.id, "Marked as accepted").catch(() => {});
  if (cb.message?.message_id) await editQuoteMessage(chatId, cb.message.message_id, q, `Accepted by ${who}. Status: contacted.`).catch(() => {});
  return json({ ok: true });
}
