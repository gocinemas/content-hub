import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertLeadSchema,
  insertNewsletterSubscriberSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/leads", async (req, res) => {
    try {
      const parsed = insertLeadSchema.parse(req.body);
      const lead = await storage.createLead(parsed);
      res.status(201).json(lead);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid lead data" });
    }
  });

  app.get("/api/articles", async (_req, res) => {
    try {
      const items = await storage.getArticles();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/case-studies", async (_req, res) => {
    try {
      const items = await storage.getCaseStudies();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/knowledge-items", async (_req, res) => {
    try {
      const items = await storage.getKnowledgeItems();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/newsletter", async (req, res) => {
    try {
      const parsed = insertNewsletterSubscriberSchema.parse(req.body);
      const sub = await storage.subscribeNewsletter(parsed);
      res.status(201).json(sub);
    } catch (error: any) {
      if (error.code === "23505") {
        res.status(409).json({ message: "Already subscribed" });
      } else {
        res.status(400).json({ message: error.message || "Invalid email" });
      }
    }
  });

  return httpServer;
}
