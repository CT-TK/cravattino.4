import type { Metadata } from "next";
import GiftQuoteForm from "@/components/GiftQuoteForm";
import ProductCard from "@/components/ProductCard";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";
import { listProducts } from "@/lib/store";

const occasions = ["fathers-day", "birthday", "wedding", "christmas", "corporate"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = dict(locale === "ar" ? "ar" : "en");
  return { title: t.gifts.title, description: t.gifts.intro, alternates: alternates(`/${locale}/gifts`) };
}

export default async function GiftsPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ occasion?: string }> }) {
  const locale = await localeFrom(params);
  const { occasion } = await searchParams;
  const t = dict(locale);
  const active = occasion && occasions.includes(occasion) ? occasion : "";
  const sets = (await listProducts()).filter((p) => p.category === "gift-sets" && (!active || p.occasions.includes(active)));
  return (
    <>
      <div className="wrap page-intro">
        <h1>{t.gifts.title}</h1>
        <p>{t.gifts.intro}</p>
      </div>
      <div className="wrap">
        <nav aria-label={t.gifts.occasion}>
          <ul className="chips">
            <li><a href={`/${locale}/gifts`} aria-current={!active ? "page" : undefined}>{t.gifts.all}</a></li>
            {occasions.map((o) => <li key={o}><a href={`/${locale}/gifts?occasion=${o}`} aria-current={active === o ? "page" : undefined}>{t.gifts.occasions[o]}</a></li>)}
          </ul>
        </nav>
        <p className="count" aria-live="polite" style={{ color: "var(--mute)", fontSize: ".85rem" }}>{t.category.products(sets.length)}</p>
      </div>
      {sets.length ? <ul className="grid">{sets.map((p) => <li key={p.id}><ProductCard p={p} locale={locale} level={2} /></li>)}</ul> : <div className="wrap empty"><p>{t.category.empty}</p></div>}
      <section className="section newsletter" aria-labelledby="corp-title">
        <div className="wrap two-col">
          <div>
            <h2 id="corp-title">{t.gifts.corporateTitle}</h2>
            <p style={{ marginTop: 12 }}>{t.gifts.corporateText}</p>
          </div>
          <GiftQuoteForm locale={locale} />
        </div>
      </section>
    </>
  );
}
