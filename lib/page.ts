import "server-only";
import { notFound } from "next/navigation";
import { isLocale } from "./i18n";
import type { Locale } from "./types";

export async function localeFrom(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

export const alternates = (path: string) => ({
  canonical: path,
  languages: { en: `/en${path.replace(/^\/(en|ar)/, "")}`, ar: `/ar${path.replace(/^\/(en|ar)/, "")}` }
});
