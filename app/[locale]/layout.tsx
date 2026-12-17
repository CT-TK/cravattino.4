import "@fontsource/bodoni-moda/500.css";
import "@fontsource/bodoni-moda/600.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/noto-naskh-arabic/500.css";
import "../globals.css";
import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { dict, isLocale } from "@/lib/i18n";
import { getSettings, listCategories } from "@/lib/store";
import { config } from "@/lib/config";
import { waDigits } from "@/lib/phone";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const ar = locale === "ar";
  return {
    metadataBase: new URL(config.siteUrl),
    title: { default: ar ? "كرافاتينو | ملابس رجالية في لبنان" : "Cravattino | Men's wear in Lebanon", template: "%s | Cravattino" },
    description: ar ? "ربطات عنق وقمصان وبدلات وأزياء موحدة للشركات، مع التوصيل إلى كل لبنان." : "Ties, shirts, suits and company uniforms, with delivery everywhere in Lebanon.",
    alternates: { languages: { en: "/en", ar: "/ar" } },
    openGraph: { siteName: "Cravattino", locale: ar ? "ar_LB" : "en_LB", type: "website" },
    icons: { icon: "/icon.svg" }
  };
}

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dict(locale);
  const nonce = (await headers()).get("x-nonce") || undefined;
  const [s, cats] = await Promise.all([getSettings(), listCategories()]);
  const wa = waDigits(s.whatsapp);
  const waHref = wa ? `https://wa.me/${wa}` : "";
  const categories = cats.map((c) => ({ href: c.slug === "gift-sets" ? "/gifts" : `/c/${c.slug}`, name: locale === "ar" ? c.name_ar : c.name_en }));
  return (
    <html lang={locale} dir={t.dir}>
      <body>
        <a className="skip" href="#main">{t.skip}</a>
        <Header locale={locale} announcement={locale === "ar" ? s.announcement_ar : s.announcement_en} whatsappHref={waHref} categories={categories} />
        <main id="main" tabIndex={-1} style={{ outline: "none" }}>{children}</main>
        <Footer locale={locale} s={s} waHref={waHref} />
        <CookieConsent locale={locale} nonce={nonce} />
      </body>
    </html>
  );
}
