import type { Metadata } from "next";
import Art from "@/components/Art";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: dict(locale === "ar" ? "ar" : "en").about.title, alternates: alternates(`/${locale}/about`) };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = dict(locale);
  return (
    <section className="split" aria-labelledby="about-title">
      <div className="pane" style={{ background: "var(--wine)", backgroundImage: "repeating-linear-gradient(135deg, var(--wine) 0 46px, var(--wine-deep) 46px 50px)" }}>
        <Art kind="tie" color="#F7F7F5" />
      </div>
      <div className="text">
        <h1 id="about-title">{t.about.title}</h1>
        {t.about.body.map((p) => <p key={p} style={{ color: "var(--ink)" }}>{p}</p>)}
        <div><a className="btn" href={`/${locale}/contact`}>{t.contact}</a></div>
      </div>
    </section>
  );
}
