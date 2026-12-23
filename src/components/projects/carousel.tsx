"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { contact } from "@/data/contact";
import type { Project } from "@/data/projects";
import ExternalLink from "../external-link";
import { CometArrow, GithubIcon } from "../icons";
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

  // Warm up lazy images after load, or they decode mid-scroll and stutter on phones
  useEffect(() => {
    const connection = (navigator as { connection?: { saveData?: boolean } })
      .connection;
    if (connection?.saveData) return;
    let idle: ReturnType<typeof setTimeout>;
    const warm = () => {
      // Safari has no requestIdleCallback
      idle = setTimeout(() => {
        for (const image of track.current?.querySelectorAll<HTMLImageElement>(
          "article:not([aria-hidden]) img",
        ) ?? []) {
          image.loading = "eager";
          image.decode().catch(() => {});
        }
      }, 400);
    };
    if (document.readyState === "complete") warm();
    else addEventListener("load", warm, { once: true });
    return () => {
      removeEventListener("load", warm);
      clearTimeout(idle);
    };
  }, [track]);

  return (
    <>
      <div
        ref={track}
        className="carousel"
        data-trail-gap
        tabIndex={0}
        role="group"
        aria-label={t("others")}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          move(by);
        }}
      >
        {COPIES.flatMap((copy) =>
          projects.map((project, i) => {
            const { id, stack } = project;
            const index = copy * projects.length + i;
            // Copies are decorative: screen readers and Tab only see the middle one
            const hidden = copy !== MIDDLE;
            const tabIndex = hidden ? -1 : undefined;
            return (
              <article
                key={`${copy}-${id}`}
                id={hidden ? undefined : id}
                className="carousel-card"
                aria-hidden={hidden || undefined}
                // Side cards are too faint to work in: focus centers one
                onFocus={() => isActive(index) || goTo(index)}
              >
                <Shot
                  project={project}
                  sizes="(max-width: 900px) 80vw, 720px"
                  tabIndex={tabIndex}
                  // The keyboard (detail 0) already focused it into the middle, so it opens
                  onClick={(e) =>
                    isActive(index) || e.detail === 0
                      ? open(project)
                      : goTo(index)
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
        <ExternalLink className="button" href={contact.github} arrow>
          <GithubIcon />
          <span>{t("more")}</span>
        </ExternalLink>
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
