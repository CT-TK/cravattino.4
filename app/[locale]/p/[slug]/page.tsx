import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Art from "@/components/Art";
import ProductBuy from "@/components/ProductBuy";
import ProductCard from "@/components/ProductCard";
import Rail from "@/components/Rail";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";
import { price } from "@/lib/format";
import { config } from "@/lib/config";
import { getCategoryBySlug, getProductBySlug, getSettings, listProducts, mediaUrl } from "@/lib/store";

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return {};
  const ar = locale === "ar";
  return {
    title: ar ? p.name_ar || p.name_en : p.name_en,
    description: (ar ? p.desc_ar || p.desc_en : p.desc_en).slice(0, 160),
    alternates: alternates(`/${locale}/p/${slug}`),
    openGraph: p.images[0] ? { images: [mediaUrl(p.images[0])] } : undefined
  };
}

export default async function ProductPage({ params }: P) {
  const locale = await localeFrom(params);
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const t = dict(locale);
  const ar = locale === "ar";
  const tr = (en: string, a: string) => (ar ? a || en : en);
  const [s, cat, all] = await Promise.all([getSettings(), getCategoryBySlug(p.category), listProducts()]);
  const name = tr(p.name_en, p.name_ar);
  const related = all.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 8);
  const guide = ["shirt", "polo"].includes(p.art) ? "shirt" : ["jacket", "vest", "trousers"].includes(p.art) ? "suit" : p.art === "belt" ? "belt" : "none";
  const url = `${config.siteUrl}/${locale}/p/${p.slug}`;
  const images = p.images.map(mediaUrl);
  const fabric = tr(p.fabric_en, p.fabric_ar);
  const care = tr(p.care_en, p.care_ar);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name_en,
    description: p.desc_en,
    brand: { "@type": "Brand", name: "Cravattino" },
    ...(images[0] ? { image: images } : {}),
    ...(p.price !== null && !p.demo ? { offers: { "@type": "Offer", priceCurrency: "USD", price: p.price, url } } : {})
  };

  return (
    <>
      <div className="pdp">
        <div className="gallery">
          {images.length ? (
            images.map((src, i) => <figure key={src}><img src={src} alt={i === 0 ? name : `${name} (${i + 1})`} width={1200} height={1500} loading={i === 0 ? "eager" : "lazy"} /></figure>)
          ) : (
            <>
              {p.colors.slice(0, 3).map((c) => <figure key={c.id}><Art kind={p.art} color={c.hex} stripes={p.art === "tie" && p.slug.includes("stripe")} title={`${name}, ${tr(c.name_en, c.name_ar)}`} /></figure>)}
              {p.colors.length === 0 && <figure><Art kind={p.art} color="#1F2A44" title={name} /></figure>}
            </>
          )}
        </div>
        <div className="info">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              <li><a href={`/${locale}`}>{t.home}</a></li>
              {cat && <li><a href={cat.slug === "gift-sets" ? `/${locale}/gifts` : `/${locale}/c/${cat.slug}`}>{tr(cat.name_en, cat.name_ar)}</a></li>}
              <li aria-current="page">{name}</li>
            </ol>
          </nav>
          <h1>{name}</h1>
          <p className="price">{price(p.price, locale)}</p>
          {p.demo && <p className="demo">{t.product.demoNote}</p>}
          <ProductBuy locale={locale} name={name} colors={p.colors} sizes={p.sizes} guide={guide} waNumber={s.whatsapp} url={url} />
          <div className="acc">
            <details open>
              <summary>{t.product.description}</summary>
              <div className="body"><p>{tr(p.desc_en, p.desc_ar)}</p></div>
            </details>
            {fabric && (
              <details>
                <summary>{t.product.fabric}</summary>
                <div className="body"><p>{fabric}</p></div>
              </details>
            )}
            {care && (
              <details>
                <summary>{t.product.care}</summary>
                <div className="body"><p>{care}</p></div>
              </details>
            )}
            <details>
              <summary>{t.product.delivery}</summary>
              <div className="body"><p>{tr(s.delivery_en, s.delivery_ar)}</p><p><a href={`/${locale}/legal/delivery`}>{t.footer.delivery}</a></p></div>
            </details>
            <details>
              <summary>{t.product.returns}</summary>
              <div className="body"><p>{t.product.returnsText}</p><p><a href={`/${locale}/legal/returns`}>{t.legalTitles.returns}</a></p></div>
            </details>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <Rail title={t.product.related} headingId="related" labels={{ prev: t.homePage.prev, next: t.homePage.next }}>
          {related.map((x) => <li key={x.id}><ProductCard p={x} locale={locale} /></li>)}
        </Rail>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
