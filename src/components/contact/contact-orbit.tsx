"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { contact } from "@/data/contact";
import { GithubIcon, LinkedinIcon, MailIcon } from "../icons";
import CopyMail from "./copy-mail";

/** Mail w środku, reszta krąży dookoła. Ruch i wymiary są w contact.css. */
export default function ContactOrbit() {
  const t = useTranslations("contact");
  const orbit = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const visibility = new IntersectionObserver(
      ([{ target, isIntersecting }]) =>
        target.classList.toggle("is-visible", isIntersecting),
    );
    visibility.observe(orbit.current!);
    return () => visibility.disconnect();
  }, []);

  return (
    <div className="contact-orbit" ref={orbit}>
      <span className="orbit-ring orbit-ring--far" data-trail="orbit" />
      <span className="orbit-ring orbit-ring--near" />

      <a
        className="orbit-item orbit-item--sun"
        href={`mailto:${contact.mail}`}
        style={{ "--accent": "#a78bff" }}
      >
        <i>
          <MailIcon />
        </i>
        <b>{t("write")}</b>
      </a>

      <Arm ring="near" start={-38}>
        <CopyMail />
      </Arm>
      <Arm ring="far" start={207}>
        <a
          className="orbit-item"
          href={contact.github}
          target="_blank"
          rel="noopener"
          style={{ "--accent": "#f29ad9" }}
        >
          <i>
            <GithubIcon />
          </i>
          <b>GitHub</b>
        </a>
      </Arm>
      <Arm ring="far" start={27}>
        <a
          className="orbit-item"
          href={contact.linkedin || undefined}
          target="_blank"
          rel="noopener"
          style={{ "--accent": "#6ea8ff" }}
        >
          <i>
            <LinkedinIcon />
          </i>
          <b>LinkedIn</b>
        </a>
      </Arm>
    </div>
  );
}

/** Ramię orbity; `start` to kąt początkowy w stopniach (0 = prawa strona). */
function Arm({
  ring,
  start,
  children,
}: {
  ring: "near" | "far";
  start: number;
  children: ReactNode;
}) {
  const style: CSSProperties = { "--start": `${start}deg` };
  return (
    <div className={`orbit-arm orbit-arm--${ring}`} style={style}>
      {children}
    </div>
  );
}
