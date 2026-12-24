export const jobs = [
  {
    key: "crococode",
    company: "CrocoCode",
    stack:
      "Nuxt, Vue.js, TypeScript, Pinia, Nuxt UI, i18n, Tailwind CSS, Astro, Nest.js, Node.js, PHP, Zod, PostgreSQL, Supabase, Drizzle ORM, Redis, BullMQ, Jest, Vitest, Docker, Vercel, Sentry, ClickUp",
  },
  {
    key: "biznesport",
    company: "BiznesPort",
    stack:
      "Next.js, React, TypeScript, Redux Toolkit, RTK Query, i18n, shadcn/ui, Tailwind CSS, Node.js, Express, Zod, MySQL, Sequelize, Stripe, Jira",
  },
] as const;

export const schools = [
  { key: "university", period: "10.2023 – 02.2027" },
  { key: "technikum", period: "09.2019 – 04.2023" },
] as const;

const startedWork = new Date("2025-05-01"); // BiznesPort
const startedCoding = new Date("2020-09-01");

function yearsSince(from: Date, step: number) {
  const months =
    (Date.now() - from.getTime()) / (1000 * 60 * 60 * 24 * 30.4375);
  return Math.floor(months / 12 / step) * step;
}

export const commercialYears = () => yearsSince(startedWork, 0.5);
export const codingYears = () => yearsSince(startedCoding, 1);
