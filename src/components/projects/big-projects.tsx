"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import type { PointerEvent } from "react";
import type { Project } from "@/data/projects";
import CodeLink from "./code-link";
import { useGallery } from "./gallery";
import Shot from "./shot";
import { isStill } from "@/lib/motion";

let frame = 0;
let pointer = { x: 0, y: 0 };
function tilt({
  pointerType,
  currentTarget,
  clientX,
  clientY,
}: PointerEvent<HTMLElement>) {
  if (pointerType !== "mouse") return;
  pointer = { x: clientX, y: clientY };
  frame ||= requestAnimationFrame(() => {
    frame = 0;
    if (isStill()) return;
    const x = ((pointer.x / innerWidth) * 2 - 1).toFixed(2);
    const y = ((pointer.y / innerHeight) * 2 - 1).toFixed(2);
    for (const pane of currentTarget.querySelectorAll<HTMLElement>(
      ".big-project-window",
    )) {
      pane.style.transform = `rotateY(${+x * 4}deg) rotateX(${-y * 3}deg)`;
    }
  });
}

function untilt({ currentTarget }: PointerEvent<HTMLElement>) {
  cancelAnimationFrame(frame);
  frame = 0;
  for (const pane of currentTarget.querySelectorAll<HTMLElement>(
    ".big-project-window",
  )) {
    pane.style.removeProperty("transform");
  }
}

export default function BigProjects({ projects }: { projects: Project[] }) {
  return (
    <div
      className="big-projects"
      onPointerMove={tilt}
      onPointerLeave={untilt}
      data-trail-gap
    >
      {projects.map((project) => (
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
              <Image
                src={image}
                alt=""
                sizes="(max-width: 900px) 18vw, 160px"
                quality={90}
              />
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
