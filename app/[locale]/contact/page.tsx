import type { Metadata } from "next";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";
import { getSettings } from "@/lib/store";
import { waLink } from "@/lib/phone";
import { WhatsAppIcon } from "@/components/Icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: dict(locale === "ar" ? "ar" : "en").contactPage.title, alternates: alternates(`/${locale}/contact`) };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = dict(locale);
  const c = t.contactPage;
  const s = await getSettings();
  const b = s.business;
  const ar = locale === "ar";
  const wa = waLink(s.whatsapp, ar ? "مرحباً كرافاتينو" : "Hello Cravattino");
  const address = ar ? b.address_ar || b.address_en : b.address_en;
  const hours = ar ? b.hours_ar || b.hours_en : b.hours_en;
  const any = wa || b.phone || b.email || address;
  return (
    <div className="wrap two-col section">
      <div>
        <h1>{c.title}</h1>
        <p style={{ color: "var(--mute)", marginTop: 14 }}>{c.intro}</p>
        {wa && <a className="btn" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> {c.chat}<span className="sr-only"> (opens in a new tab)</span></a>}
        <p style={{ marginTop: 32 }}>{c.quote} <a href={`/${locale}/uniforms`}>{t.nav.uniforms}</a> · <a href={`/${locale}/weddings`}>{t.nav.weddings}</a></p>
      </div>
      {any ? (
        <ul className="contact-list">
          {s.whatsapp && <li><span className="k">{t.whatsapp}</span><a href={wa} target="_blank" rel="noopener noreferrer" dir="ltr">{s.whatsapp}</a></li>}
          {b.phone && <li><span className="k">{c.call}</span><a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} dir="ltr">{b.phone}</a></li>}
          {b.email && <li><span className="k">{c.email}</span><a href={`mailto:${b.email}`}>{b.email}</a></li>}
          {address && <li><span className="k">{c.address}</span>{address}</li>}
          {hours && <li><span className="k">{c.hours}</span>{hours}</li>}
        </ul>
      ) : <p>{c.missing}</p>}
    </div>
  );
}
