"use client";

import Image, { getImageProps, type StaticImageData } from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import type { Project } from "@/data/projects";
import { useGallery } from "./gallery";
import { isStill } from "@/lib/motion";

const QUALITY = 90;

export function preloadShot(image: StaticImageData, sizes: string) {
  const { srcSet = "" } = getImageProps({
    src: image,
    alt: "",
    sizes,
    quality: QUALITY,
  }).props;
  const preload = new window.Image();
  preload.sizes = sizes;
  preload.srcset = srcSet;
}

type Props = {
  project: Project;
  sizes: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  tabIndex?: number;
};

export default function Shot({ project, sizes, onClick, tabIndex }: Props) {
  const t = useTranslations("projects");
  const { selected, open, caption } = useGallery();
  const image = useRef<HTMLImageElement>(null);

  const { id, shots } = project;
  const index = selected(id);
  const alt = caption(project);

  const shown = useRef(index);
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    if (isStill()) return;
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
      <Image
        ref={image}
        src={shots[index].image}
        alt={alt}
        sizes={sizes}
        quality={QUALITY}
      />
    </button>
  );
}
