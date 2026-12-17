import type { Metadata } from "next";
import StopForm from "@/components/StopForm";
import { dict } from "@/lib/i18n";
import { localeFrom } from "@/lib/page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: dict(locale === "ar" ? "ar" : "en").newsletter.stopTitle, robots: { index: false } };
}

export default async function StopPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = dict(locale);
  return (
    <div className="wrap section">
      <h1>{t.newsletter.stopTitle}</h1>
      <p style={{ color: "var(--mute)", margin: "14px 0 28px" }}>{t.newsletter.stopText}</p>
      <StopForm locale={locale} />
    </div>
  );
}
