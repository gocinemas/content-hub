# Human Agency — AI Consultancy Website

## Overview
A premium AI consultancy website targeting SMBs, differentiating on 25 years of IT delivery wisdom. Full-stack Express + React application with PostgreSQL persistence and OpenAI-powered features.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + wouter routing + TanStack Query
- **Backend**: Express.js API on port 5000
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: OpenAI via Replit AI Integrations (env: AI_INTEGRATIONS_OPENAI_API_KEY, AI_INTEGRATIONS_OPENAI_BASE_URL)
- **Schema push**: `npm run db:push`

## Key Pages & Routes
| Page | Route | Purpose |
|------|-------|---------|
| Home | `/` | Landing page with London weather widget, hero, value props, case studies preview |
| Services | `/ai` | Tiered AI service offerings |
| Knowledge Hub | `/ideas` | Filterable courses, articles, use cases, templates |
| Articles | `/newsletter` | Blog articles + AI generation + newsletter subscribe + archives |
| Case Studies | `/case-studies` | Filterable work portfolio |
| Client Portal | `/client-portal` | Placeholder login page (not wired to auth) |
| Onboarding | `/onboarding` | Multi-step lead capture form |
| Shazam | `/shazam` | Music discovery — search and identify songs |
| Spotify Charts | `/spotify` | Top 20 charts by country (powered by Shazam API) |
| Books | `/books` | Upload PDF/EPUB and chat with books using AI |

## API Endpoints
| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/articles` | List all articles |
| GET | `/api/articles/:slug` | Get single article |
| POST | `/api/articles/:id/generate-ai` | Generate AI version of article |
| GET | `/api/case-studies` | List all case studies |
| GET | `/api/knowledge-items` | List knowledge hub items |
| POST | `/api/leads` | Submit onboarding lead |
| POST | `/api/newsletter` | Subscribe to newsletter |
| GET | `/api/search?q=` | Full-text search across all content |
| POST | `/api/chat` | AI chatbot (streaming SSE) |
| GET | `/api/weather` | London weather from Open-Meteo API |

## AI Features
- **AI Chatbot**: Floating chat widget on all pages. Searches site content, answers questions about services, articles, case studies. Captures unanswered queries for intent analysis.
- **AI Article Generation**: Each article has a "Generate AI Version" button that creates a full 800-1200 word article using OpenAI, cached in the database.
- **Intent Capture**: Unanswered chatbot queries are stored in `unanswered_queries` table for analysis.

## Database Tables
- `users` — placeholder auth (varchar UUID PK)
- `leads` — onboarding form submissions (serial PK)
- `articles` — blog articles with optional `ai_content` column (serial PK)
- `case_studies` — portfolio entries with outcomes array (serial PK)
- `knowledge_items` — hub content with kind/tag filters (serial PK)
- `newsletter_subscribers` — email subscriptions (serial PK, unique email)
- `conversations` — chatbot conversations (serial PK)
- `messages` — chatbot messages with role + content (serial PK, FK to conversations)
- `unanswered_queries` — captured user intent when no matching content found (serial PK)

## Design System
- **Fonts**: Playfair Display (serif headings), Plus Jakarta Sans (body)
- **Cards**: rounded-[2rem] to rounded-[3rem], border-border/40
- **CTAs**: rounded-full buttons, bg-foreground text-background
- **Dark sections**: Inverted CTA blocks with bg-foreground text-background
- **Theme**: Light/Dark/System toggle via localStorage

## Key Files
- `shared/schema.ts` — Drizzle schema + Zod insert schemas
- `server/db.ts` — Database connection (Neon serverless)
- `server/storage.ts` — Storage interface + DatabaseStorage implementation
- `server/routes.ts` — Express API routes including AI chat + weather
- `client/src/components/ai-chatbot.tsx` — Floating AI chatbot widget
- `client/src/pages/home.tsx` — TopNav + ThemeToggle + WeatherWidget exports
- `client/src/lib/queryClient.ts` — TanStack Query config + apiRequest helper

## Pricing
No public pricing — bespoke consultation model only.
