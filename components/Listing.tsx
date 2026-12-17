import type { ReactNode } from "react";
import Art from "./Art";
import ProductCard from "./ProductCard";
import { dict } from "@/lib/i18n";
import type { Locale, Product } from "@/lib/types";

type Search = { sort?: string; color?: string; page?: string };
const PAGE = 24;

export function applyListing(products: Product[], sp: Search) {
  let list = [...products];
  if (sp.color) list = list.filter((p) => p.colors.some((c) => c.id === sp.color));
  if (sp.sort === "newest") list.sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (sp.sort === "price-asc") list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (sp.sort === "price-desc") list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  return list;
}

export default function Listing({ locale, title, all, sp, basePath, subnav }: { locale: Locale; title: string; all: Product[]; sp: Search; basePath: string; subnav?: { href: string; label: string; current: boolean }[] }) {
  const t = dict(locale);
  const c = t.category;
  const list = applyListing(all, sp);
  const page = Math.max(1, Math.min(50, Number(sp.page) || 1));
  const shown = list.slice(0, page * PAGE);
  const colors = new Map<string, string>();
  all.forEach((p) => p.colors.forEach((x) => colors.set(x.id, locale === "ar" ? x.name_ar : x.name_en)));
  const more = new URLSearchParams();
  if (sp.sort) more.set("sort", sp.sort);
  if (sp.color) more.set("color", sp.color);
  more.set("page", String(page + 1));

  const items: ReactNode[] = [];
  const edArt = ["jacket", "shirt", "vest"] as const;
  shown.forEach((p, i) => {
    items.push(<li key={p.id}><ProductCard p={p} locale={locale} level={2} /></li>);
    if ((i + 1) % 8 === 0 && i + 1 < shown.length) {
      items.push(
        <li key={`ed-${i}`} className="editorial">
          <div className="editorial-block on-dark">
            <Art className="art" kind={edArt[((i + 1) / 8 - 1) % edArt.length]} color="#F7F7F5" />
            <div className="copy"><h2>{c.howToWear}</h2><p>{c.howToWearText}</p><a className="link-caps" href={`/${locale}/lookbook`}>{t.homePage.lookbookCta}</a></div>
          </div>
        </li>
      );
    }
  });

  return (
    <>
      <div className="listing-head">
        <div className="wrap top">
          <h1>{title}</h1>
          {subnav && (
            <nav aria-label={title}>
              <ul className="subnav">
                {subnav.map((s) => <li key={s.href}><a href={s.href} aria-current={s.current ? "page" : undefined}>{s.label}</a></li>)}
              </ul>
            </nav>
          )}
        </div>
      </div>
      <div className="wrap toolbar">
        <p className="count" aria-live="polite">{c.products(list.length)}</p>
        <form method="get" action={basePath}>
          <label htmlFor="f-color">{c.color}</label>
          <select id="f-color" name="color" defaultValue={sp.color || ""}>
            <option value="">{c.allColors}</option>
            {[...colors].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
          <label htmlFor="f-sort">{c.sortBy}</label>
          <select id="f-sort" name="sort" defaultValue={sp.sort || ""}>
            <option value="">{c.sort.suggested}</option>
            <option value="newest">{c.sort.newest}</option>
            <option value="price-asc">{c.sort.priceAsc}</option>
            <option value="price-desc">{c.sort.priceDesc}</option>
          </select>
          <button type="submit" className="btn ghost" style={{ minHeight: 40, padding: "8px 16px" }}>{c.apply}</button>
        </form>
      </div>
      {shown.length ? <ul className="grid">{items}</ul> : <div className="wrap empty"><p>{c.empty}</p></div>}
      {shown.length < list.length && <div className="more"><a className="btn ghost" href={`${basePath}?${more}`}>{c.showMore}</a></div>}
    </>
  );
}
