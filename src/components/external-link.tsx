import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { ExternalArrow } from "./icons";

export default function ExternalLink({
  arrow = false,
  children,
  "aria-label": label,
  ...props
}: ComponentProps<"a"> & { arrow?: boolean }) {
  const t = useTranslations("links");

  return (
    <a
      target="_blank"
      rel="noopener"
      aria-label={label && `${label} ${t("newTab")}`}
      {...props}
    >
      {children}
      {!label && <span className="sr-only"> {t("newTab")}</span>}
      {arrow && <ExternalArrow />}
    </a>
  );
}
