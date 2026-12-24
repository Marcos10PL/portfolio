import { useLocale, useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("notFound");
  const locale = useLocale();

  return (
    <section className="section section--full status-page">
      <div className="container-page">
        <h1 className="trail-heading" data-text={t("title")}>
          {t("title")}
        </h1>
        <p>{t("text")}</p>
        {/* A full load: the sky and nav set up once, for the page they found */}
        <a className="button" href={`/${locale}`}>
          {t("home")}
        </a>
      </div>
    </section>
  );
}
