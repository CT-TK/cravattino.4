import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import { dict } from "@/lib/i18n";
import { localeFrom } from "@/lib/page";
import { listProducts } from "@/lib/store";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: dict(locale === "ar" ? "ar" : "en").searchPage.title, robots: { index: false } };
}

export default async function SearchPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> }) {
  const locale = await localeFrom(params);
  const t = dict(locale);
  const q = String((await searchParams).q || "").trim().slice(0, 80);
  const norm = (s: string) => s.toLowerCase().normalize("NFKD");
  const words = norm(q).split(/\s+/).filter(Boolean);
  const results = words.length
    ? (await listProducts()).filter((p) => {
        const hay = norm([p.name_en, p.name_ar, p.desc_en, p.desc_ar, p.category, ...p.colors.flatMap((c) => [c.name_en, c.name_ar])].join(" "));
        return words.every((w) => hay.includes(w));
      })
    : [];
  return (
    <>
      <div className="wrap page-intro">
        <h1>{t.searchPage.title}</h1>
        <form role="search" method="get" action={`/${locale}/search`} style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <div className="field" style={{ flex: 1, margin: 0 }}>
            <label htmlFor="q" className="sr-only">{t.search}</label>
            <input id="q" name="q" type="search" defaultValue={q} placeholder={t.searchPlaceholder} maxLength={80} />
          </div>
          <button className="btn" type="submit">{t.search}</button>
        </form>
        {q && <p aria-live="polite" style={{ marginTop: 16 }}>{results.length ? t.searchPage.results(results.length, q) : t.searchPage.none}</p>}
      </div>
      {results.length > 0 && <ul className="grid">{results.map((p) => <li key={p.id}><ProductCard p={p} locale={locale} level={2} /></li>)}</ul>}
    </>
  );
}
