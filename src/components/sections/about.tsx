import { links, linksIds, experienceKeys } from "@/data";
import Section from "../section/section";
import { useTranslations } from "next-intl";

export default function About() {
  const tNav = useTranslations("nav");
  const tAbout = useTranslations("sections");

  return (
    <Section
      id={links.about.to}
      header={tNav(links.about.to)}
      icon={links.about.icon}
      to={linksIds[1]}
    >
      <div className="mx-5 relative">
        <p className="mb-4 max-w-3xl mx-auto px-3 py-1 text-base lg:text-lg">
          {tAbout("aboutMe")}
        </p>

        <div className="max-w-3xl mx-auto flex flex-col gap-3 px-3">
          {experienceKeys.map(key => {
            const points = tAbout.raw(`experience.${key}.points`) as string[];
            return (
              <div
                key={key}
                className="border border-indigo-400/50 rounded-lg px-4 py-3 bg-indigo-400/10"
              >
                <div className="flex flex-wrap justify-between items-center gap-x-3 mb-2">
                  <span className="font-semibold text-indigo-300 lg:text-xl">
                    {tAbout(`experience.${key}.company`)}
                  </span>
                  <span className="text-sm lg:text-base text-indigo-400">
                    {tAbout(`experience.${key}.period`)}
                  </span>
                </div>
                <ul className="flex flex-col gap-0.5">
                  {points.map((point, i) => (
                    <li
                      key={i}
                      className="text-base lg:text-base flex gap-1.5 text-left items-center"
                    >
                      <span className="text-indigo-400 shrink-0 mt-0.5">▸</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* border */}
        <div className="absolute top-0 left-[-0.5rem] border-t border-indigo-400 w-20"></div>
        <div className="absolute top-[-1rem] left-0 border-l border-indigo-400 h-20"></div>
      </div>
    </Section>
  );
}
