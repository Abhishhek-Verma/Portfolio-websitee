import { projects as baseProjects } from "./projectsData";
import { experience, education, certifications } from "./experienceData";
import { skills, expertise } from "./skillsData";

export interface TrishulPart {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  telemetry: string;
  calloutPos: { x: string; y: string };
}

export const TRISHUL_PARTS: TrishulPart[] = [
  {
    id: "fullstack",
    code: "01",
    name: "Full-Stack & APIs",
    subtitle: "Web Apps, Monorepos & Clean Contracts",
    description:
      "End-to-end web applications with Next.js, React, Node.js, Express, and TypeScript—structured in clean monorepos with strict REST & WebSocket APIs.",
    telemetry: "NEXT.JS · REACT · NODE.JS · TYPESCRIPT",
    calloutPos: { x: "22%", y: "38%" },
  },
  {
    id: "distributed",
    code: "02",
    name: "Distributed Systems & Data",
    subtitle: "Microservices, Caching & Consistency",
    description:
      "Fault-tolerant microservices, Saga orchestration, Consistent Hashing rings, and transactional data modeling across PostgreSQL, MongoDB, and Redis.",
    telemetry: "POSTGRESQL · REDIS · MICROSERVICES · SAGA",
    calloutPos: { x: "18%", y: "50%" },
  },
  {
    id: "ai-rag",
    code: "03",
    name: "Applied AI & RAG",
    subtitle: "LLM Pipelines & Semantic Search",
    description:
      "Production AI assistants and multi-file codebase indexing powered by LangChain, OpenAI, Gemini API, Pinecone vector search, and embeddings.",
    telemetry: "LANGCHAIN · RAG · OPENAI · GEMINI",
    calloutPos: { x: "42%", y: "52%" },
  },
  {
    id: "devops",
    code: "04",
    name: "Cloud, DevOps & Monitoring",
    subtitle: "Containers, CI/CD & Observability",
    description:
      "Dockerized services, AWS deployments, automated GitHub Actions pipelines, and real-time Prometheus & Grafana health dashboards.",
    telemetry: "DOCKER · AWS · CI/CD · PROMETHEUS",
    calloutPos: { x: "72%", y: "50%" },
  },
];

export type GadgetType = "terminal" | "gauge" | "rack" | "cabinet" | "printer";

export interface ChronicleEntry {
  id: string;
  chapter: string;
  period: string;
  title: string;
  place: string;
  category: string;
  summary: string;
  items: string[];
  gadget: GadgetType;
  gadgetHint: string;
}

export const CHRONICLE_ENTRIES: ChronicleEntry[] = [
  {
    id: "ch-01",
    chapter: "01",
    period: "2023—2027",
    title: "Education",
    place: "B.Tech CSE · KIET Group of Institutions",
    category: "EDUCATION",
    summary:
      "Bachelor of Technology in Computer Science (GPA 8.25 / 10.00). Focused on Data Structures & Algorithms, operating systems, and full-stack software engineering.",
    items: ["GPA: 8.25 / 10.00", "DSA & System Design", "MERN Stack & Hackathons"],
    gadget: "terminal",
    gadgetHint: "CLICK TERMINAL KEYS TO INSPECT COURSEWORK",
  },
  {
    id: "ch-02",
    chapter: "02",
    period: "2023—2024",
    title: "Leadership & Events",
    place: "TEDx KIET · Curation & Documentation",
    category: "EXPERIENCE",
    summary:
      "Organized university-scale speaker sessions, coordinated curation workflows, and managed event documentation across cross-functional student teams.",
    items: ["Event Operations", "Speaker Curation", "Team Documentation"],
    gadget: "gauge",
    gadgetHint: "DRAG SLIDER TO TEST TELEMETRY LOAD",
  },
  {
    id: "ch-03",
    chapter: "03",
    period: "MAY—AUG 2026",
    title: "Software Engineering Intern",
    place: "Welwart Pharmaceuticals Pvt. Ltd.",
    category: "EXPERIENCE",
    summary:
      "Built scalable Node.js & Express REST APIs, PostgreSQL & MongoDB schemas, Docker containers, CI/CD pipelines, and Prometheus/Grafana observability.",
    items: ["Node.js & Express REST APIs", "Docker & CI/CD Pipelines", "Prometheus & Grafana"],
    gadget: "rack",
    gadgetHint: "TOGGLE RACK DOOR & INDIVIDUAL SERVER NODES",
  },
  {
    id: "ch-04",
    chapter: "04",
    period: "2024—2026",
    title: "Certifications",
    place: "AWS · Oracle · Infosys · LinkedIn",
    category: "CERTIFICATIONS",
    summary:
      "Verified credentials across developer platforms, SQL database programming, MongoDB NoSQL engineering, DevOps workflows, and applied AI.",
    items: [
      "AWS Certified Developer – Associate (Feb 2026)",
      "Oracle Database Programming with SQL (Dec 2025)",
      "Infosys MongoDB Developer & AI (2024–2025)",
    ],
    gadget: "cabinet",
    gadgetHint: "CLICK DRAWERS OR CLOSE ALL TO INSPECT",
  },
  {
    id: "ch-05",
    chapter: "05",
    period: "6 SYSTEMS",
    title: "Shipped Projects",
    place: "Distributed Cache · RAG AI · DevScope",
    category: "PROJECTS",
    summary:
      "Six end-to-end engineering projects spanning self-healing distributed caching, codebase RAG assistants, GitHub analytics, and AI career copilots.",
    items: ["Consistent Hashing Cache", "RAG AI Codebase Assistant", "DevScope & NextStepAI"],
    gadget: "printer",
    gadgetHint: "CLICK PRINT TO EXTRUDE PROJECT SPEC SHEET",
  },
];

