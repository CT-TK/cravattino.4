import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { getSettings, mediaUrl } from "@/lib/store";
import { saveHomepageAction } from "../actions";

export const dynamic = "force-dynamic";

function Pair({ name, label, value, area }: { name: string; label: string; value: { en: string; ar: string }; area?: boolean }) {
  return (
    <div className="grid-2">
      <div className="field"><label htmlFor={`${name}_en`}>{label} (English)</label>{area ? <textarea id={`${name}_en`} name={`${name}_en`} defaultValue={value.en} /> : <input id={`${name}_en`} name={`${name}_en`} type="text" defaultValue={value.en} />}</div>
      <div className="field"><label htmlFor={`${name}_ar`}>{label} (Arabic)</label>{area ? <textarea id={`${name}_ar`} name={`${name}_ar`} dir="rtl" lang="ar" defaultValue={value.ar} /> : <input id={`${name}_ar`} name={`${name}_ar`} type="text" dir="rtl" lang="ar" defaultValue={value.ar} />}</div>
    </div>
  );
}

export default async function HomepageAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const h = (await getSettings()).home;
  return (
    <AdminShell current="/admin/homepage">
      <h1>Homepage</h1>
      {sp.saved && <p className="notice" role="status">Homepage saved.</p>}
      {sp.error && <p className="form-status err" role="alert">Photos must be JPG, PNG or WebP under 8 MB.</p>}
      <form action={saveHomepageAction}>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Hero (top of the page)</h2>
          <Pair name="hero_title" label="Title" value={{ en: h.hero_title_en, ar: h.hero_title_ar }} />
          <Pair name="hero_sub" label="Sentence under the title" value={{ en: h.hero_sub_en, ar: h.hero_sub_ar }} />
          <div className="field"><label htmlFor="hero_image">Hero photo</label><p className="hint" id="hero-hint">Wide photo, at least 2000 px across. Without a photo, the striped tie design is shown.</p><input id="hero_image" name="hero_image" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="hero-hint" /></div>
          {h.hero_image && <div className="thumbs"><label><img src={mediaUrl(h.hero_image)} alt="Current hero photo" /><span><input type="checkbox" name="remove_hero" /> Remove</span></label></div>}
        </div>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Season sentence</h2>
          <Pair name="season" label="Sentence" value={{ en: h.season_en, ar: h.season_ar }} area />
        </div>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Campaign banner</h2>
          <Pair name="campaign_title" label="Title" value={{ en: h.campaign_title_en, ar: h.campaign_title_ar }} />
          <Pair name="campaign_text" label="Text" value={{ en: h.campaign_text_en, ar: h.campaign_text_ar }} />
          <div className="field"><label htmlFor="campaign_link">Button link</label><p className="hint" id="cl-hint">A page on this site, for example /c/shirts or /gifts</p><input id="campaign_link" name="campaign_link" type="text" defaultValue={h.campaign_link} aria-describedby="cl-hint" /></div>
          <div className="field"><label htmlFor="campaign_image">Banner photo</label><input id="campaign_image" name="campaign_image" type="file" accept="image/jpeg,image/png,image/webp" /></div>
          {h.campaign_image && <div className="thumbs"><label><img src={mediaUrl(h.campaign_image)} alt="Current banner photo" /><span><input type="checkbox" name="remove_campaign" /> Remove</span></label></div>}
        </div>
        <button className="btn" type="submit">Save homepage</button>
      </form>
    </AdminShell>
  );
}
