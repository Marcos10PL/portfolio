"use client";

import { useTranslations } from "next-intl";
import { contact } from "@/data/contact";
import type { Project } from "@/data/projects";
import { CometArrow, ExternalArrow, GithubIcon } from "../icons";
import CodeLink from "./code-link";
import { useGallery } from "./gallery";
import Shot from "./shot";
import { useLoopScroll } from "./use-loop-scroll";

const COPIES = [0, 1, 2];
const MIDDLE = 1;

export default function Carousel({ projects }: { projects: Project[] }) {
  const t = useTranslations("projects");
  const { open } = useGallery();
  const { track, move, goTo, isActive } = useLoopScroll(projects.length);

  return (
    <>
      <div
        ref={track}
        className="carousel"
        data-trail-gap
        data-sky-carousel
        tabIndex={0}
        role="region"
        aria-label={t("others")}
        onKeyDown={e => {
          const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          move(by);
        }}
      >
        {COPIES.flatMap(copy =>
          projects.map((project, i) => {
            const { id, stack } = project;
            const index = copy * projects.length + i;
            // Kopie są tylko dla oka: czytniki i klawisz Tab widzą środkową
            const hidden = copy !== MIDDLE;
            const tabIndex = hidden ? -1 : undefined;
            return (
              <article
                key={`${copy}-${id}`}
                id={hidden ? undefined : id}
                className="carousel-card"
                aria-hidden={hidden || undefined}
              >
                <Shot
                  project={project}
                  sizes="(max-width: 900px) 80vw, 720px"
                  tabIndex={tabIndex}
                  onClick={() =>
                    isActive(index) ? open(project) : goTo(index)
                  }
                />
                <h3>{t(`items.${id}.name`)}</h3>
                <CodeLink project={project} tabIndex={tabIndex} />
                <p>{t(`items.${id}.description`)}</p>
                <small>{stack}</small>
              </article>
            );
          }),
        )}
      </div>

      <div className="carousel-controls">
        <button
          className="carousel-arrow carousel-arrow--prev"
          onClick={() => move(-1)}
          aria-label={t("previous")}
        >
          <CometArrow long />
        </button>
        <a
          className="button"
          href={contact.github}
          target="_blank"
          rel="noopener"
        >
          <GithubIcon />
          <span>{t("more")}</span>
          <ExternalArrow />
        </a>
        <button
          className="carousel-arrow"
          onClick={() => move(1)}
          aria-label={t("next")}
        >
          <CometArrow long />
        </button>
      </div>
    </>
  );
}
