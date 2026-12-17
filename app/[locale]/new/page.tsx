import type { Metadata } from "next";
import Listing from "@/components/Listing";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";
import { listCategories, listProducts } from "@/lib/store";

type P = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return { title: dict(locale === "ar" ? "ar" : "en").nav.newArrivals, alternates: alternates(`/${locale}/new`) };
}

export default async function NewPage({ params, searchParams }: P) {
  const locale = await localeFrom(params);
  const sp = await searchParams;
  const t = dict(locale);
  const [cats, products] = await Promise.all([listCategories(), listProducts()]);
  const fresh = products.filter((p) => p.is_new);
  const subnav = [
    { href: `/${locale}/new`, label: t.category.newArrivals, current: true },
    ...cats.filter((c) => c.slug !== "gift-sets").map((c) => ({ href: `/${locale}/c/${c.slug}`, label: locale === "ar" ? c.name_ar : c.name_en, current: false }))
  ];
  return <Listing locale={locale} title={t.nav.newArrivals} all={fresh} sp={{ sort: "newest", ...sp }} basePath={`/${locale}/new`} subnav={subnav} />;
}
