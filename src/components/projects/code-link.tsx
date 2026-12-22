"use client";

import { useTranslations } from "next-intl";
import type { Project } from "@/data/projects";
import { ExternalArrow, GithubIcon } from "../icons";

export default function CodeLink({
  project,
  tabIndex,
}: {
  project: Project;
  tabIndex?: number;
}) {
  const t = useTranslations("projects");

  return (
    <a
      className="code-link"
      href={project.repo}
      target="_blank"
      rel="noopener"
      tabIndex={tabIndex}
      aria-label={t("codeOf", { name: t(`items.${project.id}.name`) })}
    >
      <GithubIcon />
      <span>{t("code")}</span>
      <ExternalArrow />
    </a>
  );
}
