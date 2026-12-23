import type { Metadata, Viewport } from "next";
import { hasLocale, type Locale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import {
  Caveat_Brush,
  Instrument_Sans,
  Permanent_Marker,
} from "next/font/google";
import { notFound } from "next/navigation";
import MotionToggle from "@/components/motion-toggle";
import Nav from "@/components/nav";
import Sky from "@/components/space/sky";
import { routing } from "@/i18n/routing";
import { bootScript } from "@/lib/boot";
import { SITE_NAME, SITE_URL } from "@/lib/site";
// Order matters: reset first, then section styles
import "@/style/reset.css";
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
  preload: false,
});
const instrument = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument",
});

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });

  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...Object.fromEntries(routing.locales.map((l) => [l, `/${l}`])),
        "x-default": `/${routing.defaultLocale}`,
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
      url: `/${locale}`,
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale as Locale],
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => OG_LOCALE[l]),
    },
    twitter: { card: "summary_large_image" },
  };
}

const OG_LOCALE: Record<Locale, string> = { pl: "pl_PL", en: "en_US" };

const CLIENT_NAMESPACES = [
  "nav",
  "motion",
  "projects",
  "contact",
  "links",
  "belt",
  "error",
] as const;

export const viewport: Viewport = { themeColor: "#000000" };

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
  const t = await getTranslations("nav");
  const messages = await getMessages();
  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.map(ns => [ns, messages[ns]]),
  );

  return (
    // The boot script adds data-motion and data-sky before React hydrates
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${marker.variable} ${caveat.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <a className="skip-link" href="#main">
          {t("skip")}
        </a>
        <NextIntlClientProvider messages={clientMessages}>
          <Sky />
          <Nav />
          <MotionToggle />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <footer className="site-footer">
            © {new Date().getFullYear()} {SITE_NAME}
          </footer>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
