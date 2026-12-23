"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { contact } from "@/data/contact";
import { CheckIcon, CopyIcon } from "../icons";

function copyByHand() {
  const field = document.createElement("textarea");
  field.value = contact.mail;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  document.body.append(field);
  field.select();
  field.setSelectionRange(0, field.value.length); // iOS ignores select()
  const done = document.execCommand("copy");
  field.remove();
  if (!done) throw new Error("copy failed");
}

export default function CopyMail() {
  const t = useTranslations("contact");
  const [state, setState] = useState<"copy" | "copied" | "copyFailed">("copy");

  useEffect(() => {
    if (state === "copy") return;
    const timer = setTimeout(() => setState("copy"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = (e: React.MouseEvent<HTMLButtonElement>) => {
    // A mouse click would leave focus here and keep the orbit paused
    if ((e.nativeEvent as PointerEvent).pointerType === "mouse") {
      e.currentTarget.blur();
    }
    return (navigator.clipboard?.writeText(contact.mail) ?? Promise.reject())
      .catch(copyByHand)
      .then(
        () => setState("copied"),
        () => setState("copyFailed"),
      );
  };

  const status = {
    copy: "",
    copied: "copiedStatus",
    copyFailed: "copyFailedStatus",
  } as const;

  return (
    <>
      <button
        className={`orbit-item orbit-item--copy ${state === "copied" ? "is-copied" : ""}`}
        style={{ "--accent": "#38d9ee" }}
        aria-label={t("copyLabel")}
        onClick={copy}
      >
        <i>{state === "copied" ? <CheckIcon /> : <CopyIcon />}</i>
        <b>{t(state)}</b>
      </button>
      <span role="status" className="sr-only">
        {status[state] && t(status[state])}
      </span>
    </>
  );
}