export interface PortfolioProject {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  architectureNote: string;
  image: string;
  images: [string, string, string];
  technologies: string[];
  tags: string[];
  demoUrl: string;
  sourceUrl: string;
  status?: string;
}

const PROJECT_GALLERIES: Record<
  number,
  { code: string; subtitle: string; note: string; images: [string, string, string] }
> = {
  1: {
    code: "SYS-01",
    subtitle: "ShardRing — Consistent Hashing & Failover Cluster",
    note: "Heartbeat monitor detects node loss in real time, triggering ring rebalancing with minimal key movement and Prometheus/Grafana metric streams.",
    images: [
      "/assets/shardring-1.webp",
      "/assets/shardring-2.webp",
      "/assets/shardring-3.webp",
    ],
  },
  2: {
    code: "SYS-02",
    subtitle: "Semantic Codebase Intelligence",
    note: "Chunks multi-file GitHub trees into vector embeddings, enabling context-grounded Q&A across repositories via LangChain and OpenAI.",
    images: [
      "/assets/rag-assistant-1.webp",
      "/assets/rag-assistant-2.webp",
      "/assets/rag-assistant-3.webp",
    ],
  },
  3: {
    code: "SYS-03",
    subtitle: "GitHub GraphQL Telemetry & Résumé AI",
    note: "Aggregates commit velocity, language distribution, and repo impact via GraphQL + Supabase to synthesize live developer analytics.",
    images: [
      "/assets/devscope-1.webp",
      "/assets/devscope-2.webp",
      "/assets/devscope-3.webp",
    ],
  },
  4: {
    code: "SYS-04",
    subtitle: "XGBoost + Gemini Trajectory Copilot",
    note: "Combines 92%-accurate XGBoost role classification with live GitHub & LeetCode skill signals for personalized career roadmaps.",
    images: [
      "/assets/nextstepai-1.webp",
      "/assets/nextstepai-2.webp",
      "/assets/nextstepai-3.webp",
    ],
  },
  5: {
    code: "SYS-05",
    subtitle: "GPT-4 Map-Based Civic Engine",
    note: "Automated campaign scaffolding (-70% setup time) paired with a 4-tier verification model reducing duplicate campaigns by 80%.",
    images: [
      "/assets/civic-1.webp",
      "/assets/civic-2.webp",
      "/assets/civic-1.webp",
    ],
  },
  6: {
    code: "SYS-06",
    subtitle: "Creative Portfolio & Messaging Network",
    note: "Full-stack MERN showcase connecting artists through curated portfolio galleries, authentication, and real-time messaging.",
    images: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1501084817091-a4f3d1d19e07?auto=format&fit=crop&w=1200&q=80",
    ],
  },
};

export const PORTFOLIO_PROJECTS: PortfolioProject[] = baseProjects.map((p) => {
  const meta = PROJECT_GALLERIES[p.id] ?? {
    code: `SYS-0${p.id}`,
    subtitle: "Full-Stack System",
    note: p.description,
    images: [p.image, p.image, p.image] as [string, string, string],
  };
  return {
    ...p,
    code: meta.code,
    subtitle: meta.subtitle,
    architectureNote: meta.note,
    images: meta.images,
  };
});

export const PORTFOLIO_PROFILE = {
  owner: "Abhishek Verma",
  monogram: "AV",
  tagline: "Code · Systems · Scale",
  version: "V_ 2026.12",
  email: "abhishekatkiet@gmail.com",
  location: "Ghaziabad, U.P., India",
  github: "https://github.com/Abhishhek-Verma",
  linkedin: "https://www.linkedin.com/in/Abhishhek-Verma",
  experience,
  education,
  certifications,
  skills,
  expertise,
};
