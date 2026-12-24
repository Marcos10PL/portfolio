import type { StaticImageData } from "next/image";
import { contact } from "./contact";

import planNodeBoard from "@/images/projects/plan-node-board.jpg";
import planNodeTask from "@/images/projects/plan-node-task.jpg";
import planNodeActivity from "@/images/projects/plan-node-activity.jpg";
import planNodeProjects from "@/images/projects/plan-node-projects.jpg";
import planNodeTeam from "@/images/projects/plan-node-team.jpg";
import myMoneyDashboard from "@/images/projects/my-money-dashboard.jpg";
import myMoneyAnalysis from "@/images/projects/my-money-analysis.jpg";
import myMoneyTransactions from "@/images/projects/my-money-transactions.jpg";
import myMoneyPortfolio from "@/images/projects/my-money-portfolio.jpg";
import myMoneyAssets from "@/images/projects/my-money-assets.jpg";
import roulette from "@/images/projects/roulette.jpg";
import rouletteStart from "@/images/projects/roulette-start.jpg";
import rouletteTable from "@/images/projects/roulette-table.jpg";
import rouletteModes from "@/images/projects/roulette-modes.jpg";
import nextJob from "@/images/projects/next-job.jpg";
import nextJobDetails from "@/images/projects/next-job-details.jpg";
import nextJobPost from "@/images/projects/next-job-post.jpg";
import nextJobCompany from "@/images/projects/next-job-company.jpg";
import hereIAm from "@/images/projects/here-i-am.jpg";

type Shot = { key: string; image: StaticImageData };
export type Project = {
  id: string;
  repo: string;
  live?: string;
  stack: string;
  shots: Shot[];
};

// Texts live in messages/*.json under projects.items.<id>; shot captions under the same `key`
const repo = (name: string) => `${contact.github}/${name}`;

export const bigProjects: Project[] = [
  {
    id: "my-money",
    repo: repo("MyMoney"),
    live: "https://my-moneyapp.vercel.app/login",
    stack:
      "Nuxt, TypeScript, Nuxt UI, Pinia, Drizzle ORM, PostgreSQL, ApexCharts, MCP, Vitest, Playwright",
    shots: [
      { key: "dashboard", image: myMoneyDashboard },
      { key: "analysis", image: myMoneyAnalysis },
      { key: "transactions", image: myMoneyTransactions },
      { key: "portfolio", image: myMoneyPortfolio },
      { key: "assets", image: myMoneyAssets },
    ],
  },
  {
    id: "plan-node",
    repo: repo("PlanNode"),
    live: "https://www.plan-node.xyz/",
    stack:
      "Next.js, TypeScript, Supabase, Tailwind CSS, shadcn/ui, Zod, dnd-kit, Tiptap, Resend",
    shots: [
      { key: "board", image: planNodeBoard },
      { key: "task", image: planNodeTask },
      { key: "activity", image: planNodeActivity },
      { key: "projects", image: planNodeProjects },
      { key: "team", image: planNodeTeam },
    ],
  },
];

export const otherProjects: Project[] = [
  {
    id: "roulette",
    repo: repo("roulette"),
    stack: "Vue.js, TypeScript, Three.js, GSAP, Pinia, Tailwind CSS",
    shots: [
      { key: "game", image: roulette },
      { key: "start", image: rouletteStart },
      { key: "table", image: rouletteTable },
      { key: "modes", image: rouletteModes },
    ],
  },
  {
    id: "next-job",
    repo: repo("NextJOB"),
    stack: "Nuxt, Nuxt UI, Spring Boot, Spring Security, JWT, PostgreSQL",
    shots: [
      { key: "offers", image: nextJob },
      { key: "details", image: nextJobDetails },
      { key: "post", image: nextJobPost },
      { key: "company", image: nextJobCompany },
    ],
  },
  {
    id: "here-i-am",
    repo: repo("here-i-am"),
    stack: "React Native, Expo, TypeScript, i18next",
    shots: [{ key: "screens", image: hereIAm }],
  },
];
