import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { listQuotes } from "@/lib/store";

export const dynamic = "force-dynamic";
const statuses = ["new", "contacted", "quoted", "won", "lost"];

export default async function QuotesAdmin({ searchParams }: { searchParams: Promise<{ status?: string; deleted?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const all = await listQuotes();
  const list = sp.status && statuses.includes(sp.status) ? all.filter((q) => q.status === sp.status) : all;
  return (
    <AdminShell current="/admin/quotes">
      <h1>Quotation requests</h1>
      {sp.deleted && <p className="notice" role="status">Request deleted.</p>}
      <nav aria-label="Filter by status">
        <ul className="chips">
          <li><a href="/admin/quotes" aria-current={!sp.status ? "page" : undefined}>All ({all.length})</a></li>
          {statuses.map((s) => <li key={s}><a href={`/admin/quotes?status=${s}`} aria-current={sp.status === s ? "page" : undefined}>{s} ({all.filter((q) => q.status === s).length})</a></li>)}
        </ul>
      </nav>
      <table>
        <thead><tr><th scope="col">Number</th><th scope="col">Type</th><th scope="col">Company / name</th><th scope="col">Phone</th><th scope="col">City</th><th scope="col">Received</th><th scope="col">Status</th><th scope="col">Telegram</th></tr></thead>
        <tbody>
          {list.map((q) => (
            <tr key={q.id}>
              <td><a href={`/admin/quotes/${q.id}`}>{q.number}</a></td>
              <td>{q.kind}</td>
              <td>{q.contact.company ? `${q.contact.company} (${q.contact.name})` : q.contact.name}</td>
              <td dir="ltr">{q.contact.phone}</td>
              <td>{q.contact.city}</td>
              <td>{new Date(q.created_at).toLocaleString("en-GB", { timeZone: "Asia/Beirut" })}</td>
              <td><span className={`pill ${q.status}`}>{q.status}</span></td>
              <td>{q.telegram_sent ? "Sent" : "Not sent"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!list.length && <p className="muted">No requests.</p>}
      <p className="muted" style={{ marginTop: 20 }}>The privacy policy says requests are deleted 24 months after the last contact. Delete old requests from their detail page.</p>
    </AdminShell>
  );
}
