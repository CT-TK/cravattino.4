"use client";
import { usePathname } from "next/navigation";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import NewsletterForm from "./NewsletterForm";

export default function FooterNewsletter({ locale, whatsapp }: { locale: Locale; whatsapp: string }) {
  const path = usePathname();
  const t = dict(locale);
  if (path === `/${locale}`) {
    return <p style={{ color: "var(--mute)" }}>{t.newsletter.text} <a href="#nl-title">{t.newsletter.submit}</a></p>;
  }
  return <NewsletterForm locale={locale} compact idPrefix="foot" whatsapp={whatsapp} />;
}
