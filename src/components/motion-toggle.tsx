"use client";

import { useTranslations } from "next-intl";
import { setStill } from "@/lib/motion";
import { useStill } from "@/lib/use-still";
import { PauseIcon, PlayIcon } from "./icons";

export default function MotionToggle() {
  const t = useTranslations("motion");
  const still = useStill();

  return (
    <button
      type="button"
      className="button motion-toggle"
      aria-pressed={still}
      aria-label={t("pause")}
      title={still ? t("resume") : t("pause")}
      onClick={() => setStill(!still)}
    >
      {still ? <PlayIcon /> : <PauseIcon />}
    </button>
  );
}
