import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { listSubscribers } from "@/lib/store";
import { deleteSubscriberAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function SubscribersAdmin({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const subs = await listSubscribers();
  return (
    <AdminShell current="/admin/subscribers">
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <h1>WhatsApp subscribers</h1>
        <a className="btn" href="/admin/subscribers/export">Export for Excel</a>
      </div>
      {sp.deleted && <p className="notice" role="status">Subscriber removed.</p>}
      <div className="card-box">
        <h2 style={{ marginTop: 0 }}>How to send new arrivals</h2>
        <ol>
          <li>In WhatsApp Business, create broadcast lists of up to 256 of these numbers.</li>
          <li>Ask subscribers to save your number. WhatsApp only delivers broadcasts to people who have saved it.</li>
          <li>When you publish a product, press "Share to WhatsApp" and pick the broadcast list.</li>
          <li>If someone replies STOP, remove them here and from your broadcast list.</li>
        </ol>
      </div>
      <table>
        <thead><tr><th scope="col">Phone</th><th scope="col">Name</th><th scope="col">Language</th><th scope="col">Agreed on</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {subs.map((s) => (
            <tr key={s.id}>
              <td dir="ltr">{s.phone}</td>
              <td>{s.name || "-"}</td>
              <td>{s.locale === "ar" ? "Arabic" : "English"}</td>
              <td>{new Date(s.consent_at).toLocaleDateString("en-GB")}</td>
              <td>
                <form action={deleteSubscriberAction}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="btn ghost" type="submit" aria-label={`Remove ${s.phone}`}>Remove</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!subs.length && <p className="muted">No subscribers yet.</p>}
    </AdminShell>
  );
}
