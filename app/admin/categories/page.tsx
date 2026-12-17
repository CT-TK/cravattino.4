import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { listCategories, mediaUrl } from "@/lib/store";
import type { Category } from "@/lib/types";
import { deleteCategoryAction, saveCategoryAction } from "../actions";

export const dynamic = "force-dynamic";
const arts = ["tie", "bowtie", "shirt", "polo", "jacket", "vest", "scarf", "pocket", "belt", "cufflinks", "trousers", "giftbox"];

function CatForm({ c }: { c?: Category }) {
  const k = c?.id || "new";
  return (
    <form action={saveCategoryAction} className="card-box">
      <input type="hidden" name="id" value={c?.id || ""} />
      <h2 style={{ marginTop: 0 }}>{c ? c.name_en : "Add category"}</h2>
      <div className="grid-3">
        <div className="field"><label htmlFor={`en-${k}`}>Name (English)</label><input id={`en-${k}`} name="name_en" type="text" defaultValue={c?.name_en} required /></div>
        <div className="field"><label htmlFor={`ar-${k}`}>Name (Arabic)</label><input id={`ar-${k}`} name="name_ar" type="text" dir="rtl" lang="ar" defaultValue={c?.name_ar} /></div>
        <div className="field"><label htmlFor={`slug-${k}`}>Web address (slug)</label><input id={`slug-${k}`} name="slug" type="text" defaultValue={c?.slug} /></div>
        <div className="field"><label htmlFor={`sort-${k}`}>Order</label><input id={`sort-${k}`} name="sort" type="number" defaultValue={c?.sort ?? 10} /></div>
        <div className="field"><label htmlFor={`art-${k}`}>Drawing</label><select id={`art-${k}`} name="art" defaultValue={c?.art || "tie"}>{arts.map((a) => <option key={a}>{a}</option>)}</select></div>
        <div className="field"><label htmlFor={`img-${k}`}>Photo (optional)</label><input id={`img-${k}`} name="image" type="file" accept="image/jpeg,image/png,image/webp" /></div>
      </div>
      {c?.image && <div className="thumbs"><label><img src={mediaUrl(c.image)} alt={`${c.name_en} photo`} /><span><input type="checkbox" name="remove_image" /> Remove photo</span></label></div>}
      <label className="check"><input type="checkbox" name="hidden" defaultChecked={c?.hidden} /> Hide from the website</label>
      <button className="btn" type="submit">{c ? "Save" : "Add category"}</button>
    </form>
  );
}

export default async function CategoriesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; deleted?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const cats = await listCategories(true);
  return (
    <AdminShell current="/admin/categories">
      <h1>Categories</h1>
      {sp.saved && <p className="notice" role="status">Category saved.</p>}
      {sp.deleted && <p className="notice" role="status">Category deleted.</p>}
      {sp.error && <p className="form-status err" role="alert">{sp.error === "2" ? "Photos must be JPG, PNG or WebP under 8 MB." : "Enter a name and a web address that no other category uses."}</p>}
      <p className="muted">The "gift-sets" category is shown on the Gift sets page.</p>
      {cats.map((c) => (
        <div key={c.id}>
          <CatForm c={c} />
          <form action={deleteCategoryAction} className="actions" style={{ margin: "-6px 0 24px" }}>
            <input type="hidden" name="id" value={c.id} />
            <label className="check" style={{ margin: 0 }}><input type="checkbox" name="confirm" required /> Delete {c.name_en}</label>
            <button className="btn ghost" type="submit">Delete</button>
          </form>
        </div>
      ))}
      <CatForm />
    </AdminShell>
  );
}
