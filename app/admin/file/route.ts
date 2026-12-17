import { isAdmin } from "@/lib/admin-guard";
import { driver } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const p = new URL(req.url).searchParams.get("p") || "";
  if (!/^(logos|previews)\/[\w\-./]+$/.test(p) || p.includes("..")) return new Response("Not found", { status: 404 });
  const f = await driver().readFile("private", p);
  if (!f) return new Response("Not found", { status: 404 });
  const name = p.split("/").pop();
  return new Response(new Uint8Array(f.data), {
    headers: {
      "content-type": f.type,
      "content-disposition": `${f.type.startsWith("image/") ? "inline" : "attachment"}; filename="${name}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox"
    }
  });
}
