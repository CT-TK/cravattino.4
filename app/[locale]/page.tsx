import Art from "@/components/Art";
import Rail from "@/components/Rail";
import ProductCard from "@/components/ProductCard";
import NewsletterForm from "@/components/NewsletterForm";
import { dict } from "@/lib/i18n";
import { localeFrom } from "@/lib/page";
import { getSettings, listCategories, listLookbook, listProducts, mediaUrl } from "@/lib/store";
import { artSvg, isLight } from "@/lib/art";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = dict(locale);
  const h = t.homePage;
  const L = (p: string) => `/${locale}${p}`;
  const [s, cats, products, looks] = await Promise.all([getSettings(), listCategories(), listProducts(), listLookbook()]);
  const tr = (en: string, ar: string) => (locale === "ar" ? ar || en : en);
  const fresh = products.filter((p) => p.is_new).slice(0, 12);
  const newList = fresh.length ? fresh : products.slice(0, 8);
  const heroImg = mediaUrl(s.home.hero_image);
  const campaignImg = mediaUrl(s.home.campaign_image);
  const shown = cats.filter((c) => c.slug !== "gift-sets").slice(0, 4);
  const campaignHref = s.home.campaign_link.startsWith("/") && !s.home.campaign_link.startsWith("//") ? L(s.home.campaign_link) : L("/new");

  return (
    <>
      <section className={`hero on-dark${heroImg ? " has-photo" : ""}`} aria-labelledby="hero-title">
        {heroImg ? <img src={heroImg} alt="" fetchPriority="high" /> : <div className="tie" aria-hidden="true" dangerouslySetInnerHTML={{ __html: artSvg("tie", "#F7F7F5", { stripes: false }) }} />}
        <div className="copy">
          <h1 id="hero-title">{tr(s.home.hero_title_en, s.home.hero_title_ar)}</h1>
          <p>{tr(s.home.hero_sub_en, s.home.hero_sub_ar)}</p>
          <div className="links">
            <a className="link-caps" href={L("/new")}>{h.shopNew}</a>
            <a className="link-caps" href={L("/uniforms")}>{h.uniformsLink}</a>
          </div>
        </div>
      </section>

      <div className="season"><p>{tr(s.home.season_en, s.home.season_ar)}</p></div>

      <Rail title={h.categoriesTitle} headingId="cats" labels={{ prev: h.prev, next: h.next }}>
        {shown.map((c) => (
          <li key={c.id}>
            <a className="card cat-card" href={L(`/c/${c.slug}`)}>
              <div className="media">{c.image ? <img src={mediaUrl(c.image)} alt="" loading="lazy" /> : <Art kind={c.art} color={c.slug === "ties" ? "#6B1E2E" : c.slug === "shirts" ? "#AFC6DE" : c.slug === "suits" ? "#1F2A44" : "#B88A5A"} stripes={c.art === "tie"} />}</div>
              <div className="meta"><h3>{tr(c.name_en, c.name_ar)}</h3></div>
            </a>
          </li>
        ))}
      </Rail>

      <section className="banner on-dark" aria-labelledby="campaign-title">
        {campaignImg ? <img src={campaignImg} alt="" loading="lazy" /> : <Art className="art" kind="shirt" color="#F7F7F5" />}
        <div className="copy">
          <h2 id="campaign-title">{tr(s.home.campaign_title_en, s.home.campaign_title_ar)}</h2>
          <p>{tr(s.home.campaign_text_en, s.home.campaign_text_ar)}</p>
          <a className="btn light" href={campaignHref}>{h.discover}</a>
        </div>
      </section>

      <Rail title={h.newTitle} headingId="new" labels={{ prev: h.prev, next: h.next }} action={<a className="link-caps" href={L("/new")} style={{ marginInlineEnd: 12 }}>{h.viewAll}</a>}>
        {newList.map((p) => <li key={p.id}><ProductCard p={p} locale={locale} /></li>)}
      </Rail>

      <section className="split" aria-labelledby="uni-title">
        <div className="pane"><Art kind="polo" color="#1F2A44" /></div>
        <div className="text">
          <h2 id="uni-title">{h.uniformsTitle}</h2>
          <p>{h.uniformsText}</p>
          <div><a className="btn" href={L("/uniforms")}>{h.uniformsCta}</a></div>
        </div>
      </section>

      <section className="how on-dark section" aria-labelledby="how-title">
        <div className="wrap">
          <h2 id="how-title">{h.howTitle}</h2>
          <ol>
            {h.how.map((x) => (
              <li key={x.t}><h3>{x.t}</h3><p>{x.d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="duo" aria-label={`${h.giftsTitle}, ${h.weddingsTitle}`}>
        <a className="tile" href={L("/gifts")}>
          <div className="art" dangerouslySetInnerHTML={{ __html: artSvg("giftbox", "#6B1E2E") }} />
          <div className="copy"><h2>{h.giftsTitle}</h2><p>{h.giftsText}</p><span className="link-caps">{h.giftsCta}</span></div>
        </a>
        <a className="tile" href={L("/weddings")}>
          <div className="art" dangerouslySetInnerHTML={{ __html: artSvg("bowtie", "#111111") }} />
          <div className="copy"><h2>{h.weddingsTitle}</h2><p>{h.weddingsText}</p><span className="link-caps">{h.weddingsCta}</span></div>
        </a>
      </section>

      {looks.length > 0 && (
        <Rail title={h.lookbookTitle} headingId="looks" labels={{ prev: h.prev, next: h.next }} action={<a className="link-caps" href={L("/lookbook")} style={{ marginInlineEnd: 12 }}>{h.lookbookCta}</a>}>
          {looks.map((l) => (
            <li key={l.id}>
              <a className="card look-card" href={L(`/lookbook#${l.id}`)}>
                <div className="media" style={{ ["--tint" as string]: l.tint }}>{l.image ? <img src={mediaUrl(l.image)} alt={tr(l.caption_en, l.caption_ar)} loading="lazy" /> : <Art kind={l.art} color={isLight(l.tint) ? "#1F2A44" : "#F7F7F5"} />}</div>
                <div className="meta"><p>{tr(l.caption_en, l.caption_ar)}</p></div>
              </a>
            </li>
          ))}
        </Rail>
      )}

      <section className="newsletter section" aria-labelledby="nl-title">
        <div className="wrap inner">
          <h2 id="nl-title">{t.newsletter.title}</h2>
          <NewsletterForm locale={locale} idPrefix="home" whatsapp={s.whatsapp} />
        </div>
      </section>
    </>
  );
}
