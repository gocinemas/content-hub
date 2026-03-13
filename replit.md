# Human Agency — AI Consultancy Website

## Overview
A premium AI consultancy website targeting SMBs, differentiating on 25 years of IT delivery wisdom. Full-stack Express + React application with PostgreSQL persistence.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + wouter routing + TanStack Query
- **Backend**: Express.js API on port 5000
- **Database**: PostgreSQL with Drizzle ORM
- **Schema push**: `npm run db:push`

## Key Pages & Routes
| Page | Route | Purpose |
|------|-------|---------|
| Home | `/` | Landing page with hero, value props, case studies preview |
| Services | `/ai` | Tiered AI service offerings |
| Knowledge Hub | `/ideas` | Filterable courses, articles, use cases, templates |
| Articles | `/newsletter` | Blog articles + newsletter subscribe |
| Case Studies | `/case-studies` | Filterable work portfolio |
| Client Portal | `/client-portal` | Placeholder login page (not wired to auth) |
| Onboarding | `/onboarding` | Multi-step lead capture form |

## API Endpoints
| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/articles` | List all articles |
| GET | `/api/case-studies` | List all case studies |
| GET | `/api/knowledge-items` | List knowledge hub items |
| POST | `/api/leads` | Submit onboarding lead |
| POST | `/api/newsletter` | Subscribe to newsletter |

## Database Tables
- `users` — placeholder auth (varchar UUID PK)
- `leads` — onboarding form submissions (serial PK)
- `articles` — blog articles (serial PK)
- `case_studies` — portfolio entries with outcomes array (serial PK)
- `knowledge_items` — hub content with kind/tag filters (serial PK)
- `newsletter_subscribers` — email subscriptions (serial PK, unique email)

## Design System
- **Fonts**: Playfair Display (serif headings), Plus Jakarta Sans (body)
- **Cards**: rounded-[2rem] to rounded-[3rem], border-border/40
- **CTAs**: rounded-full buttons, bg-foreground text-background
- **Dark sections**: Inverted CTA blocks with bg-foreground text-background
- **Theme**: Light/Dark/System toggle via localStorage

## Key Files
- `shared/schema.ts` — Drizzle schema + Zod insert schemas
- `server/db.ts` — Database connection
- `server/storage.ts` — Storage interface + DatabaseStorage implementation
- `server/routes.ts` — Express API routes
- `client/src/pages/home.tsx` — TopNav + ThemeToggle exports used across pages
- `client/src/lib/queryClient.ts` — TanStack Query config + apiRequest helper

## Pricing
No public pricing — bespoke consultation model only.
