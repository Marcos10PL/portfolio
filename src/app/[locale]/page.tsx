import { setRequestLocale } from "next-intl/server";
import type { Locale } from "next-intl";
import Contact from "@/components/sections/contact";
import Experience from "@/components/sections/experience";
import Hero from "@/components/sections/hero";
import Projects from "@/components/sections/projects";
import Skills from "@/components/sections/skills";
import { contact } from "@/data/contact";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Once a day, so the years in Experience keep counting
export const revalidate = 86400;

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_NAME,
    jobTitle: "Fullstack Developer",
    url: `${SITE_URL}/${locale}`,
    sameAs: [contact.github, contact.linkedin].filter(Boolean),
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Uniwersytet Śląski w Katowicach",
    },
    knowsAbout: [
      "TypeScript",
      "Vue.js",
      "Nuxt",
      "React",
      "Next.js",
      "Node.js",
      "NestJS",
      "PostgreSQL",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // "<" escaped, so no string in the data can close the script tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <Experience />
      <Projects />
      <Skills />
      <Contact />
    </>
  );
}
