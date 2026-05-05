import {
  type User, type InsertUser,
  type Lead, type InsertLead,
  type Article, type InsertArticle,
  type CaseStudy, type InsertCaseStudy,
  type KnowledgeItem, type InsertKnowledgeItem,
  type InsertNewsletterSubscriber, type NewsletterSubscriber,
  type Newsletter, type InsertNewsletter,
  type Idea, type InsertIdea,
  type AiPerson, type InsertAiPerson,
  type InsertVisitorLocation, type VisitorLocation,
  type WatchItem, type InsertWatchItem,
  type ShazamBookmark, type InsertShazamBookmark,
  type SpotifyBookmark, type InsertSpotifyBookmark,
  type Book, type InsertBook,
  type BookMessage,
  type JargonTerm, type InsertJargonTerm,
  users, leads, articles, caseStudies, knowledgeItems, newsletterSubscribers, newsletters,
  conversations, messages, unansweredQueries, ideas, visitorLocations, aiPeople, watchItems,
  shazamBookmarks, spotifyBookmarks, books, bookMessages, jargonTerms,
} from "@shared/schema";
import { db } from "./db";
import { eq, or, ilike, desc, asc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createLead(lead: InsertLead): Promise<Lead>;
  getLeads(): Promise<Lead[]>;
  updateLeadStatus(id: number, status: string): Promise<Lead>;
  getArticles(): Promise<Article[]>;
  getArticleBySlug(slug: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticleAiContent(id: number, aiContent: string): Promise<Article>;
  getCaseStudies(): Promise<CaseStudy[]>;
  createCaseStudy(cs: InsertCaseStudy): Promise<CaseStudy>;
  getKnowledgeItems(): Promise<KnowledgeItem[]>;
  createKnowledgeItem(item: InsertKnowledgeItem): Promise<KnowledgeItem>;
  getIdeas(): Promise<Idea[]>;
  createIdea(idea: InsertIdea): Promise<Idea>;
  updateIdea(id: number, data: Partial<InsertIdea>): Promise<Idea>;
  deleteIdea(id: number): Promise<void>;
  bulkCreateIdeas(ideas: InsertIdea[]): Promise<Idea[]>;
  getAiPeople(): Promise<AiPerson[]>;
  createAiPerson(person: InsertAiPerson): Promise<AiPerson>;
  updateAiPerson(id: number, data: Partial<InsertAiPerson>): Promise<AiPerson>;
  deleteAiPerson(id: number): Promise<void>;
  subscribeNewsletter(sub: InsertNewsletterSubscriber): Promise<NewsletterSubscriber>;
  search(query: string): Promise<{ articles: Article[]; caseStudies: CaseStudy[]; knowledgeItems: KnowledgeItem[] }>;
  saveUnansweredQuery(query: string): Promise<void>;
  createConversation(title: string): Promise<typeof conversations.$inferSelect>;
  getConversationMessages(conversationId: number): Promise<(typeof messages.$inferSelect)[]>;
  createMessage(conversationId: number, role: string, content: string): Promise<typeof messages.$inferSelect>;
  logVisitor(data: InsertVisitorLocation): Promise<VisitorLocation>;
  getVisitorLocations(): Promise<VisitorLocation[]>;
  hasVisitorToday(ip: string): Promise<boolean>;
  getWatchItems(): Promise<WatchItem[]>;
  createWatchItem(item: InsertWatchItem): Promise<WatchItem>;
  updateWatchItem(id: number, data: Partial<InsertWatchItem>): Promise<WatchItem>;
  deleteWatchItem(id: number): Promise<void>;
  getShazamBookmarks(): Promise<ShazamBookmark[]>;
  createShazamBookmark(item: InsertShazamBookmark): Promise<ShazamBookmark>;
  deleteShazamBookmark(id: number): Promise<void>;
  // Newsletters
  getNewsletters(publishedOnly?: boolean): Promise<Newsletter[]>;
  getNewsletterById(id: number): Promise<Newsletter | undefined>;
  getNewsletterBySlug(slug: string): Promise<Newsletter | undefined>;
  createNewsletter(data: InsertNewsletter): Promise<Newsletter>;
  updateNewsletter(id: number, data: Partial<InsertNewsletter & { publishedAt: Date | null }>): Promise<Newsletter>;
  deleteNewsletter(id: number): Promise<void>;
  getSubscribers(): Promise<NewsletterSubscriber[]>;
  deleteSubscriber(id: number): Promise<void>;
  // Spotify Bookmarks
  getSpotifyBookmarks(): Promise<SpotifyBookmark[]>;
  createSpotifyBookmark(item: InsertSpotifyBookmark): Promise<SpotifyBookmark>;
  deleteSpotifyBookmark(id: number): Promise<void>;
  // Books
  getBooks(): Promise<Omit<Book, "textContent">[]>;
  getBook(id: number): Promise<Book | undefined>;
  createBook(data: InsertBook): Promise<Book>;
  deleteBook(id: number): Promise<void>;
  getBookMessages(bookId: number): Promise<BookMessage[]>;
  createBookMessage(bookId: number, role: string, content: string): Promise<BookMessage>;
  clearBookMessages(bookId: number): Promise<void>;
  // Jargon
  getJargonTerms(): Promise<JargonTerm[]>;
  createJargonTerm(term: InsertJargonTerm): Promise<JargonTerm>;
  updateJargonTerm(id: number, data: Partial<InsertJargonTerm>): Promise<JargonTerm>;
  deleteJargonTerm(id: number): Promise<void>;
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

  async getLeads(): Promise<Lead[]> {
    return db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async updateLeadStatus(id: number, status: string): Promise<Lead> {
    const [updated] = await db.update(leads).set({ status }).where(eq(leads.id, id)).returning();
    return updated;
  }

  async getArticles(): Promise<Article[]> {
    return db.select().from(articles);
  }

  async getArticleBySlug(slug: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.slug, slug));
    return article;
  }

  async createArticle(article: InsertArticle): Promise<Article> {
    const [created] = await db.insert(articles).values(article).returning();
    return created;
  }

  async updateArticleAiContent(id: number, aiContent: string): Promise<Article> {
    const [updated] = await db.update(articles).set({ aiContent }).where(eq(articles.id, id)).returning();
    return updated;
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

  async getIdeas(): Promise<Idea[]> {
    return db.select().from(ideas).orderBy(desc(ideas.createdAt));
  }

  async createIdea(idea: InsertIdea): Promise<Idea> {
    const [created] = await db.insert(ideas).values(idea).returning();
    return created;
  }

  async updateIdea(id: number, data: Partial<InsertIdea>): Promise<Idea> {
    const [updated] = await db.update(ideas).set(data).where(eq(ideas.id, id)).returning();
    return updated;
  }

  async deleteIdea(id: number): Promise<void> {
    await db.delete(ideas).where(eq(ideas.id, id));
  }

  async bulkCreateIdeas(items: InsertIdea[]): Promise<Idea[]> {
    if (items.length === 0) return [];
    return db.insert(ideas).values(items).returning();
  }

  async getAiPeople(): Promise<AiPerson[]> {
    return db.select().from(aiPeople).orderBy(desc(aiPeople.createdAt));
  }

  async createAiPerson(person: InsertAiPerson): Promise<AiPerson> {
    const [created] = await db.insert(aiPeople).values(person).returning();
    return created;
  }

  async updateAiPerson(id: number, data: Partial<InsertAiPerson>): Promise<AiPerson> {
    const [updated] = await db.update(aiPeople).set(data).where(eq(aiPeople.id, id)).returning();
    return updated;
  }

  async deleteAiPerson(id: number): Promise<void> {
    await db.delete(aiPeople).where(eq(aiPeople.id, id));
  }

  async subscribeNewsletter(sub: InsertNewsletterSubscriber): Promise<NewsletterSubscriber> {
    const [created] = await db.insert(newsletterSubscribers).values(sub).returning();
    return created;
  }

  async search(query: string): Promise<{ articles: Article[]; caseStudies: CaseStudy[]; knowledgeItems: KnowledgeItem[] }> {
    const pattern = `%${query}%`;
    const [arts, cases, knowledge] = await Promise.all([
      db.select().from(articles).where(or(ilike(articles.title, pattern), ilike(articles.excerpt, pattern))),
      db.select().from(caseStudies).where(or(ilike(caseStudies.title, pattern), ilike(caseStudies.summary, pattern))),
      db.select().from(knowledgeItems).where(or(ilike(knowledgeItems.title, pattern), ilike(knowledgeItems.note, pattern))),
    ]);
    return { articles: arts, caseStudies: cases, knowledgeItems: knowledge };
  }

  async saveUnansweredQuery(query: string): Promise<void> {
    await db.insert(unansweredQueries).values({ query });
  }

  async createConversation(title: string): Promise<typeof conversations.$inferSelect> {
    const [conv] = await db.insert(conversations).values({ title }).returning();
    return conv;
  }

  async getConversationMessages(conversationId: number): Promise<(typeof messages.$inferSelect)[]> {
    return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  }

  async createMessage(conversationId: number, role: string, content: string): Promise<typeof messages.$inferSelect> {
    const [msg] = await db.insert(messages).values({ conversationId, role, content }).returning();
    return msg;
  }

  async logVisitor(data: InsertVisitorLocation): Promise<VisitorLocation> {
    const [v] = await db.insert(visitorLocations).values(data).returning();
    return v;
  }

  async getVisitorLocations(): Promise<VisitorLocation[]> {
    return db.select().from(visitorLocations).orderBy(desc(visitorLocations.visitedAt));
  }

  async hasVisitorToday(ip: string): Promise<boolean> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rows = await db.select().from(visitorLocations)
      .where(eq(visitorLocations.ip, ip));
    return rows.some(r => r.visitedAt && new Date(r.visitedAt) >= today);
  }

  async getWatchItems(): Promise<WatchItem[]> {
    return db.select().from(watchItems).orderBy(watchItems.sortOrder, watchItems.createdAt);
  }

  async createWatchItem(item: InsertWatchItem): Promise<WatchItem> {
    const [created] = await db.insert(watchItems).values(item).returning();
    return created;
  }

  async updateWatchItem(id: number, data: Partial<InsertWatchItem>): Promise<WatchItem> {
    const [updated] = await db.update(watchItems).set(data).where(eq(watchItems.id, id)).returning();
    return updated;
  }

  async deleteWatchItem(id: number): Promise<void> {
    await db.delete(watchItems).where(eq(watchItems.id, id));
  }

  async getShazamBookmarks(): Promise<ShazamBookmark[]> {
    return db.select().from(shazamBookmarks).orderBy(desc(shazamBookmarks.identifiedAt));
  }

  async createShazamBookmark(item: InsertShazamBookmark): Promise<ShazamBookmark> {
    const [created] = await db.insert(shazamBookmarks).values(item).returning();
    return created;
  }

  async deleteShazamBookmark(id: number): Promise<void> {
    await db.delete(shazamBookmarks).where(eq(shazamBookmarks.id, id));
  }

  async getNewsletters(publishedOnly = false): Promise<Newsletter[]> {
    const q = db.select().from(newsletters).orderBy(desc(newsletters.createdAt));
    if (publishedOnly) {
      return (await q).filter(n => n.status === "published");
    }
    return q;
  }

  async getNewsletterById(id: number): Promise<Newsletter | undefined> {
    const [n] = await db.select().from(newsletters).where(eq(newsletters.id, id));
    return n;
  }

  async getNewsletterBySlug(slug: string): Promise<Newsletter | undefined> {
    const [n] = await db.select().from(newsletters).where(eq(newsletters.slug, slug));
    return n;
  }

  async createNewsletter(data: InsertNewsletter): Promise<Newsletter> {
    const [n] = await db.insert(newsletters).values(data).returning();
    return n;
  }

  async updateNewsletter(id: number, data: Partial<InsertNewsletter & { publishedAt: Date | null }>): Promise<Newsletter> {
    const [n] = await db.update(newsletters).set(data as any).where(eq(newsletters.id, id)).returning();
    return n;
  }

  async deleteNewsletter(id: number): Promise<void> {
    await db.delete(newsletters).where(eq(newsletters.id, id));
  }

  async getSubscribers(): Promise<NewsletterSubscriber[]> {
    return db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt));
  }

  async deleteSubscriber(id: number): Promise<void> {
    await db.delete(newsletterSubscribers).where(eq(newsletterSubscribers.id, id));
  }

  async getSpotifyBookmarks(): Promise<SpotifyBookmark[]> {
    return db.select().from(spotifyBookmarks).orderBy(desc(spotifyBookmarks.savedAt));
  }

  async createSpotifyBookmark(item: InsertSpotifyBookmark): Promise<SpotifyBookmark> {
    const [b] = await db.insert(spotifyBookmarks).values(item).returning();
    return b;
  }

  async deleteSpotifyBookmark(id: number): Promise<void> {
    await db.delete(spotifyBookmarks).where(eq(spotifyBookmarks.id, id));
  }

  async getBooks(): Promise<Omit<Book, "textContent">[]> {
    const rows = await db.select({
      id: books.id, title: books.title, author: books.author,
      fileName: books.fileName, fileType: books.fileType,
      fileSize: books.fileSize, wordCount: books.wordCount, uploadedAt: books.uploadedAt,
    }).from(books).orderBy(desc(books.uploadedAt));
    return rows;
  }

  async getBook(id: number): Promise<Book | undefined> {
    const [b] = await db.select().from(books).where(eq(books.id, id));
    return b;
  }

  async createBook(data: InsertBook): Promise<Book> {
    const [b] = await db.insert(books).values(data).returning();
    return b;
  }

  async deleteBook(id: number): Promise<void> {
    await db.delete(books).where(eq(books.id, id));
  }

  async getBookMessages(bookId: number): Promise<BookMessage[]> {
    return db.select().from(bookMessages)
      .where(eq(bookMessages.bookId, bookId))
      .orderBy(bookMessages.createdAt);
  }

  async createBookMessage(bookId: number, role: string, content: string): Promise<BookMessage> {
    const [m] = await db.insert(bookMessages).values({ bookId, role, content }).returning();
    return m;
  }

  async clearBookMessages(bookId: number): Promise<void> {
    await db.delete(bookMessages).where(eq(bookMessages.bookId, bookId));
  }

  async getJargonTerms(): Promise<JargonTerm[]> {
    return db.select().from(jargonTerms).orderBy(asc(jargonTerms.term));
  }

  async createJargonTerm(term: InsertJargonTerm): Promise<JargonTerm> {
    const [created] = await db.insert(jargonTerms).values(term).returning();
    return created;
  }

  async updateJargonTerm(id: number, data: Partial<InsertJargonTerm>): Promise<JargonTerm> {
    const [updated] = await db.update(jargonTerms).set(data).where(eq(jargonTerms.id, id)).returning();
    return updated;
  }

  async deleteJargonTerm(id: number): Promise<void> {
    await db.delete(jargonTerms).where(eq(jargonTerms.id, id));
  }
}

export const storage = new DatabaseStorage();
