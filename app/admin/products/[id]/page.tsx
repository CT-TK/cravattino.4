import { notFound } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { getProduct, getSettings, listCategories, mediaUrl } from "@/lib/store";
import { price } from "@/lib/format";
import { config } from "@/lib/config";
import { deleteProductAction } from "../../actions";
import ProductForm from "./ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const [p, cats, s] = await Promise.all([id === "new" ? null : getProduct(id), listCategories(true), getSettings()]);
  if (id !== "new" && !p) notFound();
  const imageUrls = Object.fromEntries((p?.images || []).map((i) => [i, mediaUrl(i)]));
  const url = p ? `${config.siteUrl}/en/p/${p.slug}` : "";
  const share = p ? `New at Cravattino: ${p.name_en}${p.name_ar ? " / " + p.name_ar : ""}\n${price(p.price, "en")}\n${url}` : "";
  return (
    <AdminShell current="/admin/products">
      <p><a href="/admin/products">← All products</a></p>
      <h1>{p ? `Edit: ${p.name_en}` : "Add product"}</h1>
      {sp.saved && p && (
        <div className="notice" role="status">
          <p style={{ margin: "0 0 10px" }}>{sp.saved === "new" ? "Product published." : "Changes saved."} {p.hidden && "It is hidden from the website."}</p>
          {!p.hidden && (
            <div className="actions">
              <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">Share to WhatsApp</a>
              <a className="btn ghost" href={`/en/p/${p.slug}`} target="_blank" rel="noopener">View on website</a>
            </div>
          )}
          {!p.hidden && <p className="muted" style={{ margin: "10px 0 0" }}>WhatsApp opens with the message ready. Choose your broadcast list and send it. Your subscriber list is on the <a href="/admin/subscribers">WhatsApp subscribers</a> page.{!s.whatsapp && " Add your own WhatsApp number in Settings so customers can order."}</p>}
        </div>
      )}
      <ProductForm p={p} cats={cats} imageUrls={imageUrls} />
      {p && (
        <form action={deleteProductAction} style={{ marginTop: 40 }}>
          <input type="hidden" name="id" value={p.id} />
          <h2>Delete product</h2>
          <p className="muted">This removes the product and its photos permanently.</p>
          <label className="check"><input type="checkbox" name="confirm" required /> Yes, delete this product permanently</label>
          <button className="btn danger" type="submit">Delete this product</button>
        </form>
      )}
    </AdminShell>
  );
}
