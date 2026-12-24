import { useTranslations } from "next-intl";
import { codingYears, commercialYears, jobs, schools } from "@/data/experience";
import { GlobeIcon, StarBullet } from "../icons";
import TrailHeading from "../space/trail-heading";

export default function Experience() {
  const t = useTranslations("experience");

  return (
    <section className="section section--full" id="experience">
      <div className="container-page experience" data-trail-gap>
        <TrailHeading align="right">{t("title")}</TrailHeading>
        <p className="experience-bio">{t("bio")}</p>
        <dl className="experience-years">
          <div>
            <dt>{t("commercial.label")}</dt>
            <dd>{t("years", { years: commercialYears() })}</dd>
          </div>
          <div>
            <dt>{t("total.label")}</dt>
            <dd>{t("years", { years: codingYears() })}</dd>
          </div>
        </dl>
        <div className="experience-schools">
          <h3 className="experience-label line-label">{t("schoolsTitle")}</h3>
          <ul>
            {schools.map(({ key, period }) => (
              <li key={key}>
                <StarBullet />
                <strong>{t(`schools.${key}.degree`)}</strong>
                <small>{period}</small>
                <span>{t(`schools.${key}.school`)}</span>
              </li>
            ))}
          </ul>
          <dl className="experience-extras">
            <div>
              <dt>{t("extras.languages")}</dt>
              <dd>{t("extras.languagesValue")}</dd>
            </div>
          </dl>
        </div>
        <div className="experience-jobs">
          {jobs.map(({ key, company, stack }) => (
            <article className="job" key={key}>
              <p className="job-meta">
                <span className="job-period">{t(`jobs.${key}.period`)}</span>
                <span className="job-place">
                  <GlobeIcon />
                  {t(`jobs.${key}.place`)}
                </span>
              </p>
              <h3>{company}</h3>
              <p>{t(`jobs.${key}.description`)}</p>
              <small>{stack}</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
