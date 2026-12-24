"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Project } from "@/data/projects";
import { CloseIcon, CometArrow, StarBullet } from "@/components/icons";

type Gallery = {
  selected: (id: string) => number;
  select: (project: Project, index: number) => void;
  open: (project: Project) => void;
  caption: (project: Project) => string;
};

const GalleryContext = createContext<Gallery | null>(null);

export const useGallery = () => useContext(GalleryContext)!;

export function GalleryProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("projects");
  const [indexes, setIndexes] = useState<Record<string, number>>({});
  const [project, setProject] = useState<Project | null>(null);

  const gallery = useMemo<Gallery>(() => {
    const selected = (id: string) => indexes[id] ?? 0;
    return {
      selected,
      select: ({ id, shots }, index) =>
        setIndexes((old) => ({
          ...old,
          [id]: (index + shots.length) % shots.length,
        })),
      open: setProject,
      caption: ({ id, shots }) =>
        `${t(`items.${id}.name`)}: ${t(`items.${id}.shots.${shots[selected(id)].key}`)}`,
    };
  }, [indexes, t]);

  return (
    <GalleryContext.Provider value={gallery}>
      {children}
      {project && (
        <Lightbox project={project} onClose={() => setProject(null)} />
      )}
    </GalleryContext.Provider>
  );
}

function Lightbox({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const t = useTranslations("projects");
  const { selected, select, caption: captionOf } = useGallery();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // No close() on cleanup: its async close event shut the dialog StrictMode had re-opened
    const element = dialog.current!;
    if (!element.open) {
      opener.current = document.activeElement as HTMLElement | null;
      element.showModal();
    }
  }, []);

  const close = () => dialog.current?.close();
  const closed = () => {
    opener.current?.focus({ preventScroll: true });
    onClose();
  };

  const { id, shots } = project;
  const index = selected(id);
  const step = (by: number) => select(project, index + by);
  const caption = captionOf(project);
  const many = shots.length > 1;
  const swipe = useRef<number | null>(null);

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={t("gallery", { name: t(`items.${id}.name`) })}
      onClose={closed}
      onClick={(e) =>
        (e.target as Element).matches(".lightbox, .lightbox-stage") && close()
      }
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onPointerDown={(e) => {
        swipe.current = e.pointerType === "mouse" ? null : e.clientX;
      }}
      onPointerUp={(e) => {
        const dx = swipe.current === null ? 0 : e.clientX - swipe.current;
        swipe.current = null;
        if (many && Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="lightbox-top">
        {many && (
          <span className="lightbox-count">
            {index + 1} / {shots.length}
          </span>
        )}
        <button
          type="button"
          className="button lightbox-button lightbox-close"
          onClick={close}
          aria-label={t("close")}
          title={t("close")}
        >
          <CloseIcon />
        </button>
      </div>
      <div className="lightbox-stage">
        <Image
          src={shots[index].image}
          alt={caption}
          sizes="(max-width: 68.75em) 100vw, 96rem"
          quality={90}
          style={{
            "--ratio": shots[index].image.width / shots[index].image.height,
          }}
        />
      </div>
      <div className="lightbox-foot">
        <p className="lightbox-caption" aria-live="polite">
          <StarBullet />
          {caption}
          <StarBullet />
        </p>
        {many && (
          <div className="lightbox-arrows">
            <button
              type="button"
              className="carousel-arrow carousel-arrow--prev lightbox-arrow lightbox-arrow--prev"
              onClick={() => step(-1)}
              aria-label={t("previousShot")}
            >
              <CometArrow long />
            </button>
            <button
              type="button"
              className="carousel-arrow lightbox-arrow lightbox-arrow--next"
              onClick={() => step(1)}
              aria-label={t("nextShot")}
            >
              <CometArrow long />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
