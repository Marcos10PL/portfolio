import { useTranslations } from "next-intl";
import { contact } from "@/data/contact";
import ContactOrbit from "../contact/contact-orbit";
import TrailHeading from "../space/trail-heading";

export default function Contact() {
  const t = useTranslations("contact");

  return (
    <section className="section contact" id="contact" tabIndex={-1}>
      <div className="container-page contact-grid">
        <TrailHeading>{t("title")}</TrailHeading>
        <p className="contact-text">{t("text")}</p>
        <a
          className="contact-mail"
          href={`mailto:${contact.mail}`}
          data-trail="mail"
        >
          {contact.mail}
        </a>
        <ContactOrbit />
      </div>
    </section>
  );
}
