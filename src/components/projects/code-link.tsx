"use client";

import { useTranslations } from "next-intl";
import type { Project } from "@/data/projects";
import ExternalLink from "../external-link";
import { GithubIcon, GlobeIcon } from "../icons";

export default function CodeLink({
  project,
  tabIndex,
}: {
  project: Project;
  tabIndex?: number;
}) {
  const t = useTranslations("projects");

  const name = t(`items.${project.id}.name`);
  const links = [
    { href: project.live, Icon: GlobeIcon, key: "live" },
    { href: project.repo, Icon: GithubIcon, key: "code" },
  ] as const;

  return (
    <div className="project-links">
      {links.map(
        ({ href, Icon, key }) =>
          href && (
            <ExternalLink
              key={key}
              className="code-link"
              href={href}
              tabIndex={tabIndex}
              aria-label={t(`${key}Of`, { name })}
              arrow
            >
              <Icon />
              <span>{t(key)}</span>
            </ExternalLink>
          ),
      )}
    </div>
  );
}
