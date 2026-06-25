import {
  faCode,
  faEnvelope,
  faProjectDiagram,
  faPhone,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import yourMoviesImage from "../images/your-movies.png";
import moneyMateImage from "../images/money-mate.png";
import weatherAppImage from "../images/weather-app.png";
import gamesImage from "../images/games.png";
import myMoneyImage from "../images/my-money.png";
import planNodeImage from "../images/plan-node.png";
import nextJobImage from "../images/next-job.png";
import moneyMateV2Image from "../images/money-mate-v2.png";
import ruletkaImage from "../images/ruletka.png";
import hereIAmImage from "../images/here-i-am.png";

import { RepositoriesData } from "../types";
import { faFacebook, faGithub } from "@fortawesome/free-brands-svg-icons";

export const frontEndSkills = [
  "HTML",
  "CSS",
  "SCSS",
  "Bootstrap",
  "Tailwind CSS",
  "JavaScript",
  "jQuery",
  "TypeScript",
  "React.js",
  "Next.js",
  "Redux",
  "RTK Query",
  "Nuxt",
  "Vue.js",
  "Pinia",
] as const;

export const backEndSkills = [
  "PHP",
  "Laravel",
  "WordPress",
  "MySQL",
  "Oracle",
  "Node.js",
  "Express.js",
  "MongoDB",
  "mongoose",
  "sequelize",
  "REST API",
  "PostgreSQL",
  "Supabase",
] as const;

export const otherSkills = [
  "Java",
  "C++",
  "GSAP",
  "MySQL Workbench",
  "Git",
  "GitHub",
  "Jira",
  "Postman",
  "Figma",
  "Vite",
  "Docker",
  "pnpm",
  "npm",
] as const;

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
  "your-movies": {
    name: "your-movies",
    image: yourMoviesImage,
  },
  NextJOB: {
    name: "next-job",
    image: nextJobImage,
  },
  MoneyMate: {
    name: "money-mate",
    image: moneyMateImage,
  },
  "MoneyMate-v2": {
    name: "money-mate-v2",
    image: moneyMateV2Image,
  },
  "here-i-am": {
    name: "here-i-am",
    image: hereIAmImage,
  },
  weatherApp: {
    name: "weather-app",
    image: weatherAppImage,
  },
  games: {
    name: "games",
    image: gamesImage,
  },
  ruletka: {
    name: "ruletka",
    image: ruletkaImage,
  },
};

export const ContactLinks = [
  {
    name: "marek.krama@gmail.com",
    url: "mailto:marek:krama@gmail.com",
    icon: faEnvelope,
  },
  {
    name: "504-955-917",
    url: "tel:+48504955917",
    icon: faPhone,
  },
  { name: "GitHub", url: "https://github.com/Marcos10PL", icon: faGithub },
  {
    name: "facebook",
    url: "https://www.facebook.com/profile.php?id=100013527426866",
    icon: faFacebook,
  },
];
