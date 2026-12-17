import type { Metadata } from "next";
import WeddingForm from "@/components/WeddingForm";
import ProductCard from "@/components/ProductCard";
import Rail from "@/components/Rail";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";
import { listProducts } from "@/lib/store";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = dict(locale === "ar" ? "ar" : "en");
  return { title: t.weddings.title, description: t.weddings.intro, alternates: alternates(`/${locale}/weddings`) };
}

export default async function WeddingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = dict(locale);
  const items = (await listProducts()).filter((p) => p.occasions.includes("wedding"));
  return (
    <>
      <div className="wrap two-col section">
        <div>
          <h1>{t.weddings.title}</h1>
          <p style={{ color: "var(--mute)", marginTop: 14, fontSize: "1.05rem" }}>{t.weddings.intro}</p>
        </div>
        <WeddingForm locale={locale} />
      </div>
      {items.length > 0 && (
        <Rail title={t.weddings.shop} headingId="wed-shop" labels={{ prev: t.homePage.prev, next: t.homePage.next }}>
          {items.map((p) => <li key={p.id}><ProductCard p={p} locale={locale} /></li>)}
        </Rail>
      )}
    </>
  );
}
