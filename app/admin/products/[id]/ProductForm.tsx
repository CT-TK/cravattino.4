"use client";
import { useActionState } from "react";
import { saveProductAction } from "../../actions";
import type { Category, Product } from "@/lib/types";

const arts = ["tie", "bowtie", "shirt", "polo", "jacket", "vest", "scarf", "pocket", "belt", "cufflinks", "trousers", "giftbox"];
const occasions: [string, string][] = [["fathers-day", "Father's Day"], ["birthday", "Birthday"], ["wedding", "Wedding"], ["christmas", "Christmas"], ["corporate", "Corporate gifts"]];

export default function ProductForm({ p, cats, imageUrls }: { p: Product | null; cats: Category[]; imageUrls: Record<string, string> }) {
  const [state, action, pending] = useActionState(saveProductAction, {});
  const colors = (p?.colors || []).map((c) => `${c.name_en} | ${c.name_ar} | ${c.hex}`).join("\n");
  return (
    <form action={action}>
      <div aria-live="polite">{state?.error && <p className="form-status err">{state.error}</p>}</div>
      <input type="hidden" name="id" value={p?.id || ""} />
      <div className="card-box">
        <h2 style={{ marginTop: 0 }}>Basics</h2>
        <div className="grid-2">
          <div className="field"><label htmlFor="name_en">Name (English)</label><input id="name_en" name="name_en" type="text" defaultValue={p?.name_en} required maxLength={120} /></div>
          <div className="field"><label htmlFor="name_ar">Name (Arabic)</label><input id="name_ar" name="name_ar" type="text" dir="rtl" lang="ar" defaultValue={p?.name_ar} maxLength={120} /></div>
        </div>
        <div className="grid-3">
          <div className="field"><label htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={p?.category || cats[0]?.slug}>{cats.map((c) => <option key={c.id} value={c.slug}>{c.name_en}</option>)}</select>
          </div>
          <div className="field"><label htmlFor="price">Price (USD)</label><p className="hint" id="price-hint">Leave empty to show "Price on request".</p><input id="price" name="price" type="number" step="0.01" min={0} defaultValue={p?.price ?? ""} aria-describedby="price-hint" /></div>
          <div className="field"><label htmlFor="slug">Web address (slug)</label><p className="hint" id="slug-hint">Made from the English name if empty.</p><input id="slug" name="slug" type="text" defaultValue={p?.slug} maxLength={80} aria-describedby="slug-hint" /></div>
        </div>
        <div className="grid-2">
          <div className="field"><label htmlFor="desc_en">Description (English)</label><textarea id="desc_en" name="desc_en" defaultValue={p?.desc_en} /></div>
          <div className="field"><label htmlFor="desc_ar">Description (Arabic)</label><textarea id="desc_ar" name="desc_ar" dir="rtl" lang="ar" defaultValue={p?.desc_ar} /></div>
        </div>
      </div>

      <div className="card-box">
        <h2 style={{ marginTop: 0 }}>Photos</h2>
        <p className="muted">Use your own photos, or photos you have written permission to use. Describe each product in the name so the photo has a meaningful text alternative.</p>
        {p && p.images.length > 0 && (
          <fieldset style={{ border: 0, padding: 0 }}>
            <legend className="muted">Tick a photo to remove it</legend>
            <div className="thumbs">
              {p.images.map((img, i) => (
                <label key={img}><img src={imageUrls[img]} alt={`Photo ${i + 1}`} /><span><input type="checkbox" name="remove_image" value={img} /> Remove</span></label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="field"><label htmlFor="images">Add photos</label><p className="hint" id="img-hint">JPG, PNG or WebP, up to 8 MB each. Portrait 4:5 looks best.</p><input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-describedby="img-hint" /></div>
        <div className="field"><label htmlFor="art">Drawing used when there is no photo</label>
          <select id="art" name="art" defaultValue={p?.art || "tie"}>{arts.map((a) => <option key={a} value={a}>{a}</option>)}</select>
        </div>
      </div>

      <div className="card-box">
        <h2 style={{ marginTop: 0 }}>Colours and sizes</h2>
        <div className="field"><label htmlFor="colors">Colours</label><p className="hint" id="colors-hint">One per line: English name | Arabic name | colour code. Example: Navy | كحلي | #1F2A44</p><textarea id="colors" name="colors" defaultValue={colors} aria-describedby="colors-hint" dir="ltr" /></div>
        <div className="field"><label htmlFor="sizes">Sizes</label><p className="hint" id="sizes-hint">Separated by commas, for example S, M, L, XL. Leave empty for one size.</p><input id="sizes" name="sizes" type="text" defaultValue={p?.sizes.join(", ")} aria-describedby="sizes-hint" /></div>
      </div>

      <div className="card-box">
        <h2 style={{ marginTop: 0 }}>Fabric and care</h2>
        <p className="muted">Only write what you can confirm, for example the composition on the label. Leave empty if you are not sure.</p>
        <div className="grid-2">
          <div className="field"><label htmlFor="fabric_en">Fabric (English)</label><textarea id="fabric_en" name="fabric_en" defaultValue={p?.fabric_en} /></div>
          <div className="field"><label htmlFor="fabric_ar">Fabric (Arabic)</label><textarea id="fabric_ar" name="fabric_ar" dir="rtl" lang="ar" defaultValue={p?.fabric_ar} /></div>
          <div className="field"><label htmlFor="care_en">Care (English)</label><textarea id="care_en" name="care_en" defaultValue={p?.care_en} /></div>
          <div className="field"><label htmlFor="care_ar">Care (Arabic)</label><textarea id="care_ar" name="care_ar" dir="rtl" lang="ar" defaultValue={p?.care_ar} /></div>
        </div>
      </div>

      <div className="card-box">
        <h2 style={{ marginTop: 0 }}>Visibility</h2>
        <fieldset style={{ border: 0, padding: 0, marginBottom: 12 }}>
          <legend style={{ fontWeight: 500, marginBottom: 8 }}>Gift occasions</legend>
          <div className="actions">{occasions.map(([v, l]) => <label key={v} className="check" style={{ marginBottom: 0 }}><input type="checkbox" name="occasions" value={v} defaultChecked={p?.occasions.includes(v)} /> {l}</label>)}</div>
        </fieldset>
        <label className="check"><input type="checkbox" name="is_new" defaultChecked={p ? p.is_new : true} /> Show in New arrivals</label>
        <label className="check"><input type="checkbox" name="hidden" defaultChecked={p?.hidden} /> Hide from the website</label>
      </div>
      <button className="btn" type="submit" disabled={pending}>{pending ? "Saving…" : p ? "Save changes" : "Publish product"}</button>
    </form>
  );
}
