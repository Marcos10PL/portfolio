import { useTranslations } from "next-intl";
import { jobs } from "@/data/experience";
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
            <dd>{t("commercial.value")}</dd>
          </div>
          <div>
            <dt>{t("total.label")}</dt>
            <dd>{t("total.value")}</dd>
          </div>
        </dl>
        <div className="experience-jobs">
          {jobs.map(({ key, company, stack }) => (
            <article className="job" key={key}>
              <span className="job-period">{t(`jobs.${key}.period`)}</span>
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
