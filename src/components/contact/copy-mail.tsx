"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { contact } from "@/data/contact";
import { CheckIcon, CopyIcon } from "../icons";

export default function CopyMail() {
  const t = useTranslations("contact");
  const [state, setState] = useState<"copy" | "copied" | "copyFailed">("copy");

  // Po dwóch sekundach wraca do „Skopiuj"
  useEffect(() => {
    if (state === "copy") return;
    const timer = setTimeout(() => setState("copy"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () =>
    navigator.clipboard.writeText(contact.mail).then(
      () => setState("copied"),
      () => setState("copyFailed"),
    );

  return (
    <button
      className={`orbit-item ${state === "copied" ? "is-copied" : ""}`}
      style={{ "--accent": "#38d9ee" }}
      onClick={copy}
    >
      <i>{state === "copied" ? <CheckIcon /> : <CopyIcon />}</i>
      <b aria-live="polite">{t(state)}</b>
    </button>
  );
}
