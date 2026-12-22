import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  Caveat_Brush,
  Instrument_Sans,
  Permanent_Marker,
} from "next/font/google";
import { notFound } from "next/navigation";
import Nav from "@/components/nav";
import Sky from "@/components/space/sky";
import { routing } from "@/i18n/routing";
// Kolejność ma znaczenie: najpierw reset z Tailwinda, potem style sekcji
import "@/style/tailwind.css";
import "@/style/base.css";
import "@/style/sky.css";
import "@/style/nav.css";
import "@/style/hero.css";
import "@/style/experience.css";
import "@/style/projects.css";
import "@/style/skills.css";
import "@/style/contact.css";

const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marker",
});
const caveat = Caveat_Brush({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-caveat",
});
const instrument = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument",
});

export const generateStaticParams = () =>
  routing.locales.map(locale => ({ locale }));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });

  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
      locale: locale === "pl" ? "pl_PL" : "en_US",
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${marker.variable} ${caveat.variable} ${instrument.variable}`}
    >
      <body>
        <NextIntlClientProvider>
          <Sky />
          <Nav />
          <main>{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
