import "server-only";
import { config, telegramReady } from "./config";
import { waLink } from "./phone";
import type { Quote } from "./types";

const api = (method: string) => `https://api.telegram.org/bot${config.telegramToken}/${method}`;

export const esc = (s: string) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const kindLabel: Record<Quote["kind"], string> = {
  uniform: "Uniform",
  wedding: "Wedding",
  gift: "Corporate gift",
  general: "General"
};

export function quoteText(q: Quote, statusNote?: string) {
  const c = q.contact;
  const rows = [
    `<b>🧾 ${esc(kindLabel[q.kind])} quotation ${esc(q.number)}</b>`,
    statusNote ? `<i>${esc(statusNote)}</i>` : "",
    "",
    c.company ? `<b>Company:</b> ${esc(c.company)}` : "",
    `<b>Name:</b> ${esc(c.name)}`,
    `<b>Phone:</b> ${esc(c.phone)}`,
    c.email ? `<b>Email:</b> ${esc(c.email)}` : "",
    `<b>City:</b> ${esc(c.city)}`,
    "",
    ...q.lines.map((l) => `<b>${esc(l.label)}:</b> ${esc(l.value)}`),
    "",
    `<i>Received ${esc(new Date(q.created_at).toLocaleString("en-GB", { timeZone: "Asia/Beirut" }))} (Beirut)</i>`
  ];
  return rows.filter((r, i, a) => !(r === "" && a[i - 1] === "")).join("\n").slice(0, 4000);
}

export function quoteKeyboard(q: Quote, accepted = false) {
  const row1 = accepted ? [] : [{ text: "✅ Accept", callback_data: `acc:${q.id}` }];
  const wa = waLink(q.contact.phone, `Hello ${q.contact.name}, this is Cravattino about your quotation ${q.number}.`);
  const row2 = wa ? [{ text: "💬 WhatsApp", url: wa }] : [];
  const rows = [row1, row2];
  if (config.siteUrl.startsWith("https://")) rows.push([{ text: "Open in admin", url: `${config.siteUrl}/admin/quotes/${q.id}` }]);
  return { inline_keyboard: rows.filter((r) => r.length) };
}

async function call(method: string, body: FormData | Record<string, unknown>) {
  const init: RequestInit = body instanceof FormData
    ? { method: "POST", body }
    : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) };
  const res = await fetch(api(method), { ...init, signal: AbortSignal.timeout(15000) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) throw new Error(`Telegram ${method} failed: ${json.description || res.status}`);
  return json.result;
}

export async function sendQuoteToTelegram(q: Quote, files: { preview?: { buf: Buffer; type: string }; logo?: { buf: Buffer; type: string; ext: string } }) {
  if (!telegramReady()) return false;
  const chat_id = config.telegramChatId;
  if (files.preview) {
    const fd = new FormData();
    fd.set("chat_id", chat_id);
    fd.set("caption", `Preview for ${q.number}`);
    fd.set("photo", new Blob([new Uint8Array(files.preview.buf)], { type: files.preview.type }), `${q.number}-preview.png`);
    await call("sendPhoto", fd);
  }
  await call("sendMessage", { chat_id, text: quoteText(q), parse_mode: "HTML", reply_markup: quoteKeyboard(q), link_preview_options: { is_disabled: true } });
  if (files.logo) {
    const fd = new FormData();
    fd.set("chat_id", chat_id);
    fd.set("caption", `Logo for ${q.number}`);
    fd.set("document", new Blob([new Uint8Array(files.logo.buf)], { type: files.logo.type }), `${q.number}-logo.${files.logo.ext}`);
    await call("sendDocument", fd);
  }
  return true;
}

export async function answerCallback(id: string, text: string) {
  await call("answerCallbackQuery", { callback_query_id: id, text });
}

export async function editQuoteMessage(chatId: number | string, messageId: number, q: Quote, note: string) {
  await call("editMessageText", { chat_id: chatId, message_id: messageId, text: quoteText(q, note), parse_mode: "HTML", reply_markup: quoteKeyboard(q, true), link_preview_options: { is_disabled: true } });
}
