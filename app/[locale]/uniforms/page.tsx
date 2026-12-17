import type { Metadata } from "next";
import UniformBuilder from "@/components/UniformBuilder";
import { dict } from "@/lib/i18n";
import { alternates, localeFrom } from "@/lib/page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = dict(locale === "ar" ? "ar" : "en");
  return { title: t.uniform.title, description: t.uniform.intro, alternates: alternates(`/${locale}/uniforms`) };
}

export default async function UniformsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = dict(locale);
  return (
    <>
      <div className="wrap page-intro">
        <h1>{t.uniform.title}</h1>
        <p>{t.uniform.intro}</p>
      </div>
      <UniformBuilder locale={locale} />
    </>
  );
}
