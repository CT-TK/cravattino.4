import { Fragment } from "react";
import { notFound } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { getQuote } from "@/lib/store";
import { waLink } from "@/lib/phone";
import { deleteQuoteAction, updateQuoteAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function QuoteDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const q = await getQuote(id);
  if (!q) notFound();
  const c = q.contact;
  const wa = waLink(c.phone, `Hello ${c.name}, this is Cravattino about your quotation ${q.number}.`);
  return (
    <AdminShell current="/admin/quotes">
      <p><a href="/admin/quotes">← All requests</a></p>
      <h1>{q.number} <span className={`pill ${q.status}`}>{q.status}</span></h1>
      {sp.saved && <p className="notice" role="status">Saved.</p>}
      <div className="grid-2">
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Customer</h2>
          <div className="summary" style={{ background: "none", padding: 0 }}>
            <dl>
              {c.company && <><dt>Company</dt><dd>{c.company}</dd></>}
              <dt>Name</dt><dd>{c.name}</dd>
              <dt>Phone</dt><dd dir="ltr">{c.phone}</dd>
              {c.email && <><dt>Email</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd></>}
              <dt>City</dt><dd>{c.city}</dd>
              <dt>Language</dt><dd>{q.locale === "ar" ? "Arabic" : "English"}</dd>
              <dt>Consent given</dt><dd>{new Date(q.consent_at).toLocaleString("en-GB", { timeZone: "Asia/Beirut" })}</dd>
            </dl>
          </div>
          <div className="actions">
            {wa && <a className="btn" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            <a className="btn ghost" href={`tel:${c.phone}`}>Call</a>
          </div>
        </div>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Request ({q.kind})</h2>
          <div className="summary" style={{ background: "none", padding: 0 }}>
            <dl>{q.lines.map((l, i) => <Fragment key={i}><dt>{l.label}</dt><dd style={{ whiteSpace: "pre-wrap" }}>{l.value}</dd></Fragment>)}</dl>
          </div>
          {q.preview_path && <p><a href={`/admin/file?p=${encodeURIComponent(q.preview_path)}`} target="_blank" rel="noopener"><img src={`/admin/file?p=${encodeURIComponent(q.preview_path)}`} alt="Preview the customer created" style={{ width: 200, background: "var(--stone)" }} /></a></p>}
          {q.logo_path && <p><a className="btn ghost" href={`/admin/file?p=${encodeURIComponent(q.logo_path)}`}>Download logo</a></p>}
        </div>
      </div>
      <form action={updateQuoteAction} className="card-box">
        <input type="hidden" name="id" value={q.id} />
        <h2 style={{ marginTop: 0 }}>Follow-up</h2>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={q.status}>
            <option value="new">New</option><option value="contacted">Contacted</option><option value="quoted">Quoted</option><option value="won">Won</option><option value="lost">Lost</option>
          </select>
        </div>
        <div className="field"><label htmlFor="admin_notes">Private notes</label><textarea id="admin_notes" name="admin_notes" defaultValue={q.admin_notes} /></div>
        <button className="btn" type="submit">Save</button>
      </form>
      <form action={deleteQuoteAction} className="card-box">
        <input type="hidden" name="id" value={q.id} />
        <h2 style={{ marginTop: 0 }}>Delete request</h2>
        <p className="muted">Deletes the request, the logo and the preview permanently. Do this when the customer asks, or 24 months after your last contact.</p>
        <label className="check"><input type="checkbox" name="confirm" required /> Yes, delete this request permanently</label>
        <button className="btn danger" type="submit">Delete request</button>
      </form>
    </AdminShell>
  );
}
