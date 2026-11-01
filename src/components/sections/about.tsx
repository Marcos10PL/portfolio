import { links, linksIds, experienceKeys, experienceStacks } from "@/data";
import Section from "../section/section";
import { useTranslations } from "next-intl";

const MOBILE_STACK_LIMIT = 6;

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
        <p className="mb-4 max-w-3xl mx-auto px-3 py-1 text-base lg:text-lg text-left md:text-justify">
          {tAbout("aboutMe")}
        </p>

        <div className="max-w-3xl mx-auto flex flex-col gap-3 px-3">
          {experienceKeys.map(key => {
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
                <p className="text-base text-left mb-3">
                  {tAbout(`experience.${key}.description`)}
                  <span className="hidden md:inline">
                    {" "}
                    {tAbout(`experience.${key}.details`)}
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5 md:gap-2">
                  {experienceStacks[key].map((tech, i) => (
                    <span
                      key={tech}
                      className={`${i >= MOBILE_STACK_LIMIT ? "hidden md:inline" : ""} bg-slate-400/10 text-slate-300 text-sm px-2 py-0.5 rounded-md`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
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
