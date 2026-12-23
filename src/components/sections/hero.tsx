import { useTranslations } from "next-intl";
import { favouriteSkills } from "@/data/skills";
import { CometArrow, StarBullet, TechIcon } from "../icons";

const points = ["experience", "projects"] as const;

export default function Hero() {
  const t = useTranslations("home");

  return (
    <section className="hero" id="start">
      <div className="container-page">
        {/* Screen readers get the name whole, not "M arek" around the logo */}
        <h1 className="hero-name" data-trail="name">
          <span className="sr-only">Marek Kramarczyk</span>
          <span aria-hidden>
            <i className="logo-m" />
            arek
          </span>{" "}
          <span aria-hidden>Kramarczyk</span>
        </h1>

        <div className="hero-low">
          <div className="hero-pitch" data-trail="pitch">
            <div>
              <p className="hero-role" style={{ "--i": 0 }}>
                {t("role")}
              </p>
              <ul className="hero-points">
                {points.map((id, i) => (
                  <li key={id} style={{ "--i": i + 1 }}>
                    <a href={`#${id}`}>
                      <StarBullet />
                      <TailText text={t(id)} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <a
              className="hero-cta"
              href="#contact"
              style={{ "--i": points.length + 1 }}
            >
              {t("contact")}
              <CometArrow long />
            </a>
          </div>

          <div className="hero-stack" data-trail-gap>
            <p
              className="hero-stack-title line-label"
              style={{ "--i": points.length + 2 }}
            >
              {t("stack")}
            </p>
            <ul className="hero-stack-list">
              {favouriteSkills.map(({ name, icon, color }, i) => (
                <li key={name} style={{ "--color": color, "--i": i }}>
                  <TechIcon id={icon} />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function TailText({ text }: { text: string }) {
  const cut = text.lastIndexOf(" ") + 1;
  return (
    <span>
      {text.slice(0, cut)}
      <span className="hero-point-tail">
        {text.slice(cut)}
        <CometArrow />
      </span>
    </span>
  );
}
