"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { contact } from "@/data/contact";
import ExternalLink from "../external-link";
import { GithubIcon, LinkedinIcon, MailIcon } from "../icons";
import CopyMail from "./copy-mail";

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
        style={{ "--accent": "var(--violet-light)" }}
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
        <ExternalLink
          className="orbit-item"
          href={contact.github}
          style={{ "--accent": "#f29ad9" }}
        >
          <i>
            <GithubIcon />
          </i>
          <b>GitHub</b>
        </ExternalLink>
      </Arm>
      {contact.linkedin && (
        <Arm ring="far" start={27}>
          <ExternalLink
            className="orbit-item"
            href={contact.linkedin}
            style={{ "--accent": "#6ea8ff" }}
          >
            <i>
              <LinkedinIcon />
            </i>
            <b>LinkedIn</b>
          </ExternalLink>
        </Arm>
      )}
    </div>
  );
}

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
