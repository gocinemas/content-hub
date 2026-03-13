import {
  type User, type InsertUser,
  type Lead, type InsertLead,
  type Article, type InsertArticle,
  type CaseStudy, type InsertCaseStudy,
  type KnowledgeItem, type InsertKnowledgeItem,
  type InsertNewsletterSubscriber, type NewsletterSubscriber,
  users, leads, articles, caseStudies, knowledgeItems, newsletterSubscribers,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createLead(lead: InsertLead): Promise<Lead>;
  getArticles(): Promise<Article[]>;
  createArticle(article: InsertArticle): Promise<Article>;
  getCaseStudies(): Promise<CaseStudy[]>;
  createCaseStudy(cs: InsertCaseStudy): Promise<CaseStudy>;
  getKnowledgeItems(): Promise<KnowledgeItem[]>;
  createKnowledgeItem(item: InsertKnowledgeItem): Promise<KnowledgeItem>;
  subscribeNewsletter(sub: InsertNewsletterSubscriber): Promise<NewsletterSubscriber>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const [created] = await db.insert(leads).values(lead).returning();
    return created;
  }

  async getArticles(): Promise<Article[]> {
    return db.select().from(articles);
  }

  async createArticle(article: InsertArticle): Promise<Article> {
    const [created] = await db.insert(articles).values(article).returning();
    return created;
  }

  async getCaseStudies(): Promise<CaseStudy[]> {
    return db.select().from(caseStudies);
  }

  async createCaseStudy(cs: InsertCaseStudy): Promise<CaseStudy> {
    const [created] = await db.insert(caseStudies).values(cs).returning();
    return created;
  }

  async getKnowledgeItems(): Promise<KnowledgeItem[]> {
    return db.select().from(knowledgeItems);
  }

  async createKnowledgeItem(item: InsertKnowledgeItem): Promise<KnowledgeItem> {
    const [created] = await db.insert(knowledgeItems).values(item).returning();
    return created;
  }

  async subscribeNewsletter(sub: InsertNewsletterSubscriber): Promise<NewsletterSubscriber> {
    const [created] = await db.insert(newsletterSubscribers).values(sub).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
