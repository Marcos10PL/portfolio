import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "pl"],
  defaultLocale: "pl",
  // hreflang comes from generateMetadata (fixed production URLs), not a Link header
  alternateLinks: false,
});
