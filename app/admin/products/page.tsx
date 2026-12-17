import AdminShell from "@/components/AdminShell";
import { requireAdmin } from "@/lib/admin-guard";
import { listCategories, listProducts } from "@/lib/store";
import { price } from "@/lib/format";
import { toggleProductAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ deleted?: string; cat?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [products, cats] = await Promise.all([listProducts({ includeHidden: true }), listCategories(true)]);
  const list = sp.cat ? products.filter((p) => p.category === sp.cat) : products;
  const catName = (slug: string) => cats.find((c) => c.slug === slug)?.name_en || slug;
  return (
    <AdminShell current="/admin/products">
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <h1>Products</h1>
        <a className="btn" href="/admin/products/new">Add product</a>
      </div>
      {sp.deleted && <p className="notice" role="status">Product deleted.</p>}
      <form method="get" className="actions" style={{ marginBottom: 16 }}>
        <label htmlFor="cat">Category</label>
        <select id="cat" name="cat" defaultValue={sp.cat || ""} style={{ minHeight: 40, padding: "6px 10px" }}>
          <option value="">All</option>
          {cats.map((c) => <option key={c.id} value={c.slug}>{c.name_en}</option>)}
        </select>
        <button className="btn ghost" type="submit">Filter</button>
      </form>
      <table>
        <thead><tr><th scope="col">Name</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id}>
              <td><a href={`/admin/products/${p.id}`}>{p.name_en}</a>{p.demo && <> <span className="pill new">sample</span></>}{p.is_new && <> <span className="pill">new arrival</span></>}</td>
              <td>{catName(p.category)}</td>
              <td>{price(p.price, "en")}</td>
              <td>{p.hidden ? "Hidden" : "Published"}</td>
              <td>
                <form action={toggleProductAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="btn ghost" type="submit">{p.hidden ? "Publish" : "Hide"}</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!list.length && <p className="muted">No products yet.</p>}
    </AdminShell>
  );
}
