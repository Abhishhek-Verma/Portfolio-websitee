import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { contactSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

interface AssistantQuery {
  message?: string;
}

function resolveSemaraReply(rawMessage: string): string {
  const q = rawMessage.toLowerCase();

  if (q.includes("project") || q.includes("built") || q.includes("work")) {
    return [
      "Abhishek has engineered 6 core systems:",
      "1. Self-Healing Distributed Cache — consistent hashing, Redis replication & Prometheus/Grafana observability",
      "2. RAG AI Codebase Assistant — LangChain, OpenAI & vector search",
      "3. DevScope (live on Netlify) — GitHub GraphQL telemetry & AI résumé analytics",
      "4. NextStepAI — career copilot with XGBoost (92% accuracy) & Gemini Pro",
      "5. Civic Platform — GPT-4 automated campaign engine",
      "6. Artistry Hub — full-stack MERN creative showcase & messaging",
    ].join("\n");
  }

  if (q.includes("stack") || q.includes("skill") || q.includes("tech")) {
    return [
      "Primary engineering stack:",
      "• Backend & APIs: Node.js, Express.js, TypeScript, Java, REST & WebSockets",
      "• Databases: PostgreSQL, MongoDB, Redis, MySQL, Supabase, Pinecone",
      "• Cloud & DevOps: Docker, AWS (Certified Developer – Associate), GitHub Actions CI/CD, Prometheus, Grafana",
      "• AI & Frontend: LangChain, OpenAI, Gemini API, React, Tailwind CSS",
    ].join("\n");
  }

  if (q.includes("intern") || q.includes("experience") || q.includes("welwart") || q.includes("tedx")) {
    return [
      "Experience highlights:",
      "1. Software Engineering Intern (Backend & DevOps) — Welwart Pharmaceuticals Pvt. Ltd. (May–Aug 2026): Node.js/Express REST APIs, PostgreSQL/MongoDB, Docker, AWS, CI/CD, Prometheus & Grafana.",
      "2. Curation & Documentation Team — TEDx KIET (Nov 2023–Jan 2024): event operations, speaker curation, and team workflows.",
    ].join("\n");
  }

  if (q.includes("edu") || q.includes("college") || q.includes("cert") || q.includes("aws")) {
    return [
      "Education & Certifications:",
      "1. B.Tech in Computer Science — KIET Group of Institutions (2023–2027, GPA 8.25/10.00)",
      "2. AWS Certified Developer – Associate (Feb 2026)",
      "3. Oracle Database Programming with SQL (Dec 2025)",
      "4. Infosys MongoDB Developer & AI Engineering (2024–2025)",
    ].join("\n");
  }

  if (q.includes("reach") || q.includes("contact") || q.includes("email") || q.includes("hire") || q.includes("resume")) {
    return [
      "Connect with Abhishek:",
      "• Email: abhishekatkiet@gmail.com",
      "• GitHub: github.com/Abhishhek-Verma",
      "• LinkedIn: linkedin.com/in/Abhishhek-Verma",
      "• Or open 'Let's talk' at the top-right / download his PDF résumé from the sidebar or footer.",
    ].join("\n");
  }

  return "I am the Rishi, keeper of Abhishek Verma's portfolio archive. Ask me what he has built, his stack, his Welwart internship, or how to reach him.";
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/contact", async (req, res) => {
    try {
      const contactData = contactSchema.parse(req.body);
      const savedContact = await storage.createContactMessage(contactData);

      res.status(200).json({
        success: true,
        message: "Transmission received. Abhishek will respond shortly.",
        contactId: savedContact.id,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        res.status(400).json({
          success: false,
          message: validationError.message,
        });
      } else {
        console.error("Error saving contact message:", error);
        res.status(500).json({
          success: false,
          message: "Failed to send message. Please email abhishekatkiet@gmail.com directly.",
        });
      }
    }
  });

  app.post("/api/assistant", (req, res) => {
    const body = (req.body || {}) as AssistantQuery;
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      res.status(400).json({
        success: false,
        reply: "Please enter a question for the Semara Guide.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      reply: resolveSemaraReply(message),
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
