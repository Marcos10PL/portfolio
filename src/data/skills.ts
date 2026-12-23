// Icons are <symbol>s in images/tech-icons.svg: new tech needs a symbol there and an entry here
export type Skill = { name: string; icon: string; color: string };

const frontend: Skill[] = [
  { name: "TypeScript", icon: "typescript", color: "#4a89cd" },
  { name: "Nuxt", icon: "nuxt", color: "#00dc82" },
  { name: "Vue.js", icon: "vue-js", color: "#4fc08d" },
  { name: "Pinia", icon: "pinia", color: "#ffd859" },
  { name: "Astro", icon: "astro", color: "#bc52ee" },
  { name: "Next.js", icon: "next-js", color: "#ffffff" },
  { name: "React.js", icon: "react-js", color: "#61dafb" },
  { name: "Redux Toolkit", icon: "redux-toolkit", color: "#9674cc" },
  { name: "RTK Query", icon: "rtk-query", color: "#9674cc" },
  { name: "Tailwind CSS", icon: "tailwind-css", color: "#06b6d4" },
  { name: "SCSS", icon: "scss", color: "#cc6699" },
  { name: "Nuxt UI", icon: "nuxt-ui", color: "#00dc82" },
  { name: "shadcn/ui", icon: "shadcn-ui", color: "#ffffff" },
  { name: "Bootstrap", icon: "bootstrap", color: "#997ac5" },
  { name: "HTML/CSS", icon: "html-css", color: "#e34f26" },
  { name: "Vite", icon: "vite", color: "#9f4eff" },
  { name: "Three.js", icon: "three-js", color: "#ffffff" },
];

const backend: Skill[] = [
  { name: "Node.js", icon: "node-js", color: "#5fa04e" },
  { name: "Nest.js", icon: "nest-js", color: "#e43e64" },
  { name: "Express.js", icon: "express-js", color: "#ffffff" },
  { name: "PHP", icon: "php", color: "#777bb4" },
  { name: "Laravel", icon: "laravel", color: "#ff2d20" },
  { name: "Spring Boot", icon: "spring-boot", color: "#6db33f" },
  { name: "REST API", icon: "rest-api", color: "#9966ff" },
  { name: "JWT", icon: "jwt", color: "#ffffff" },
  { name: "WebSockets", icon: "websockets", color: "#9966ff" },
  { name: "Socket.IO", icon: "socket-io", color: "#ffffff" },
  { name: "Swagger", icon: "swagger", color: "#85ea2d" },
  { name: "Zod", icon: "zod", color: "#408aff" },
  { name: "BullMQ", icon: "bullmq", color: "#e5484d" },
  { name: "PostgreSQL", icon: "postgresql", color: "#587ce5" },
  { name: "MySQL", icon: "mysql", color: "#4f9fc4" },
  { name: "MongoDB", icon: "mongodb", color: "#47a248" },
  { name: "Oracle", icon: "oracle", color: "#f0504c" },
  { name: "Redis", icon: "redis", color: "#ff4438" },
  { name: "Supabase", icon: "supabase", color: "#3fcf8e" },
  { name: "Drizzle ORM", icon: "drizzle-orm", color: "#c5f74f" },
  { name: "Prisma", icon: "prisma", color: "#838a92" },
  { name: "Sequelize", icon: "sequelize", color: "#52b0e7" },
];

const other: Skill[] = [
  { name: "Git", icon: "git", color: "#f03c2e" },
  { name: "Linux", icon: "linux", color: "#fcc624" },
  { name: "Docker", icon: "docker", color: "#6172ff" },
  { name: "GitHub Actions", icon: "github-actions", color: "#2088ff" },
  { name: "Vercel", icon: "vercel", color: "#ffffff" },
  { name: "Sentry", icon: "sentry", color: "#89839d" },
  { name: "Jest", icon: "jest", color: "#d75f6c" },
  { name: "Vitest", icon: "vitest", color: "#00ff74" },
  { name: "Playwright", icon: "playwright", color: "#45ba4b" },
  { name: "Postman", icon: "postman", color: "#ff6c37" },
  { name: "Figma", icon: "figma", color: "#f24e1e" },
  { name: "Jira", icon: "jira", color: "#528ade" },
  { name: "ClickUp", icon: "clickup", color: "#7b68ee" },
  { name: "Stripe", icon: "stripe", color: "#766fff" },
  { name: "i18n", icon: "i18n", color: "#9966ff" },
  { name: "GSAP", icon: "gsap", color: "#0ae448" },
  { name: "Resend", icon: "resend", color: "#ffffff" },
  { name: "Claude Code", icon: "claude-code", color: "#d97757" },
  { name: "MCP", icon: "mcp", color: "#ffffff" },
  { name: "React Native", icon: "react-native", color: "#61dafb" },
  { name: "Java", icon: "java", color: "#ffffff" },
  { name: "C++", icon: "cpp", color: "#528fbd" },
];

export const skillGroups = [
  { key: "frontend", color: "#ffc46b", skills: frontend },
  { key: "backend", color: "#38d9ee", skills: backend },
  { key: "other", color: "#f29ad9", skills: other },
] as const;

const favouriteNames = [
  "TypeScript",
  "Nuxt",
  "Vue.js",
  "Next.js",
  "Tailwind CSS",
  "Nest.js",
  "Drizzle ORM",
  "PostgreSQL",
];

export const favouriteSkills = favouriteNames.flatMap(
  name => [...frontend, ...backend, ...other].find(s => s.name === name) ?? [],
);
