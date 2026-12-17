import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { getSettings } from "@/lib/store";
import { saveSettingsAction } from "../actions";

export const dynamic = "force-dynamic";

function F({ id, label, value, hint, area, ar, type = "text" }: { id: string; label: string; value: string; hint?: string; area?: boolean; ar?: boolean; type?: string }) {
  const extra = ar ? { dir: "rtl" as const, lang: "ar" } : {};
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {area ? <textarea id={id} name={id} defaultValue={value} aria-describedby={hint ? `${id}-hint` : undefined} {...extra} /> : <input id={id} name={id} type={type} defaultValue={value} aria-describedby={hint ? `${id}-hint` : undefined} {...extra} />}
    </div>
  );
}

export default async function SettingsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const s = await getSettings();
  const b = s.business;
  return (
    <AdminShell current="/admin/settings">
      <h1>Settings</h1>
      {sp.saved && <p className="notice" role="status">Settings saved.</p>}
      {sp.error && <p className="form-status err" role="alert">The WhatsApp number is not valid. Use the format +961 70 123 456.</p>}
      <form action={saveSettingsAction}>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>WhatsApp</h2>
          <F id="whatsapp" label="WhatsApp number for orders" value={s.whatsapp} hint="Customers' order messages go to this number. Example: +961 70 123 456" type="tel" />
        </div>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Business details</h2>
          <p className="muted">Lebanese law expects an online seller to show who they are. These details appear in the footer, contact page, privacy policy, terms and returns policy.</p>
          <div className="grid-2">
            <F id="legal_name" label="Legal business name" value={b.legal_name} hint="As registered, for example the owner's name or company name." />
            <F id="trade_name" label="Trading name" value={b.trade_name} />
            <F id="cr_number" label="Commercial register number" value={b.cr_number} />
            <F id="email" label="Email" value={b.email} type="email" />
            <F id="phone" label="Phone" value={b.phone} type="tel" />
          </div>
          <div className="grid-2">
            <F id="address_en" label="Address (English)" value={b.address_en} area />
            <F id="address_ar" label="Address (Arabic)" value={b.address_ar} area ar />
            <F id="hours_en" label="Opening hours (English)" value={b.hours_en} />
            <F id="hours_ar" label="Opening hours (Arabic)" value={b.hours_ar} ar />
          </div>
        </div>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Announcement bar and delivery</h2>
          <div className="grid-2">
            <F id="announcement_en" label="Announcement (English)" value={s.announcement_en} />
            <F id="announcement_ar" label="Announcement (Arabic)" value={s.announcement_ar} ar />
            <F id="delivery_en" label="Delivery information (English)" value={s.delivery_en} area hint="Shown on every product page and the delivery page. Only promise times and prices you can keep." />
            <F id="delivery_ar" label="Delivery information (Arabic)" value={s.delivery_ar} area ar />
          </div>
        </div>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Social media</h2>
          <div className="grid-3">
            <F id="instagram" label="Instagram link" value={s.social.instagram} type="url" hint="Must start with https://" />
            <F id="tiktok" label="TikTok link" value={s.social.tiktok} type="url" />
            <F id="facebook" label="Facebook link" value={s.social.facebook} type="url" />
          </div>
        </div>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Legal pages</h2>
          <F id="policy_version" label="Policies last updated" value={s.policy_version} type="date" hint="Change this date whenever the policies change." />
        </div>
        <button className="btn" type="submit">Save settings</button>
      </form>
    </AdminShell>
  );
}
