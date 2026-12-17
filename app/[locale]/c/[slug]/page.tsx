import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Listing from "@/components/Listing";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";
import { getCategoryBySlug, listCategories, listProducts } from "@/lib/store";

type P = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  const c = await getCategoryBySlug(slug);
  if (!c) return {};
  const name = locale === "ar" ? c.name_ar : c.name_en;
  return { title: name, description: dict(locale === "ar" ? "ar" : "en").category.seo(name), alternates: alternates(`/${locale}/c/${slug}`) };
}

export default async function CategoryPage({ params, searchParams }: P) {
  const locale = await localeFrom(params);
  const { slug } = await params;
  if (slug === "gift-sets") redirect(`/${locale}/gifts`);
  const sp = await searchParams;
  const [cat, cats, products] = await Promise.all([getCategoryBySlug(slug), listCategories(), listProducts()]);
  if (!cat) notFound();
  const t = dict(locale);
  const name = locale === "ar" ? cat.name_ar : cat.name_en;
  const subnav = [
    { href: `/${locale}/new`, label: t.category.newArrivals, current: false },
    ...cats.filter((c) => c.slug !== "gift-sets").map((c) => ({ href: `/${locale}/c/${c.slug}`, label: locale === "ar" ? c.name_ar : c.name_en, current: c.slug === slug }))
  ];
  return (
    <>
      <Listing locale={locale} title={name} all={products.filter((p) => p.category === slug)} sp={sp} basePath={`/${locale}/c/${slug}`} subnav={subnav} />
      <div className="wrap seo">
        <p>{t.category.seo(name)}</p>
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol><li><a href={`/${locale}`}>{t.home}</a></li><li aria-current="page">{name}</li></ol>
        </nav>
      </div>
    </>
  );
}
