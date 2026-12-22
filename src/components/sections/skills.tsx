import { useTranslations } from "next-intl";
import { skillGroups } from "@/data/skills";
import SkillOrbit from "../skills/skill-orbit";
import TrailHeading from "../space/trail-heading";

export default function Skills() {
  const t = useTranslations("skills");

  return (
    <section className="section section--full skills" id="skills">
      <div className="container-page">
        <TrailHeading align="right">{t("title")}</TrailHeading>
        <div className="skills-groups" data-trail-gap>
          {skillGroups.map(({ key, color, skills }, i) => (
            <section
              key={key}
              className="skill-group"
              style={{ "--accent": color }}
            >
              <h3>{t(`groups.${key}`)}</h3>
              <SkillOrbit
                label={t(`groups.${key}`)}
                color={color}
                skills={skills}
                direction={i % 2 ? 1 : -1}
              />
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
