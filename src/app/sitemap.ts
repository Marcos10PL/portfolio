import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

const languages = Object.fromEntries(
  routing.locales.map(locale => [locale, `${SITE_URL}/${locale}`]),
);

export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.map(locale => ({
    url: `${SITE_URL}/${locale}`,
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }));
}
