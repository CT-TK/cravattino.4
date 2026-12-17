import { isAdmin } from "@/lib/admin-guard";
import { listSubscribers } from "@/lib/store";

export const runtime = "nodejs";

const cell = (v: string) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s) && !/^\+\d{6,15}$/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const subs = await listSubscribers();
  const rows = [["Phone", "Name", "Language", "Consent date"], ...subs.map((s) => [s.phone, s.name || "", s.locale, s.consent_at])];
  const csv = "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="cravattino-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store"
    }
  });
}
