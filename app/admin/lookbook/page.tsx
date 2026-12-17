import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { listLookbook, listProducts, mediaUrl } from "@/lib/store";
import type { LookbookItem, Product } from "@/lib/types";
import { deleteLookAction, saveLookAction } from "../actions";

export const dynamic = "force-dynamic";
const arts = ["tie", "bowtie", "shirt", "polo", "jacket", "vest", "scarf", "pocket", "belt", "cufflinks", "trousers", "giftbox"];

function LookForm({ l, products }: { l?: LookbookItem; products: Product[] }) {
  const k = l?.id || "new";
  return (
    <form action={saveLookAction} className="card-box">
      <input type="hidden" name="id" value={l?.id || ""} />
      <h2 style={{ marginTop: 0 }}>{l ? l.caption_en : "Add look"}{l?.demo && <> <span className="pill new">sample</span></>}</h2>
      <div className="grid-2">
        <div className="field"><label htmlFor={`cen-${k}`}>Caption (English)</label><input id={`cen-${k}`} name="caption_en" type="text" defaultValue={l?.caption_en} required /></div>
        <div className="field"><label htmlFor={`car-${k}`}>Caption (Arabic)</label><input id={`car-${k}`} name="caption_ar" type="text" dir="rtl" lang="ar" defaultValue={l?.caption_ar} /></div>
      </div>
      <div className="grid-3">
        <div className="field"><label htmlFor={`img-${k}`}>Photo</label><input id={`img-${k}`} name="image" type="file" accept="image/jpeg,image/png,image/webp" /></div>
        <div className="field"><label htmlFor={`tint-${k}`}>Background colour</label><input id={`tint-${k}`} name="tint" type="text" defaultValue={l?.tint || "#1F2A44"} pattern="#[0-9a-fA-F]{6}" /></div>
        <div className="field"><label htmlFor={`art-${k}`}>Drawing if no photo</label><select id={`art-${k}`} name="art" defaultValue={l?.art || "jacket"}>{arts.map((a) => <option key={a}>{a}</option>)}</select></div>
        <div className="field"><label htmlFor={`sort-${k}`}>Order</label><input id={`sort-${k}`} name="sort" type="number" defaultValue={l?.sort ?? 10} /></div>
      </div>
      {l?.image && <div className="thumbs"><label><img src={mediaUrl(l.image)} alt={l.caption_en} /><span><input type="checkbox" name="remove_image" /> Remove photo</span></label></div>}
      <div className="field">
        <label htmlFor={`prod-${k}`}>Products in this look</label>
        <p className="hint" id={`prod-hint-${k}`}>Hold Ctrl (Windows) or Cmd (Mac) to choose several.</p>
        <select id={`prod-${k}`} name="product_ids" multiple size={6} defaultValue={l?.product_ids} aria-describedby={`prod-hint-${k}`}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name_en}</option>)}
        </select>
      </div>
      <button className="btn" type="submit">{l ? "Save" : "Add look"}</button>
    </form>
  );
}

export default async function LookbookAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; deleted?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [looks, products] = await Promise.all([listLookbook(), listProducts({ includeHidden: true })]);
  return (
    <AdminShell current="/admin/lookbook">
      <h1>Lookbook</h1>
      {sp.saved && <p className="notice" role="status">Look saved.</p>}
      {sp.deleted && <p className="notice" role="status">Look deleted.</p>}
      {sp.error && <p className="form-status err" role="alert">{sp.error === "2" ? "Photos must be JPG, PNG or WebP under 8 MB." : "Enter an English caption."}</p>}
      {looks.map((l) => (
        <div key={l.id}>
          <LookForm l={l} products={products} />
          <form action={deleteLookAction} className="actions" style={{ margin: "-6px 0 24px" }}>
            <input type="hidden" name="id" value={l.id} />
            <label className="check" style={{ margin: 0 }}><input type="checkbox" name="confirm" required /> Delete this look</label>
            <button className="btn ghost" type="submit">Delete</button>
          </form>
        </div>
      ))}
      <LookForm products={products} />
    </AdminShell>
  );
}
