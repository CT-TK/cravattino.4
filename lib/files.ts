import "server-only";
import crypto from "node:crypto";

export type Sniffed = { ext: string; type: string };

export function sniff(buf: Buffer): Sniffed | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: "png", type: "image/png" };
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  if (buf.toString("ascii", 0, 5) === "%PDF-") return { ext: "pdf", type: "application/pdf" };
  return null;
}

export async function readUpload(file: File | null, opts: { maxBytes: number; allow: string[] }) {
  if (!file || typeof file === "string" || file.size === 0) return { ok: true as const, file: null };
  if (file.size > opts.maxBytes) return { ok: false as const, error: "too_large" };
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind || !opts.allow.includes(kind.ext)) return { ok: false as const, error: "bad_type" };
  return { ok: true as const, file: { buf, ...kind } };
}

export const randomName = (ext: string) => `${new Date().toISOString().slice(0, 7)}/${crypto.randomBytes(16).toString("hex")}.${ext}`;
