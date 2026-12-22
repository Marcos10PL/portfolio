"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Project } from "@/data/projects";

type Gallery = {
  /** Które zdjęcie projektu jest teraz wybrane. */
  selected: (id: string) => number;
  select: (project: Project, index: number) => void;
  /** Otwiera powiększenie wybranego zdjęcia. */
  open: (project: Project) => void;
};

const GalleryContext = createContext<Gallery | null>(null);

export const useGallery = () => useContext(GalleryContext)!;

/**
 * Trzyma wybrane zdjęcie każdego projektu, wspólne dla strony i powiększenia:
 * przewinięcie zdjęcia w powiększeniu zmienia je też na stronie.
 */
export function GalleryProvider({
  projects,
  children,
}: {
  projects: Project[];
  children: ReactNode;
}) {
  const [indexes, setIndexes] = useState<Record<string, number>>({});
  const [openId, setOpenId] = useState<string | null>(null);

  const selected = (id: string) => indexes[id] ?? 0;
  const select = ({ id, shots }: Project, index: number) =>
    setIndexes(old => ({
      ...old,
      [id]: (index + shots.length) % shots.length,
    }));
  const project = projects.find(p => p.id === openId);

  return (
    <GalleryContext.Provider
      value={{ selected, select, open: p => setOpenId(p.id) }}
    >
      {children}
      {project && (
        <Lightbox project={project} onClose={() => setOpenId(null)} />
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
  const { selected, select } = useGallery();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const { id, shots } = project;
  const index = selected(id);
  const step = (by: number) => select(project, index + by);
  const caption = `${t(`items.${id}.name`)}: ${t(`items.${id}.shots.${shots[index].key}`)}`;

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={caption}
      onClose={onClose}
      onClick={e => e.target === e.currentTarget && onClose()}
      onKeyDown={e => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <Image src={shots[index].image} alt={caption} sizes="94vw" />
      <div className="lightbox-bar">
        <p>
          {caption}
          {shots.length > 1 && ` (${index + 1}/${shots.length})`}
        </p>
        {shots.length > 1 && (
          <>
            <button
              className="button"
              onClick={() => step(-1)}
              aria-label={t("previousShot")}
            >
              ←
            </button>
            <button
              className="button"
              onClick={() => step(1)}
              aria-label={t("nextShot")}
            >
              →
            </button>
          </>
        )}
        <button className="button" onClick={onClose}>
          {t("close")}
        </button>
      </div>
    </dialog>
  );
}
