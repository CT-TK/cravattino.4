import type { Metadata } from "next";
import Art from "@/components/Art";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";
import { isLight } from "@/lib/art";
import { listLookbook, listProducts, mediaUrl } from "@/lib/store";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = dict(locale === "ar" ? "ar" : "en");
  return { title: t.lookbook.title, description: t.lookbook.intro, alternates: alternates(`/${locale}/lookbook`) };
}

export default async function LookbookPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = dict(locale);
  const [looks, products] = await Promise.all([listLookbook(), listProducts()]);
  const tr = (en: string, ar: string) => (locale === "ar" ? ar || en : en);
  return (
    <>
      <div className="wrap page-intro">
        <h1>{t.lookbook.title}</h1>
        <p>{t.lookbook.intro}</p>
      </div>
      {looks.map((l, i) => {
        const items = l.product_ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
        const caption = tr(l.caption_en, l.caption_ar);
        return (
          <section key={l.id} id={l.id} className="split" aria-label={caption} style={i % 2 ? { direction: undefined } : undefined}>
            <div className="pane" style={{ background: l.tint, order: i % 2 ? 2 : 0 }}>
              {l.image ? <img src={mediaUrl(l.image)} alt={caption} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Art kind={l.art} color={isLight(l.tint) ? "#1F2A44" : "#F7F7F5"} />}
            </div>
            <div className="text">
              <h2>{caption}</h2>
              {items.length > 0 && (
                <>
                  <h3 style={{ marginTop: 16 }}>{t.lookbook.inLook}</h3>
                  <ul style={{ paddingInlineStart: 18 }}>
                    {items.map((p) => <li key={p!.id}><a href={`/${locale}/p/${p!.slug}`}>{tr(p!.name_en, p!.name_ar)}</a></li>)}
                  </ul>
                </>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
