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
import yourMovies from "@/images/projects/your-movies.jpg";
import nextJob from "@/images/projects/next-job.jpg";
import moneyMateV2 from "@/images/projects/money-mate-v2.jpg";
import hereIAm from "@/images/projects/here-i-am.jpg";

export type Shot = { key: string; image: StaticImageData };
export type Project = {
  id: string;
  repo: string;
  stack: string;
  shots: Shot[];
};

// Nazwy, opisy i podpisy zdjęć są w src/messages/*.json, w projects.items.<id>.
// Nowe zdjęcie: dopisz je tutaj, a podpis pod tym samym `key` w obu językach.
const repo = (name: string) => `${contact.github}/${name}`;

export const bigProjects: Project[] = [
  {
    id: "plan-node",
    repo: repo("PlanNode"),
    stack: "Next.js, Supabase, TypeScript, Tailwind CSS, dnd-kit, Tiptap",
    shots: [
      { key: "board", image: planNodeBoard },
      { key: "task", image: planNodeTask },
      { key: "activity", image: planNodeActivity },
      { key: "projects", image: planNodeProjects },
      { key: "team", image: planNodeTeam },
    ],
  },
  {
    id: "my-money",
    repo: repo("MyMoney"),
    stack: "Nuxt, Drizzle ORM, PostgreSQL, MCP",
    shots: [
      { key: "dashboard", image: myMoneyDashboard },
      { key: "analysis", image: myMoneyAnalysis },
      { key: "transactions", image: myMoneyTransactions },
      { key: "portfolio", image: myMoneyPortfolio },
      { key: "assets", image: myMoneyAssets },
    ],
  },
];

export const otherProjects: Project[] = [
  {
    id: "roulette",
    repo: repo("roulette"),
    stack: "Vue.js, Three.js, GSAP, Pinia",
    shots: [
      { key: "game", image: roulette },
      { key: "start", image: rouletteStart },
      { key: "table", image: rouletteTable },
      { key: "modes", image: rouletteModes },
    ],
  },
  {
    id: "your-movies",
    repo: repo("your-movies"),
    stack: "Next.js, TMDB API",
    shots: [{ key: "list", image: yourMovies }],
  },
  {
    id: "next-job",
    repo: repo("NextJOB"),
    stack: "Nuxt, Spring Boot REST API",
    shots: [{ key: "offers", image: nextJob }],
  },
  {
    id: "money-mate-v2",
    repo: repo("MoneyMate-v2"),
    stack: "Nuxt, Laravel",
    shots: [{ key: "transactions", image: moneyMateV2 }],
  },
  {
    id: "here-i-am",
    repo: repo("here-i-am"),
    stack: "React Native, Expo",
    shots: [{ key: "screens", image: hereIAm }],
  },
];
