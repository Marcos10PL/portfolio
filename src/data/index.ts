import {
  faCode,
  faEnvelope,
  faProjectDiagram,
  faPhone,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import yourMoviesImage from "../images/your-movies.png";
import myMoneyImage from "../images/my-money.png";
import planNodeImage from "../images/plan-node.png";
import nextJobImage from "../images/next-job.png";
import moneyMateV2Image from "../images/money-mate-v2.png";
import hereIAmImage from "../images/here-i-am.png";
import rouletteImage from "../images/roulette.png";

import { RepositoriesData } from "../types";
import { faFacebook, faGithub } from "@fortawesome/free-brands-svg-icons";

export const frontEndSkills = [
  "TypeScript",
  "Nuxt",
  "Vue.js",
  "Pinia",
  "Astro",
  "Next.js",
  "React.js",
  "Redux Toolkit",
  "RTK Query",
  "Tailwind CSS",
  "SCSS",
  "Nuxt UI",
  "shadcn/ui",
  "Bootstrap",
  "HTML/CSS",
  "Vite",
] as const;

export const backEndSkills = [
  "Node.js",
  "Nest.js",
  "Express.js",
  "PHP",
  "Laravel",
  "REST API",
  "JWT",
  "WebSockets",
  "Swagger",
  "Zod",
  "BullMQ",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Oracle",
  "Redis",
  "Supabase",
  "Drizzle ORM",
  "Prisma",
  "Sequelize",
] as const;

export const otherSkills = [
  "Git",
  "Linux",
  "Docker",
  "Vercel",
  "Sentry",
  "Jest",
  "Vitest",
  "Playwright",
  "Postman",
  "Figma",
  "Jira",
  "ClickUp",
  "Stripe",
  "i18n",
  "GSAP",
  "Resend",
  "Claude Code",
  "MCP",
  "React Native",
  "Java",
  "C++",
] as const;

export const experienceKeys = ["crococode", "biznesport"] as const;

export const experienceStacks: Record<
  (typeof experienceKeys)[number],
  readonly string[]
> = {
  crococode: [
    "Nuxt",
    "Vue.js",
    "TypeScript",
    "Nest.js",
    "Node.js",
    "PostgreSQL",
    "Supabase",
    "Drizzle ORM",
    "Redis",
    "BullMQ",
    "Tailwind CSS",
    "Docker",
  ],
  biznesport: [
    "Next.js",
    "React",
    "TypeScript",
    "Redux Toolkit",
    "Node.js",
    "Express",
    "MySQL",
    "Sequelize",
    "Stripe",
  ],
};

export const links = {
  about: { to: "about", icon: faUser },
  skills: { to: "skills", icon: faCode },
  projects: {
    to: "projects",
    icon: faProjectDiagram,
  },
  contact: {
    to: "contact",
    icon: faEnvelope,
  },
} as const;

export const linksArray = Object.values(links);
export const linksIds = linksArray.map(link => link.to);

export const repositories: RepositoriesData = {
  PlanNode: {
    name: "plan-node",
    image: planNodeImage,
  },
  MyMoney: {
    name: "my-money",
    image: myMoneyImage,
  },
  roulette: {
    name: "roulette",
    image: rouletteImage,
  },
  "your-movies": {
    name: "your-movies",
    image: yourMoviesImage,
  },
  NextJOB: {
    name: "next-job",
    image: nextJobImage,
  },
  "MoneyMate-v2": {
    name: "money-mate-v2",
    image: moneyMateV2Image,
  },
  "here-i-am": {
    name: "here-i-am",
    image: hereIAmImage,
  },
};

export const ContactLinks = [
  {
    name: "marek.krama@gmail.com",
    url: "mailto:marek.krama@gmail.com",
    icon: faEnvelope,
  },
  {
    name: "504-955-917",
    url: "tel:+48504955917",
    icon: faPhone,
  },
  { name: "GitHub", url: "https://github.com/Marcos10PL", icon: faGithub },
  {
    name: "Facebook",
    url: "https://www.facebook.com/profile.php?id=100013527426866",
    icon: faFacebook,
  },
];
