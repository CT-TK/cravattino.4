import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { getSettings, listProducts, listQuotes, listSubscribers, listLookbook } from "@/lib/store";
import { hasMissingBusiness } from "@/lib/legal";
import { config, telegramReady, useSupabase } from "@/lib/config";
import { hideDemoAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [s, products, quotes, subs, looks] = await Promise.all([getSettings(), listProducts({ includeHidden: true }), listQuotes(), listSubscribers(), listLookbook()]);
  const week = Date.now() - 7 * 86400000;
  const weekQuotes = quotes.filter((q) => new Date(q.created_at).getTime() > week).length;
  const newQuotes = quotes.filter((q) => q.status === "new").length;
  const demo = products.filter((p) => p.demo).length + looks.filter((l) => l.demo).length;
  const checklist = [
    !s.whatsapp && "Add your WhatsApp number in Settings (needed for ordering).",
    hasMissingBusiness(s) && "Complete your business details in Settings (legal name, commercial register number, address, email, phone). They are shown in the legal pages.",
    demo > 0 && `${demo} sample products or looks are still published. Replace them with your real products and photos.`,
    !telegramReady() && "Telegram is not connected, so quotation requests are only saved here. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.",
    !useSupabase() && config.isProd && "The site is storing data in local files. On Render or Vercel these are erased on every deploy. Connect Supabase before going live.",
    !config.siteUrl.startsWith("https://") && config.isProd && "Set SITE_URL to your https:// web address."
  ].filter(Boolean) as string[];

  return (
    <AdminShell current="/admin">
      <h1>Dashboard</h1>
      {sp.demo && <p className="notice" role="status">Sample products and looks were removed.</p>}
      {checklist.length > 0 && (
        <div className="warn" role="note">
          <strong>Before you go live</strong>
          <ul>{checklist.map((c) => <li key={c}>{c}</li>)}</ul>
          {demo > 0 && (
            <form action={hideDemoAction} style={{ marginTop: 10 }}>
              <button className="btn ghost" type="submit">Remove all sample products and looks</button>
            </form>
          )}
        </div>
      )}
      <div className="stats">
        <div className="stat"><strong>{products.filter((p) => !p.hidden).length}</strong>Published products<br /><a href="/admin/products">Manage products</a></div>
        <div className="stat"><strong>{weekQuotes}</strong>Quotation requests this week ({newQuotes} new)<br /><a href="/admin/quotes">See requests</a></div>
        <div className="stat"><strong>{subs.length}</strong>WhatsApp subscribers<br /><a href="/admin/subscribers">See subscribers</a></div>
      </div>
      <h2>Latest requests</h2>
      {quotes.length ? (
        <table>
          <thead><tr><th scope="col">Number</th><th scope="col">Type</th><th scope="col">Name</th><th scope="col">Received</th><th scope="col">Status</th></tr></thead>
          <tbody>
            {quotes.slice(0, 6).map((q) => (
              <tr key={q.id}>
                <td><a href={`/admin/quotes/${q.id}`}>{q.number}</a></td>
                <td>{q.kind}</td>
                <td>{q.contact.company || q.contact.name}</td>
                <td>{new Date(q.created_at).toLocaleString("en-GB", { timeZone: "Asia/Beirut" })}</td>
                <td><span className={`pill ${q.status}`}>{q.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="muted">No quotation requests yet.</p>}
    </AdminShell>
  );
}
