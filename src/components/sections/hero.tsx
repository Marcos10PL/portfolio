import { useTranslations } from "next-intl";
import { favouriteSkills } from "@/data/skills";
import { CometArrow, StarBullet, TechIcon } from "../icons";

const points = ["experience", "projects"] as const;

export default function Hero() {
  const t = useTranslations("home");

  return (
    <section className="hero" id="start" data-sky-click>
      <div className="container-page">
        {/* Zamiast litery M jest logo. Gwiazdy zbierają się dokładnie w tym miejscu. */}
        <h1 className="hero-name" data-trail="name">
          <span>
            <i className="logo-m" />
            <span className="sr-only">M</span>arek
          </span>{" "}
          <span>Kramarczyk</span>
        </h1>

        <div className="hero-low">
          <div className="hero-pitch" data-trail="pitch">
            <div>
              <p className="hero-role">{t("role")}</p>
              <ul className="hero-points">
                {points.map(id => (
                  <li key={id}>
                    <a href={`#${id}`}>
                      <StarBullet />
                      <span>{t(id)}</span>
                      <CometArrow />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <a className="button button--primary" href="#contact">
              {t("contact")}
            </a>
          </div>

          <div className="hero-stack" data-trail-gap>
            <p className="hero-stack-title">{t("stack")}</p>
            <a
              className="hero-stack-link"
              href="#skills"
              title={t("allSkills")}
            >
              <ul>
                {favouriteSkills.map(({ name, icon, color }) => (
                  <li key={name} style={{ "--color": color }}>
                    <TechIcon id={icon} />
                    {name}
                  </li>
                ))}
              </ul>
              <span className="sr-only">{t("allSkills")}</span>
              <CometArrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
