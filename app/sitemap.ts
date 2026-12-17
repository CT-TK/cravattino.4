import type { MetadataRoute } from "next";
import { config } from "@/lib/config";
import { listCategories, listProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, products] = await Promise.all([listCategories(), listProducts()]);
  const paths = ["", "/new", "/uniforms", "/weddings", "/gifts", "/lookbook", "/about", "/contact", "/legal/privacy", "/legal/terms", "/legal/cookies", "/legal/returns", "/legal/delivery", ...cats.filter((c) => c.slug !== "gift-sets").map((c) => `/c/${c.slug}`), ...products.map((p) => `/p/${p.slug}`)];
  return paths.flatMap((p) => ["en", "ar"].map((l) => ({ url: `${config.siteUrl}/${l}${p}`, alternates: { languages: { en: `${config.siteUrl}/en${p}`, ar: `${config.siteUrl}/ar${p}` } } })));
}
