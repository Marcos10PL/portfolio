import { useTranslations } from "next-intl";
import { bigProjects, otherProjects } from "@/data/projects";
import BigProjects from "../projects/big-projects";
import Carousel from "../projects/carousel";
import { GalleryProvider } from "../projects/gallery";
import TrailHeading from "../space/trail-heading";

export default function Projects() {
  const t = useTranslations("projects");

  return (
    <section className="section projects" id="projects">
      <div className="container-page">
        <TrailHeading from="right">{t("title")}</TrailHeading>
        <p className="projects-note">{t("note")}</p>
        <GalleryProvider projects={[...bigProjects, ...otherProjects]}>
          <BigProjects projects={bigProjects} />
          <TrailHeading align="center" from="right">
            {t("others")}
          </TrailHeading>
          <Carousel projects={otherProjects} />
        </GalleryProvider>
      </div>
    </section>
  );
}
