"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import type { Project } from "@/data/projects";
import { useGallery } from "./gallery";

type Props = {
  project: Project;
  sizes: string;
  onClick?: () => void;
  tabIndex?: number;
};

/** Wybrane zdjęcie projektu; kliknięcie je powiększa. */
export default function Shot({ project, sizes, onClick, tabIndex }: Props) {
  const t = useTranslations("projects");
  const { selected, open } = useGallery();
  const image = useRef<HTMLImageElement>(null);

  const { id, shots } = project;
  const index = selected(id);
  const alt = `${t(`items.${id}.name`)}: ${t(`items.${id}.shots.${shots[index].key}`)}`;

  // Delikatne pojawienie się po zmianie zdjęcia, ale nie przy pierwszym renderze
  const shown = useRef(index);
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    image.current?.animate(
      [
        { opacity: 0.15, transform: "scale(1.015)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 320, easing: "ease-out" },
    );
  }, [index]);

  return (
    <button
      className="shot"
      tabIndex={tabIndex}
      aria-label={t("enlarge", { name: alt })}
      onClick={onClick ?? (() => open(project))}
    >
      <Image ref={image} src={shots[index].image} alt={alt} sizes={sizes} />
    </button>
  );
}
