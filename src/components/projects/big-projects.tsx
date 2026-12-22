"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import type { PointerEvent } from "react";
import type { Project } from "@/data/projects";
import CodeLink from "./code-link";
import { useGallery } from "./gallery";
import Shot from "./shot";

/** Zrzuty lekko odchylają się za kursorem; same obroty są w projects.css. */
function tilt({
  pointerType,
  currentTarget,
  clientX,
  clientY,
}: PointerEvent<HTMLElement>) {
  if (pointerType !== "mouse") return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { style } = currentTarget;
  style.setProperty("--tilt-x", ((clientX / innerWidth) * 2 - 1).toFixed(2));
  style.setProperty("--tilt-y", ((clientY / innerHeight) * 2 - 1).toFixed(2));
}

export default function BigProjects({ projects }: { projects: Project[] }) {
  return (
    <div onPointerMove={tilt} data-trail-gap>
      {projects.map(project => (
        <BigProject key={project.id} project={project} />
      ))}
    </div>
  );
}

function BigProject({ project }: { project: Project }) {
  const t = useTranslations("projects");
  const { selected, select } = useGallery();
  const { id, stack, shots } = project;

  return (
    <article className="big-project" id={id} data-trail="project">
      <div className="big-project-window">
        <Shot project={project} sizes="(max-width: 900px) 90vw, 800px" />
        <div className="thumbs">
          {shots.map(({ key, image }, index) => (
            <button
              key={key}
              aria-current={index === selected(id)}
              aria-label={t(`items.${id}.shots.${key}`)}
              onClick={() => select(project, index)}
            >
              <Image src={image} alt="" sizes="160px" />
            </button>
          ))}
        </div>
      </div>
      <div className="big-project-text">
        <h3>{t(`items.${id}.name`)}</h3>
        <p>{t(`items.${id}.description`)}</p>
        <small>{stack}</small>
        <CodeLink project={project} />
      </div>
    </article>
  );
}
