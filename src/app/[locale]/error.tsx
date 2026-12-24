"use client";

import { useTranslations } from "next-intl";

export default function PageError({ reset }: { reset: () => void }) {
  const t = useTranslations("error");

  return (
    <section className="section section--full status-page">
      <div className="container-page">
        <h1 className="trail-heading" data-text={t("title")}>
          {t("title")}
        </h1>
        <p>{t("text")}</p>
        <button className="button" onClick={reset}>
          {t("retry")}
        </button>
      </div>
    </section>
  );
}
