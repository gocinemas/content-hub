import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  company: text("company"),
  role: text("role"),
  currentIT: text("current_it"),
  biggestChallenge: text("biggest_challenge"),
  timeline: text("timeline"),
  status: text("status").default("new"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, createdAt: true });
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  content: text("content"),
  aiContent: text("ai_content"),
  month: text("month").notNull(),
  slug: text("slug").notNull().unique(),
});

export const insertArticleSchema = createInsertSchema(articles).omit({ id: true });
export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type Article = typeof articles.$inferSelect;

export const caseStudies = pgTable("case_studies", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  sector: text("sector").notNull(),
  summary: text("summary").notNull(),
  outcomes: text("outcomes").array().notNull(),
  year: text("year").notNull(),
});

export const insertCaseStudySchema = createInsertSchema(caseStudies).omit({ id: true });
export type InsertCaseStudy = z.infer<typeof insertCaseStudySchema>;
export type CaseStudy = typeof caseStudies.$inferSelect;

export const knowledgeItems = pgTable("knowledge_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  kind: text("kind").notNull(),
  note: text("note").notNull(),
  tag: text("tag").notNull(),
});

export const insertKnowledgeItemSchema = createInsertSchema(knowledgeItems).omit({ id: true });
export type InsertKnowledgeItem = z.infer<typeof insertKnowledgeItemSchema>;
export type KnowledgeItem = typeof knowledgeItems.$inferSelect;

export const ideas = pgTable("ideas", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  area: text("area"),
  type: text("type").default("Idea"),
  status: text("status").default("Exploring"),
  source: text("source").default("manual"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertIdeaSchema = createInsertSchema(ideas).omit({ id: true, createdAt: true });
export type InsertIdea = z.infer<typeof insertIdeaSchema>;
export type Idea = typeof ideas.$inferSelect;

export const aiPeople = pgTable("ai_people", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  company: text("company"),
  specialism: text("specialism"),
  location: text("location"),
  linkedin: text("linkedin"),
  twitter: text("twitter"),
  email: text("email"),
  notes: text("notes"),
  tags: text("tags").array(),
  featured: text("featured").default("no"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAiPersonSchema = createInsertSchema(aiPeople).omit({ id: true, createdAt: true });
export type InsertAiPerson = z.infer<typeof insertAiPersonSchema>;
export type AiPerson = typeof aiPeople.$inferSelect;

export const watchItems = pgTable("watch_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author"),
  desc: text("desc"),
  url: text("url").notNull(),
  videoId: text("video_id"),
  tag: text("tag").default("YouTube"),
  note: text("note"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWatchItemSchema = createInsertSchema(watchItems).omit({ id: true, createdAt: true });
export type InsertWatchItem = z.infer<typeof insertWatchItemSchema>;
export type WatchItem = typeof watchItems.$inferSelect;

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const newsletters = pgTable("newsletters", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  subject: text("subject").notNull(),
  previewText: text("preview_text"),
  content: text("content").notNull().default(""),
  status: text("status").default("draft"), // draft | published
  issueNumber: integer("issue_number"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNewsletterSubscriberSchema = createInsertSchema(newsletterSubscribers).omit({ id: true, createdAt: true });
export type InsertNewsletterSubscriber = z.infer<typeof insertNewsletterSubscriberSchema>;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;

export const insertNewsletterSchema = createInsertSchema(newsletters).omit({ id: true, createdAt: true, publishedAt: true });
export type InsertNewsletter = z.infer<typeof insertNewsletterSchema>;
export type Newsletter = typeof newsletters.$inferSelect;

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const unansweredQueries = pgTable("unanswered_queries", {
  id: serial("id").primaryKey(),
  query: text("query").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUnansweredQuerySchema = createInsertSchema(unansweredQueries).omit({ id: true, createdAt: true });
export type InsertUnansweredQuery = z.infer<typeof insertUnansweredQuerySchema>;
export type UnansweredQuery = typeof unansweredQueries.$inferSelect;

export const visitorLocations = pgTable("visitor_locations", {
  id: serial("id").primaryKey(),
  ip: text("ip").notNull(),
  country: text("country"),
  countryCode: text("country_code"),
  city: text("city"),
  lat: text("lat"),
  lng: text("lng"),
  visitedAt: timestamp("visited_at").defaultNow(),
});

export const insertVisitorLocationSchema = createInsertSchema(visitorLocations).omit({ id: true, visitedAt: true });
export type InsertVisitorLocation = z.infer<typeof insertVisitorLocationSchema>;
export type VisitorLocation = typeof visitorLocations.$inferSelect;

export const spotifyBookmarks = pgTable("spotify_bookmarks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  album: text("album"),
  artworkUrl: text("artwork_url"),
  spotifyUrl: text("spotify_url"),
  previewUrl: text("preview_url"),
  spotifyId: text("spotify_id"),
  country: text("country"),
  savedAt: timestamp("saved_at").defaultNow(),
});

export const insertSpotifyBookmarkSchema = createInsertSchema(spotifyBookmarks).omit({ id: true, savedAt: true });
export type InsertSpotifyBookmark = z.infer<typeof insertSpotifyBookmarkSchema>;
export type SpotifyBookmark = typeof spotifyBookmarks.$inferSelect;

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author"),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size"),
  wordCount: integer("word_count"),
  textContent: text("text_content"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const insertBookSchema = createInsertSchema(books).omit({ id: true, uploadedAt: true });
export type InsertBook = z.infer<typeof insertBookSchema>;
export type Book = typeof books.$inferSelect;

export const bookMessages = pgTable("book_messages", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull().references(() => books.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBookMessageSchema = createInsertSchema(bookMessages).omit({ id: true, createdAt: true });
export type InsertBookMessage = z.infer<typeof insertBookMessageSchema>;
export type BookMessage = typeof bookMessages.$inferSelect;

export const shazamBookmarks = pgTable("shazam_bookmarks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  album: text("album"),
  artworkUrl: text("artwork_url"),
  musicUrl: text("music_url"),
  previewUrl: text("preview_url"),
  genre: text("genre"),
  shazamId: text("shazam_id"),
  identifiedAt: timestamp("identified_at").defaultNow(),
});

export const insertShazamBookmarkSchema = createInsertSchema(shazamBookmarks).omit({ id: true, identifiedAt: true });
export type InsertShazamBookmark = z.infer<typeof insertShazamBookmarkSchema>;
export type ShazamBookmark = typeof shazamBookmarks.$inferSelect;

export const jargonTerms = pgTable("jargon_terms", {
  id: serial("id").primaryKey(),
  term: text("term").notNull(),
  definition: text("definition").notNull(),
  category: text("category"),   // e.g. "Model", "Technique", "Company", "Framework"
  aliases: text("aliases"),     // comma-separated alternative names, e.g. "GPT-4,o1"
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertJargonTermSchema = createInsertSchema(jargonTerms).omit({ id: true, createdAt: true });
export type InsertJargonTerm = z.infer<typeof insertJargonTermSchema>;
export type JargonTerm = typeof jargonTerms.$inferSelect;
