import Art from "./Art";
import { price } from "@/lib/format";
import { mediaUrl } from "@/lib/store";
import type { Locale, Product } from "@/lib/types";

export default function ProductCard({ p, locale, priceVisible = true, level = 3 }: { p: Product; locale: Locale; priceVisible?: boolean; level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  const name = locale === "ar" ? p.name_ar || p.name_en : p.name_en;
  const img = p.images[0] ? mediaUrl(p.images[0]) : "";
  const colorNames = p.colors.map((c) => (locale === "ar" ? c.name_ar : c.name_en)).join(", ");
  return (
    <a className="card" href={`/${locale}/p/${p.slug}`}>
      <div className="media">
        {img ? <img src={img} alt={name} loading="lazy" width={800} height={1000} /> : <Art kind={p.art} color={p.colors[0]?.hex || "#1F2A44"} stripes={p.art === "tie" && p.slug.includes("stripe")} />}
      </div>
      <div className="meta">
        <H>{name}</H>
        {priceVisible && <p className="price">{price(p.price, locale)}</p>}
        {p.colors.length > 1 && (
          <>
            <span className="sr-only">{colorNames}</span>
            <ul className="dots" aria-hidden="true">
              {p.colors.map((c) => <li key={c.id} style={{ background: c.hex }} />)}
            </ul>
          </>
        )}
      </div>
    </a>
  );
}
