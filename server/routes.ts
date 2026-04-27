import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertLeadSchema,
  insertNewsletterSubscriberSchema,
  insertIdeaSchema,
  insertAiPersonSchema,
  insertWatchItemSchema,
  insertShazamBookmarkSchema,
} from "@shared/schema";
import OpenAI from "openai";
import multer from "multer";
import AdmZip from "adm-zip";
import { convert as htmlToText } from "html-to-text";
import { createRequire } from "module";
const _require = createRequire(import.meta.url);
const pdfParse = _require("pdf-parse");

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text || "";
}

function extractTextFromEpub(buffer: Buffer): string {
  const zip = new AdmZip(buffer);
  const entries = zip.getEntries();

  // Find OPF file via container.xml
  const containerEntry = entries.find(e => e.entryName.endsWith("container.xml"));
  let opfPath = "";
  if (containerEntry) {
    const containerXml = containerEntry.getData().toString("utf8");
    const match = containerXml.match(/full-path="([^"]+\.opf)"/i);
    if (match) opfPath = match[1];
  }

  // Get content order from OPF
  let orderedHtmlPaths: string[] = [];
  if (opfPath) {
    const opfEntry = entries.find(e => e.entryName === opfPath);
    if (opfEntry) {
      const opfDir = opfPath.split("/").slice(0, -1).join("/");
      const opfXml = opfEntry.getData().toString("utf8");
      // Build id -> href map from manifest
      const manifestMap: Record<string, string> = {};
      const manifestRe = /<item[^>]+id="([^"]+)"[^>]+href="([^"]+)"[^>]*(media-type="application\/xhtml\+xml"|media-type="text\/html")[^>]*\/>/gi;
      let m;
      while ((m = manifestRe.exec(opfXml)) !== null) {
        manifestMap[m[1]] = opfDir ? `${opfDir}/${m[2]}` : m[2];
      }
      // Get spine order
      const spineRe = /<itemref[^>]+idref="([^"]+)"/gi;
      while ((m = spineRe.exec(opfXml)) !== null) {
        if (manifestMap[m[1]]) orderedHtmlPaths.push(manifestMap[m[1]]);
      }
    }
  }

  // Fallback: all HTML/XHTML files sorted
  if (orderedHtmlPaths.length === 0) {
    orderedHtmlPaths = entries
      .filter(e => /\.(html|xhtml|htm)$/i.test(e.entryName))
      .map(e => e.entryName)
      .sort();
  }

  const textParts: string[] = [];
  for (const path of orderedHtmlPaths) {
    const entry = entries.find(e => e.entryName === path);
    if (!entry) continue;
    const html = entry.getData().toString("utf8");
    const text = htmlToText(html, {
      wordwrap: false,
      selectors: [
        { selector: "img", format: "skip" },
        { selector: "a", options: { ignoreHref: true } },
        { selector: "nav", format: "skip" },
        { selector: "head", format: "skip" },
      ],
    });
    if (text.trim()) textParts.push(text.trim());
  }
  return textParts.join("\n\n");
}

function findRelevantPassages(text: string, question: string, maxChars = 80000): string {
  if (text.length <= maxChars) return text;

  // Simple keyword-based retrieval
  const stopWords = new Set(["a","an","the","is","it","in","of","to","and","or","for","with","on","at","by","was","be","are","as","that","this","what","how","why","when","where","who","which","do","does","did","have","has","had","i","you","we","they","he","she","me","my","your","his","her","its","our","their","about","can","will","would","should","could","may","might","tell","explain","describe","give","find","show","list","what's"]);
  const keywords = question.toLowerCase().replace(/[^a-z0-9 ]/g,"").split(" ").filter(w => w.length > 3 && !stopWords.has(w));

  if (keywords.length === 0) return text.slice(0, maxChars);

  const chunkSize = 1200;
  const overlap = 200;
  const chunks: Array<{ text: string; score: number; idx: number }> = [];

  for (let i = 0; i < text.length; i += chunkSize - overlap) {
    const chunk = text.slice(i, i + chunkSize);
    const lower = chunk.toLowerCase();
    const score = keywords.reduce((s, kw) => s + (lower.includes(kw) ? 1 : 0), 0);
    chunks.push({ text: chunk, score, idx: chunks.length });
  }

  chunks.sort((a, b) => b.score - a.score || a.idx - b.idx);

  const selected: string[] = [];
  let total = 0;
  for (const c of chunks) {
    if (total + c.text.length > maxChars) break;
    selected.push(c.text);
    total += c.text.length;
  }

  // Re-sort by position for coherent reading
  selected.sort((a, b) => text.indexOf(a) - text.indexOf(b));
  return selected.join("\n\n---\n\n");
}

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

/* ── News cache ── */
const newsCache = new Map<string, { stories: unknown[]; ts: number }>();
const NEWS_TTL = 10 * 60 * 1000; // 10 minutes

async function fetchNews(category: string): Promise<unknown[]> {
  const cached = newsCache.get(category);
  if (cached && Date.now() - cached.ts < NEWS_TTL) return cached.stories;
  try {
    const r = await fetch(`https://miru.humanagency.co/api/kagi-news?category=${encodeURIComponent(category)}`);
    const d = await r.json() as { stories?: unknown[] };
    const stories = (d.stories || []).slice(0, 6);
    newsCache.set(category, { stories, ts: Date.now() });
    return stories;
  } catch {
    return cached?.stories || [];
  }
}

