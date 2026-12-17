import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";
import { getSettings } from "@/lib/store";
import { hasMissingBusiness, legalBody, legalDocs, type LegalDoc } from "@/lib/legal";

type P = { params: Promise<{ locale: string; doc: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, doc } = await params;
  const t = dict(locale === "ar" ? "ar" : "en");
  return { title: t.legalTitles[doc] || "", alternates: alternates(`/${locale}/legal/${doc}`) };
}

export default async function LegalPage({ params }: P) {
  const locale = await localeFrom(params);
  const { doc } = await params;
  if (!legalDocs.includes(doc as LegalDoc)) notFound();
  const t = dict(locale);
  const s = await getSettings();
  const date = new Date(s.policy_version + "T12:00:00Z").toLocaleDateString(locale === "ar" ? "ar-LB" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
  return (
    <article className="wrap legal">
      <h1>{t.legalTitles[doc]}</h1>
      <p className="updated">{t.updated}: <time dateTime={s.policy_version}>{date}</time></p>
      {doc !== "cookies" && doc !== "delivery" && hasMissingBusiness(s) && <p className="draft" role="note">{t.legalDraftNote}</p>}
      {legalBody(doc as LegalDoc, locale, s)}
    </article>
  );
}