// Pre-warm the most common categories on startup
const WARM_CATS = ["business", "technology", "ai", "world", "science", "tech"];
Promise.all(WARM_CATS.map(fetchNews)).catch(() => {});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/visit", async (req, res) => {
    try {
      const raw = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || "unknown";
      const ip = raw.replace("::ffff:", "");
      if (ip === "unknown" || ip === "127.0.0.1" || ip.startsWith("::")) return res.json({ ok: true });
      const already = await storage.hasVisitorToday(ip);
      if (already) return res.json({ ok: true });
      const geo = await fetch(`http://ip-api.com/json/${ip}?fields=country,countryCode,city,lat,lon`).then(r => r.json()).catch(() => ({}));
      await storage.logVisitor({
        ip,
        country: geo.country || null,
        countryCode: geo.countryCode || null,
        city: geo.city || null,
        lat: geo.lat?.toString() || null,
        lng: geo.lon?.toString() || null,
      });
      res.json({ ok: true });
    } catch {
      res.json({ ok: true });
    }
  });

  app.get("/api/admin/visitors", async (_req, res) => {
    try {
      const visitors = await storage.getVisitorLocations();
      res.json(visitors);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/news", async (req, res) => {
    const category = (req.query.category as string) || "business";
    try {
      const stories = await fetchNews(category);
      res.set("Cache-Control", "public, max-age=300");
      res.json({ stories });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/ideas", async (_req, res) => {
    try {
      const all = await storage.getIdeas();
      res.json(all);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/ideas", async (req, res) => {
    try {
      const parsed = insertIdeaSchema.parse(req.body);
      const idea = await storage.createIdea(parsed);
      res.status(201).json(idea);
      reindexAlgolia().catch(console.error);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/ideas/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      const data = insertIdeaSchema.partial().parse(req.body);
      const updated = await storage.updateIdea(id, data);
      res.json(updated);
      reindexAlgolia().catch(console.error);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/ideas/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      await storage.deleteIdea(id);
      res.json({ ok: true });
      reindexAlgolia().catch(console.error);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/ideas/import", async (req, res) => {
    try {
      const items = req.body as Array<{ title: string; description?: string; area?: string; status?: string }>;
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "Expected a non-empty array of ideas" });
      }
      const parsed = items.map(i => insertIdeaSchema.parse({
        title: i.title,
        description: i.description || null,
        area: i.area || null,
        status: i.status || "Exploring",
        source: "google-keep",
      }));
      const created = await storage.bulkCreateIdeas(parsed);
      res.status(201).json({ imported: created.length, ideas: created });
      reindexAlgolia().catch(console.error);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  /* ── AI People directory ── */
  app.get("/api/ai-people", async (_req, res) => {
    try { res.json(await storage.getAiPeople()); }
    catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/ai-people", async (req, res) => {
    try {
      const parsed = insertAiPersonSchema.parse(req.body);
      res.status(201).json(await storage.createAiPerson(parsed));
      reindexAlgolia().catch(console.error);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.put("/api/ai-people/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      const data = insertAiPersonSchema.partial().parse(req.body);
      res.json(await storage.updateAiPerson(id, data));
      reindexAlgolia().catch(console.error);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete("/api/ai-people/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      await storage.deleteAiPerson(id);
      res.json({ ok: true });
      reindexAlgolia().catch(console.error);
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/leads", async (req, res) => {
    try {
      const parsed = insertLeadSchema.parse(req.body);
      const lead = await storage.createLead(parsed);
      res.status(201).json(lead);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid lead data" });
    }
  });

  app.get("/api/leads", async (_req, res) => {
    try {
      const allLeads = await storage.getLeads();
      res.json(allLeads);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/leads/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      if (!status) return res.status(400).json({ message: "Status required" });
      const updated = await storage.updateLeadStatus(id, status);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/leads/export", async (_req, res) => {
    try {
      const allLeads = await storage.getLeads();
      const headers = ["ID", "Name", "Email", "Phone", "Company", "Role", "Current IT", "Challenge", "Timeline", "Status", "Date"];
      const rows = allLeads.map(l => [
        l.id,
        l.name,
        l.email,
        l.phone || "",
        l.company || "",
        l.role || "",
        l.currentIT || "",
        l.biggestChallenge || "",
        l.timeline || "",
        l.status || "new",
        l.createdAt ? new Date(l.createdAt).toLocaleDateString() : "",
      ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
      const csv = [headers.join(","), ...rows].join("\n");
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=leads.csv");
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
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

  app.get("/api/articles/:slug", async (req, res) => {
    try {
      const article = await storage.getArticleBySlug(req.params.slug);
      if (!article) return res.status(404).json({ message: "Article not found" });
      res.json(article);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/articles/:id/generate-ai", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const allArticles = await storage.getArticles();
      const article = allArticles.find(a => a.id === id);
      if (!article) return res.status(404).json({ message: "Article not found" });

      if (article.aiContent) {
        return res.json({ aiContent: article.aiContent });
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert AI consultant writing for Human Agency, a premium AI consultancy with 25 years of IT delivery experience. Write in a professional, insightful tone. Format with markdown headings, bullet points, and clear sections. Target SMB leaders."
          },
          {
            role: "user",
            content: `Write a comprehensive, detailed article based on this topic:\n\nTitle: ${article.title}\nSummary: ${article.excerpt}\n\nWrite 800-1200 words covering key insights, practical advice, and actionable takeaways. Include relevant examples from enterprise IT and AI implementation.`
          }
        ],
        max_tokens: 2000,
      });

      const aiContent = completion.choices[0]?.message?.content || "";
      const updated = await storage.updateArticleAiContent(id, aiContent);
      res.json({ aiContent: updated.aiContent });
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

  app.post("/api/newsletter/subscribe", async (req, res) => {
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

  // Keep legacy subscribe endpoint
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

  // Newsletter issues CRUD
  app.get("/api/newsletters", async (req, res) => {
    try {
      const publishedOnly = req.query.published === "true";
      const items = await storage.getNewsletters(publishedOnly);
      res.json(items);
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/newsletters/slug/:slug", async (req, res) => {
    try {
      const item = await storage.getNewsletterBySlug(req.params.slug);
      if (!item) return res.status(404).json({ message: "Not found" });
      res.json(item);
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/newsletters", async (req, res) => {
    try {
      const data = req.body;
      // Auto-generate slug from title if not provided
      if (!data.slug && data.title) {
        data.slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now();
      }
      const item = await storage.createNewsletter(data);
      res.status(201).json(item);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.put("/api/newsletters/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = req.body;
      // When publishing, set publishedAt
      if (data.status === "published" && !data.publishedAt) {
        data.publishedAt = new Date();
      }
      if (data.status === "draft") {
        data.publishedAt = null;
      }
      const item = await storage.updateNewsletter(id, data);
      res.json(item);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete("/api/newsletters/:id", async (req, res) => {
    try {
      await storage.deleteNewsletter(parseInt(req.params.id));
      res.json({ ok: true });
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  // Subscribers management
  app.get("/api/subscribers", async (_req, res) => {
    try {
      const subs = await storage.getSubscribers();
      res.json(subs);
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.delete("/api/subscribers/:id", async (req, res) => {
    try {
      await storage.deleteSubscriber(parseInt(req.params.id));
      res.json({ ok: true });
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/search", async (req, res) => {
    try {
      const q = (req.query.q as string) || "";
      if (!q.trim()) return res.json({ articles: [], caseStudies: [], knowledgeItems: [] });
      const results = await storage.search(q);
      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, conversationId } = req.body;
      if (!message) return res.status(400).json({ message: "Message is required" });

      let convId = conversationId;
      if (!convId) {
        const conv = await storage.createConversation(message.slice(0, 50));
        convId = conv.id;
      }

      await storage.createMessage(convId, "user", message);

      const searchResults = await storage.search(message);
      const hasResults = searchResults.articles.length > 0 || searchResults.caseStudies.length > 0 || searchResults.knowledgeItems.length > 0;

      if (!hasResults) {
        await storage.saveUnansweredQuery(message);
      }

      let contextBlock = "";
      if (searchResults.articles.length > 0) {
        contextBlock += "\n\nRelevant Articles:\n" + searchResults.articles.map(a => `- "${a.title}": ${a.excerpt}`).join("\n");
      }
      if (searchResults.caseStudies.length > 0) {
        contextBlock += "\n\nRelevant Case Studies:\n" + searchResults.caseStudies.map(cs => `- "${cs.title}" (${cs.sector}): ${cs.summary}`).join("\n");
      }
      if (searchResults.knowledgeItems.length > 0) {
        contextBlock += "\n\nRelevant Knowledge Hub Items:\n" + searchResults.knowledgeItems.map(k => `- "${k.title}" (${k.kind}): ${k.note}`).join("\n");
      }

      const history = await storage.getConversationMessages(convId);
      const chatHistory = history.slice(-10).map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are the Human Agency AI assistant — a helpful, knowledgeable chatbot for a premium AI consultancy that helps SMBs adopt AI with 25 years of IT delivery wisdom.

Answer questions about our services (AI Basics, User Research, Use Case Discovery, Program Management, AI Development, Testing & Validation), knowledge hub content, articles, and case studies.

Be concise, professional, and helpful. If you can reference specific content from our site, do so. If someone asks about pricing, explain we offer custom bespoke consultations — no public pricing. Guide users to book a consultation via our onboarding flow at /onboarding.

${contextBlock ? "Here is relevant content from our site that may help answer the question:" + contextBlock : "No directly matching content was found on our site for this query. Answer from your general AI consulting knowledge and suggest they book a consultation for specific guidance."}`
          },
          ...chatHistory,
        ],
        stream: true,
        max_tokens: 1000,
      });

      let fullResponse = "";
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content, conversationId: convId })}\n\n`);
        }
      }

      await storage.createMessage(convId, "assistant", fullResponse);
      res.write(`data: ${JSON.stringify({ done: true, conversationId: convId })}\n\n`);
      res.end();
    } catch (error: any) {
      console.error("Chat error:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Something went wrong" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  });

  /* ── Watch Items ── */
  app.get("/api/watch-items/oembed", async (req, res) => {
    try {
      const videoId = req.query.videoId as string;
      if (!videoId) return res.status(400).json({ message: "videoId required" });

      const [oembedRes, pageRes] = await Promise.all([
        fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`),
        fetch(`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`, {
          headers: { "User-Agent": "Mozilla/5.0 (compatible; HumanAgencyBot/1.0)" },
        }),
      ]);

      if (!oembedRes.ok) return res.status(oembedRes.status).json({ message: "oEmbed fetch failed" });
      const data = await oembedRes.json() as any;

      let desc = "";
      if (pageRes.ok) {
        const html = await pageRes.text();
        const match = html.match(/<meta\s+(?:name|property)="(?:og:description|description)"\s+content="([^"]+)"/i)
                   || html.match(/<meta\s+content="([^"]+)"\s+(?:name|property)="(?:og:description|description)"/i);
        if (match) desc = match[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
      }

      res.json({ title: data.title || "", author: data.author_name || "", desc });
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/watch-items", async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "no-store");
      const items = await storage.getWatchItems();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/watch-items", async (req, res) => {
    try {
      const parsed = insertWatchItemSchema.parse(req.body);
      const item = await storage.createWatchItem(parsed);
      res.status(201).json(item);
      reindexAlgolia().catch(console.error);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/watch-items/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await storage.updateWatchItem(id, req.body);
      res.json(updated);
      reindexAlgolia().catch(console.error);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/watch-items/:id", async (req, res) => {
    try {
      await storage.deleteWatchItem(parseInt(req.params.id));
      res.json({ ok: true });
      reindexAlgolia().catch(console.error);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  /* ── Shazam ── */
  const SHAZAM_HEADERS = {
    "x-rapidapi-key": process.env.RAPIDAPI_KEY || "",
    "x-rapidapi-host": "shazam.p.rapidapi.com",
  };

  app.get("/api/shazam/search", async (req, res) => {
    try {
      const term = (req.query.term as string || "").trim();
      if (!term) return res.status(400).json({ message: "term is required" });
      const url = `https://shazam.p.rapidapi.com/v2/search?term=${encodeURIComponent(term)}&locale=en-US&offset=0&limit=20`;
      const r = await fetch(url, { headers: SHAZAM_HEADERS });
      if (!r.ok) return res.status(r.status).json({ message: "Shazam API error" });
      res.json(await r.json());
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/shazam/discover", async (req, res) => {
    try {
      const genre = (req.query.genre as string) || "hits 2025";
      const url = `https://shazam.p.rapidapi.com/v2/search?term=${encodeURIComponent(genre)}&locale=en-US&offset=0&limit=20`;
      const r = await fetch(url, { headers: SHAZAM_HEADERS });
      if (!r.ok) return res.status(r.status).json({ message: "Shazam API error" });
      res.json(await r.json());
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/shazam/detect", async (req, res) => {
    try {
      const { audio } = req.body as { audio: string };
      if (!audio) return res.status(400).json({ message: "audio (base64) required" });
      const r = await fetch("https://shazam.p.rapidapi.com/songs/detect", {
        method: "POST",
        headers: { ...SHAZAM_HEADERS, "Content-Type": "text/plain" },
        body: audio,
      });
      if (!r.ok) return res.status(r.status).json({ message: "Shazam detect error" });
      res.json(await r.json());
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/shazam/bookmarks", async (_req, res) => {
    try { res.json(await storage.getShazamBookmarks()); }
    catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.post("/api/shazam/bookmarks", async (req, res) => {
    try {
      const parsed = insertShazamBookmarkSchema.parse(req.body);
      res.status(201).json(await storage.createShazamBookmark(parsed));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete("/api/shazam/bookmarks/:id", async (req, res) => {
    try {
      await storage.deleteShazamBookmark(parseInt(req.params.id));
      res.json({ ok: true });
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/shazam/charts", async (req, res) => {
    try {
      const country = (req.query.country as string || "GLOBAL").toUpperCase();

      // Try multiple listId formats — Shazam's IP-based IDs only work from matching-country IPs
      const listIdCandidates: string[] = country === "GB"
        ? ["ip-country-chart-GBR", "country-chart-GBR", "chart-GBR"]
        : country === "US"
        ? ["country-chart-USA", "ip-country-chart-USA", "chart-USA"]
        : ["chart-worldwide"];

      // Helper: try one listId, return parsed JSON or null
      async function tryListId(id: string): Promise<any> {
        try {
          const url = `https://shazam.p.rapidapi.com/charts/track?locale=en-US&pageSize=20&startFrom=0&listId=${id}`;
          const r = await fetch(url, { headers: SHAZAM_HEADERS });
          if (!r.ok) return null;
          const text = await r.text();
          if (!text || !text.trim().startsWith("{")) return null;
          const data = JSON.parse(text);
          // Shazam returns { tracks: { hits: [...] } } — check it has actual tracks
          const hits = data?.tracks?.hits || data?.data || [];
          return hits.length > 0 ? data : null;
        } catch { return null; }
      }

      let result: any = null;
      for (const id of listIdCandidates) {
        result = await tryListId(id);
        if (result) break;
      }

      // Fallback: use v2/search with a country-specific term (two offsets → ~10 songs)
      if (!result) {
        const terms = country === "GB"
          ? ["UK chart hits", "top UK pop songs"]
          : country === "US"
          ? ["US chart hits", "top American songs"]
          : ["global chart hits", "world top songs"];
        const fetched: any[] = [];
        for (const term of terms) {
          try {
            const url = `https://shazam.p.rapidapi.com/v2/search?term=${encodeURIComponent(term)}&locale=en-US&offset=0&limit=20`;
            const r = await fetch(url, { headers: SHAZAM_HEADERS });
            if (!r.ok) continue;
            const text = await r.text();
            if (!text || !text.trim().startsWith("{")) continue;
            const data = JSON.parse(text);
            const songs: any[] = data?.results?.songs?.data || [];
            fetched.push(...songs);
          } catch { /* skip */ }
        }
        if (fetched.length > 0) {
          // Deduplicate by id
          const seen = new Set<string>();
          const deduped = fetched.filter(s => {
            if (seen.has(s.id)) return false;
            seen.add(s.id); return true;
          });
          result = { results: { songs: { data: deduped } } };
        }
      }

      if (!result) return res.status(502).json({ message: "Charts unavailable" });
      res.json(result);
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/shazam/related", async (req, res) => {
    try {
      const id = (req.query.id as string || "").trim();
      if (!id) return res.status(400).json({ message: "id required" });
      const url = `https://shazam.p.rapidapi.com/songs/list-recommendations?key=${encodeURIComponent(id)}&locale=en-US`;
      const r = await fetch(url, { headers: SHAZAM_HEADERS });
      if (!r.ok) return res.status(r.status).json({ message: "Shazam related error" });
      res.json(await r.json());
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/shazam/artist", async (req, res) => {
    try {
      const id = (req.query.id as string || "").trim();
      if (!id) return res.status(400).json({ message: "id required" });
      const url = `https://shazam.p.rapidapi.com/artists/get-top-songs?id=${encodeURIComponent(id)}&l=en-US`;
      const r = await fetch(url, { headers: SHAZAM_HEADERS });
      if (!r.ok) return res.status(r.status).json({ message: "Shazam artist error" });
      res.json(await r.json());
    } catch (e: any) { res.status(500).json({ message: e.message }); }
  });

  app.get("/api/shazam/autocomplete", async (req, res) => {
    try {
      const term = (req.query.term as string || "").trim();
      if (!term) return res.json({ hints: [] });
      const url = `https://shazam.p.rapidapi.com/v2/auto-complete?term=${encodeURIComponent(term)}&locale=en-US`;
      const r = await fetch(url, { headers: SHAZAM_HEADERS });
      if (!r.ok) return res.json({ hints: [] });
      res.json(await r.json());
    } catch { res.json({ hints: [] }); }
  });

  /* ── Spotify Charts & Bookmarks ── */
  const SPOTIFY_HEADERS = {
    "x-rapidapi-key": process.env.RAPIDAPI_KEY || "",
    "x-rapidapi-host": "spotify23.p.rapidapi.com",
  };

  // Country → Spotify Top 50 playlist ID mapping
  const SPOTIFY_PLAYLISTS: Record<string, string> = {
    global: "37i9dQZEVXbMDoHDwVN2tF",
    us:     "37i9dQZEVXbLRQDuF5jeBp",
    gb:     "37i9dQZEVXbLnolsZ8PSNw",
    in:     "37i9dQZEVXbLZ52XmnySJg",
    au:     "37i9dQZEVXbJPgAmwoShbBbxIPkUQOVtd",
    ca:     "37i9dQZEVXbKj23U1GF4IR",
    de:     "37i9dQZEVXbJiZcmkrIHGU",
    fr:     "37i9dQZEVXbIPWwFssbupI",
    br:     "37i9dQZEVXbMXbN3EUUhlg",
    mx:     "37i9dQZEVXbO3qyFxbkOE1",
    ng:     "37i9dQZEVXbKY7jLzlJ11V",
    za:     "37i9dQZEVXbMH2jvi6jvjk",
    jp:     "37i9dQZEVXbKXQ4mDTEBXq",
    kr:     "37i9dQZEVXbNxXF4SkHj9F",
    ph:     "37i9dQZEVXbMnZEatlMSAQ",
    id:     "37i9dQZEVXbObFQZ3JLcXt",
    sg:     "37i9dQZEVXbK4gjvS1FjPY",
  };

  function parseSpotifyTracks(data: any): any[] {
    const items = data?.tracks?.items || data?.items || [];
    return items.slice(0, 20).map((item: any, idx: number) => {
      const track = item?.track || item;
      if (!track || !track.name) return null;
      const artists = (track.artists || []).map((a: any) => a.name).join(", ");
      const album = track.album?.name || "";
      const artwork = track.album?.images?.[0]?.url || "";
      const previewUrl = track.preview_url || "";
      const spotifyUrl = track.external_urls?.spotify || track.uri || "";
      return {
        id: track.id || String(idx),
        rank: idx + 1,
        title: track.name,
        artist: artists,
        album,
        artworkUrl: artwork,
        spotifyUrl,
        previewUrl,
        duration: track.duration_ms ? Math.round(track.duration_ms / 1000) : 0,
        popularity: track.popularity || 0,
      };
    }).filter(Boolean);
  }

  const spotifyChartCache = new Map<string, { tracks: any[]; ts: number }>();
  const SPOTIFY_TTL = 15 * 60 * 1000; // 15 minutes

  app.get("/api/spotify/charts", async (req, res) => {
    try {
      const country = ((req.query.country as string) || "global").toLowerCase();
      const cacheKey = country;
      const cached = spotifyChartCache.get(cacheKey);
      if (cached && Date.now() - cached.ts < SPOTIFY_TTL) return res.json({ tracks: cached.tracks });

      // Charts powered by Shazam — real trending data by country
      const cUpper = country.toUpperCase();

      function shazamHitToTrack(h: any, idx: number) {
        const t = h?.track || h;
        const title = t.title || t.name || "";
        if (!title) return null;
        const artists = t.subtitle || t.artist?.name || "";
        const album = t.sections?.[0]?.metadata?.find((m: any) => m.title === "Album")?.text || t.album?.name || "";
        const artwork = t.images?.coverart || t.share?.image || "";
        const previewUrl = t.hub?.actions?.find((a: any) => a.type === "uri")?.uri || "";
        const spotifyProvider = t.hub?.providers?.find((p: any) => p.type === "SPOTIFY");
        const spotifyLink = spotifyProvider?.actions?.find((a: any) => a.uri?.includes("spotify"))?.uri || "";
        return { id: t.key || t.id || String(idx), rank: idx + 1, title, artist: artists, album, artworkUrl: artwork, spotifyUrl: spotifyLink, previewUrl, duration: 0, popularity: 0 };
      }

      const listCandidates: string[] = cUpper === "GB" ? ["ip-country-chart-GBR","country-chart-GBR","chart-GBR"]
        : cUpper === "US" ? ["country-chart-USA","ip-country-chart-USA","chart-USA"]
        : cUpper === "IN" ? ["ip-country-chart-IND","country-chart-IND"]
        : cUpper === "AU" ? ["ip-country-chart-AUS","country-chart-AUS"]
        : cUpper === "CA" ? ["ip-country-chart-CAN","country-chart-CAN"]
        : cUpper === "DE" ? ["ip-country-chart-DEU","country-chart-DEU"]
        : cUpper === "FR" ? ["ip-country-chart-FRA","country-chart-FRA"]
        : cUpper === "BR" ? ["ip-country-chart-BRA","country-chart-BRA"]
        : cUpper === "JP" ? ["ip-country-chart-JPN","country-chart-JPN"]
        : cUpper === "KR" ? ["ip-country-chart-KOR","country-chart-KOR"]
        : ["chart-worldwide","ip-country-chart-GBR","country-chart-USA"];

      let tracks: any[] | null = null;

      // Try Shazam country chart list IDs
      for (const listId of listCandidates) {
        try {
          const sr = await fetch(`https://shazam.p.rapidapi.com/charts/track?locale=en-US&pageSize=20&startFrom=0&listId=${listId}`, { headers: SHAZAM_HEADERS });
          if (!sr.ok) continue;
          const rawText = await sr.text();
          if (!rawText || !rawText.trim().startsWith("{")) continue;
          const sd = JSON.parse(rawText);
          const hits = sd?.tracks?.hits || sd?.data || [];
          if (hits.length > 0) {
            tracks = hits.slice(0, 20).map(shazamHitToTrack).filter(Boolean) as any[];
            break;
          }
        } catch { continue; }
      }

      // Fallback: Shazam search-based trending by country
      if (!tracks || tracks.length === 0) {
        const countryTerms: Record<string, string[]> = {
          GB: ["UK top hits 2025","UK chart songs"], US: ["US top hits 2025","Billboard hot 100"],
          IN: ["India top songs 2025","Bollywood hits 2025"], AU: ["Australia top songs 2025"],
          CA: ["Canada top songs 2025"], DE: ["Germany top songs 2025"],
          FR: ["France top songs 2025"], BR: ["Brazil top songs 2025"],
          JP: ["Japan top songs 2025"], KR: ["K-pop hits 2025","Korea top songs"],
          NG: ["Nigeria top songs 2025","Afrobeats hits"], ZA: ["South Africa top songs 2025"],
          MX: ["Mexico top songs 2025"], PH: ["Philippines top songs 2025"],
          ID: ["Indonesia top songs 2025"], SG: ["Singapore top songs 2025"],
        };
        const terms = countryTerms[cUpper] || ["global top hits 2025","world music charts"];
        const fetched: any[] = [];
        for (const term of terms) {
          try {
            const sr = await fetch(`https://shazam.p.rapidapi.com/v2/search?term=${encodeURIComponent(term)}&locale=en-US&offset=0&limit=20`, { headers: SHAZAM_HEADERS });
            if (!sr.ok) continue;
            const txt = await sr.text();
            if (!txt || !txt.trim().startsWith("{")) continue;
            const sd = JSON.parse(txt);
            fetched.push(...(sd?.results?.songs?.data || []));
          } catch {}
        }
        if (fetched.length > 0) {
          const seen = new Set<string>();
          const songs = fetched.filter(s => { if (seen.has(s.id)) return false; seen.add(s.id); return true; });
          tracks = songs.slice(0, 20).map((s: any, idx: number) => {
            const attrs = s.attributes || s;
            const artwork = attrs.artwork?.url?.replace("{w}","300").replace("{h}","300") || "";
            const previewUrl = attrs.previews?.[0]?.url || "";
            const spotifyLink = `https://open.spotify.com/search/${encodeURIComponent((attrs.name || "") + " " + (attrs.artistName || ""))}`;
            return { id: s.id || String(idx), rank: idx + 1, title: attrs.name || "Unknown", artist: attrs.artistName || "", album: attrs.albumName || "", artworkUrl: artwork, spotifyUrl: spotifyLink, previewUrl, duration: 0, popularity: 0 };
          }).filter((t: any) => t.title !== "Unknown");
        }
      }

      if (!tracks || tracks.length === 0) {
        return res.status(503).json({ error: "Charts temporarily unavailable. Please try again in a moment." });
      }

      spotifyChartCache.set(cacheKey, { tracks, ts: Date.now() } as any);
      res.json({ tracks });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.get("/api/spotify/search", async (req, res) => {
    try {
      const q = (req.query.q as string || "").trim();
      if (!q) return res.json({ tracks: [] });
      const url = `https://spotify23.p.rapidapi.com/search/?q=${encodeURIComponent(q)}&type=tracks&offset=0&limit=20&numberOfTopResults=5`;
      const r = await fetch(url, { headers: SPOTIFY_HEADERS });
      if (!r.ok) return res.status(r.status).json({ error: "Search failed" });
      const data = await r.json();
      const raw = data?.tracks?.items || [];
      const tracks = raw.slice(0, 20).map((item: any, idx: number) => {
        const t = item?.data || item;
        const artists = (t.artists?.items || t.artists || []).map((a: any) => a.profile?.name || a.name || "").join(", ");
        const album = t.albumOfTrack?.name || t.album?.name || "";
        const artwork = t.albumOfTrack?.coverArt?.sources?.[0]?.url || t.album?.images?.[0]?.url || "";
        const previewUrl = t.preview?.audio?.url || t.preview_url || "";
        const spotifyUrl = `https://open.spotify.com/track/${t.id || ""}`;
        return {
          id: t.id || String(idx),
          rank: idx + 1,
          title: t.name || "Unknown",
          artist: artists,
          album,
          artworkUrl: artwork,
          spotifyUrl,
          previewUrl,
          duration: t.duration?.totalMilliseconds ? Math.round(t.duration.totalMilliseconds / 1000) : 0,
          popularity: 0,
        };
      }).filter((t: any) => t.title !== "Unknown" || t.artist);
      res.json({ tracks });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.get("/api/spotify/bookmarks", async (_req, res) => {
    try { res.json(await storage.getSpotifyBookmarks()); }
    catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.post("/api/spotify/bookmarks", async (req, res) => {
    try {
      const b = await storage.createSpotifyBookmark(req.body);
      res.status(201).json(b);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });

  app.delete("/api/spotify/bookmarks/:id", async (req, res) => {
    try {
      await storage.deleteSpotifyBookmark(parseInt(req.params.id));
      res.json({ ok: true });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ── Algolia Indexing ── */
  async function reindexAlgolia() {
    const APP_ID    = "47MUK51V9Q";
    const ADMIN_KEY = process.env.ALGOLIA_ADMIN_KEY || "";
    const INDEX     = "Human%20Agency";
    if (!ADMIN_KEY) return { ok: false, error: "No admin key" };

    const headers = {
      "X-Algolia-Application-Id": APP_ID,
      "X-Algolia-API-Key": ADMIN_KEY,
      "Content-Type": "application/json",
    };
    const base = `https://${APP_ID}.algolia.net/1/indexes/${INDEX}`;

    // Gather all content
    const [watchItems, ideas, aiPeople] = await Promise.all([
      storage.getWatchItems(),
      storage.getIdeas(),
      storage.getAiPeople(),
    ]);

    const records: object[] = [];

    // Watch videos
    watchItems.forEach(v => records.push({
      objectID: `watch-${v.id}`,
      type: "Video",
      title: v.title,
      author: v.author || "",
      description: v.desc || "",
      content: v.note || "",
      tag: v.tag || "YouTube",
      url: `/#watch`,
    }));

    // Ideas
    ideas.forEach(idea => records.push({
      objectID: `idea-${idea.id}`,
      type: "Idea",
      title: idea.title,
      description: idea.description || "",
      content: idea.area || "",
      tag: idea.status || "",
      url: `/#ideas`,
    }));

    // AI People
    aiPeople.forEach(p => records.push({
      objectID: `ai-person-${p.id}`,
      type: "AI Expert",
      title: (p as any).name || "",
      description: (p as any).role || "",
      content: (p as any).company || "",
      url: `/#directory`,
    }));

    // Miru tools (static)
    const miruTools = [
      { id: "area",      title: "Area Report",        desc: "Property & local intelligence for any UK area", url: "https://miru.humanagency.co/#report" },
      { id: "company",   title: "Company Intel",       desc: "Research any company — financials, news, rivals", url: "https://miru.humanagency.co/#company" },
      { id: "library",   title: "My Library",          desc: "Upload docs and PDFs and chat with them", url: "https://miru.humanagency.co/#library" },
      { id: "fuel",      title: "Fuel Prices",         desc: "Live UK fuel prices near you", url: "https://miru.humanagency.co/#fuel" },
      { id: "brand",     title: "Brand Intel",         desc: "Brand timeline, rivals and analysis", url: "https://miru.humanagency.co/#brand" },
      { id: "product",   title: "Product Finder",      desc: "Scan or search any product", url: "https://miru.humanagency.co/#scan" },
      { id: "elections", title: "Elections",           desc: "Candidates and polling station finder", url: "https://miru.humanagency.co/#elections" },
      { id: "places",    title: "Interesting Places",  desc: "Cafes, pubs, parks and more nearby", url: "https://miru.humanagency.co/#places" },
    ];
    miruTools.forEach(t => records.push({
      objectID: `miru-${t.id}`,
      type: "Tool",
      title: t.title,
      description: t.desc,
      url: t.url,
    }));

    // Page sections
    const sections = [
      { id: "miru",      title: "Miru",       desc: "AI-powered local intelligence tools for the UK" },
      { id: "news",      title: "News",        desc: "Latest AI and tech news curated by Kagi" },
      { id: "watch",     title: "Inspiration",  desc: "Videos, articles, podcasts and tools worth your time" },
      { id: "tweets",    title: "Tweets",      desc: "Latest tweets from Human Agency" },
      { id: "ideas",     title: "Ideas",       desc: "Ideas being explored and built" },
      { id: "directory", title: "Directory",   desc: "AI people directory" },
      { id: "experts",   title: "AI Experts",  desc: "Leading AI experts and thinkers" },
    ];
    sections.forEach(s => records.push({
      objectID: `section-${s.id}`,
      type: "Section",
      title: s.title,
      description: s.desc,
      url: `/#${s.id}`,
    }));

    // Clear and re-push all records
    await fetch(`${base}/clear`, { method: "POST", headers });
    const batchRes = await fetch(`${base}/batch`, {
      method: "POST",
      headers,
      body: JSON.stringify({ requests: records.map(body => ({ action: "addObject", body })) }),
    });
    const batchData = await batchRes.json();
    return { ok: batchRes.ok, records: records.length, data: batchData };
  }

  app.post("/api/algolia/reindex", async (_req, res) => {
    try {
      const result = await reindexAlgolia();
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/weather", async (_req, res) => {
    try {
      const response = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current=temperature_2m,weather_code&timezone=Europe/London"
      );
      const data = await response.json();
      res.json({
        temperature: data.current.temperature_2m,
        weatherCode: data.current.weather_code,
        time: new Date().toLocaleString("en-GB", { timeZone: "Europe/London" }),
      });
    } catch (error: any) {
      res.status(500).json({ message: "Failed to fetch weather" });
    }
  });

  /* ── BOOKS ── */
  app.get("/api/books", async (_req, res) => {
    try {
      const list = await storage.getBooks();
      res.json(list);
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.post("/api/books/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file uploaded" });
      const { originalname, mimetype, size, buffer } = req.file;
      const ext = originalname.split(".").pop()?.toLowerCase() || "";

      if (!["pdf", "epub"].includes(ext)) {
        return res.status(400).json({ error: "Only PDF and EPUB files are supported" });
      }

      let textContent = "";
      try {
        if (ext === "pdf") {
          textContent = await extractTextFromPdf(buffer);
        } else {
          textContent = extractTextFromEpub(buffer);
        }
      } catch (parseErr: any) {
        return res.status(422).json({ error: `Could not read file: ${parseErr.message}` });
      }

      if (!textContent.trim()) {
        return res.status(422).json({ error: "No readable text found in this file. It may be image-based or DRM-protected." });
      }

      const wordCount = textContent.split(/\s+/).filter(Boolean).length;

      // Extract title/author from filename or use AI
      let title = originalname.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ").trim();
      let author: string | null = null;

      // Try to parse "Author - Title" pattern
      const dashMatch = title.match(/^(.+?)\s*[-–]\s*(.+)$/);
      if (dashMatch) { author = dashMatch[1].trim(); title = dashMatch[2].trim(); }

      const book = await storage.createBook({
        title, author, fileName: originalname, fileType: ext,
        fileSize: size, wordCount, textContent,
      });

      res.json({ ...book, textContent: undefined });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.delete("/api/books/:id", async (req, res) => {
    try {
      await storage.deleteBook(Number(req.params.id));
      res.json({ ok: true });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.get("/api/books/:id/messages", async (req, res) => {
    try {
      const msgs = await storage.getBookMessages(Number(req.params.id));
      res.json(msgs);
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.delete("/api/books/:id/messages", async (req, res) => {
    try {
      await storage.clearBookMessages(Number(req.params.id));
      res.json({ ok: true });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  app.post("/api/books/:id/chat", async (req, res) => {
    try {
      const bookId = Number(req.params.id);
      const { message } = req.body;
      if (!message?.trim()) return res.status(400).json({ error: "Message is required" });

      const book = await storage.getBook(bookId);
      if (!book) return res.status(404).json({ error: "Book not found" });

      const context = findRelevantPassages(book.textContent || "", message);
      const history = await storage.getBookMessages(bookId);

      await storage.createBookMessage(bookId, "user", message);

      const systemPrompt = `You are a thoughtful reading companion for the book "${book.title}"${book.author ? ` by ${book.author}` : ""}. You have access to the book's content below. Answer questions accurately based on the text. If something isn't covered in the provided passages, say so honestly. Be insightful, concise, and engaging.

BOOK CONTENT:
${context}`;

      const chatHistory = history.slice(-10).map(m => ({ role: m.role as "user" | "assistant", content: m.content }));

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        stream: true,
        messages: [
          { role: "system", content: systemPrompt },
          ...chatHistory,
          { role: "user", content: message },
        ],
      });

      let fullResponse = "";
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || "";
        if (text) {
          fullResponse += text;
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      await storage.createBookMessage(bookId, "assistant", fullResponse);
      res.write("data: [DONE]\n\n");
      res.end();
    } catch (e: any) {
      if (!res.headersSent) res.status(500).json({ error: e.message });
    }
  });

  return httpServer;
}
