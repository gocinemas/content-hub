import { useMemo, useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ExternalLink,
  FileText,
  Filter,
  MessageSquare,
  PlayCircle,
  Search,
  Moon,
  Sun,
  Laptop,
  X,
  Send,
  User,
  Bot,
  Sparkles,
  Bell,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

const brand = {
  name: "Human Agency",
  tagline: "Newsletter + AI Agency",
  bio: "A minimal home for essays, case studies, services, and the artifacts behind the work.",
};

type Artifact = {
  id: string;
  title: string;
  kind: "doc" | "repo" | "template" | "deck" | "tool";
  href: string;
  note: string;
  tag: string;
};

type CaseStudy = {
  id: string;
  title: string;
  sector: string;
  summary: string;
  outcomes: string[];
  year: string;
};

type Video = {
  id: string;
  title: string;
  kind: "interview" | "self-produced";
  duration: string;
  topic: string;
};

const artifacts: Artifact[] = [
  {
    id: "a1",
    title: "Discovery Call Script",
    kind: "doc",
    href: "#",
    note: "A lightweight script that keeps calls crisp and outcome-driven.",
    tag: "agency",
  },
  {
    id: "a2",
    title: "AI Workflow Canvas",
    kind: "template",
    href: "#",
    note: "Map a process, identify bottlenecks, and choose automation points.",
    tag: "ops",
  },
  {
    id: "a3",
    title: "Case Study Outline",
    kind: "deck",
    href: "#",
    note: "A format that makes results legible (problem → approach → impact).",
    tag: "writing",
  },
  {
    id: "a4",
    title: "Prompt Library (v1)",
    kind: "tool",
    href: "#",
    note: "Reusable prompts for research, drafting, and analysis.",
    tag: "ai",
  },
  {
    id: "l1",
    title: "Vercel Deployment Guide",
    kind: "doc",
    href: "https://vercel.com/docs",
    note: "Official documentation for deploying modern web apps.",
    tag: "dev",
  },
  {
    id: "l2",
    title: "Tailwind CSS Ref",
    kind: "doc",
    href: "https://tailwindcss.com/docs",
    note: "The complete guide to utility-first CSS.",
    tag: "design",
  },
  {
    id: "l3",
    title: "Lucide Icon Library",
    kind: "tool",
    href: "https://lucide.dev/icons",
    note: "Searchable vector icons for clean UI design.",
    tag: "design",
  },
];

const newsletterIssues = [
  {
    week: "Week 06, 2026",
    title: "The Human Element in AI Ops",
    blurb: "Why automation fails without clear human-in-the-loop checkpoints.",
    tags: ["AI", "Strategy"],
  },
  {
    week: "Week 05, 2026",
    title: "Building a Searchable Artifact Hub",
    blurb: "How to organize your digital brain for maximum retrieval speed.",
    tags: ["Productivity", "Ops"],
  },
  {
    week: "Week 04, 2026",
    title: "Minimalism in Agency Design",
    blurb: "Lessons from udara.io on creating premium, calm interfaces.",
    tags: ["Design", "Agency"],
  },
];

const caseStudies: CaseStudy[] = [
  {
    id: "cs1",
    title: "Support Triage Copilot",
    sector: "SaaS",
    summary:
      "Reduced first-response time by routing and drafting replies with human-in-the-loop review.",
    outcomes: ["↓31% first response time", "↓18% backlog", "↑Consistency"],
    year: "2025",
  },
  {
    id: "cs2",
    title: "Knowledge Base Search Refresh",
    sector: "Healthcare",
    summary:
      "Rebuilt internal search and content taxonomy for faster retrieval and better onboarding.",
    outcomes: ["↑2.3x article find-rate", "↓19% duplicated tickets"],
    year: "2024",
  },
  {
    id: "cs3",
    title: "Proposal → SOW Generator",
    sector: "Professional Services",
    summary:
      "A structured drafting system that turns calls into a scoped plan with clear assumptions.",
    outcomes: ["↓Hours per proposal", "↑Scope clarity"],
    year: "2025",
  },
];

const videos: Video[] = [
  {
    id: "v1",
    title: "Interview: AI in Operations",
    kind: "interview",
    duration: "18m",
    topic: "Ops",
  },
  {
    id: "v2",
    title: "Self-produced: My research workflow",
    kind: "self-produced",
    duration: "9m",
    topic: "Writing",
  },
  {
    id: "v3",
    title: "Interview: Practical evals",
    kind: "interview",
    duration: "22m",
    topic: "AI",
  },
];

const services = [
  {
    id: "s1",
    title: "AI Strategy Sprint",
    desc: "2 weeks. Identify the best automation / copilots, design the rollout, and define success metrics.",
    bullets: ["Workflow mapping", "Tooling shortlist", "ROI + risk notes"],
  },
  {
    id: "s2",
    title: "Agency Build",
    desc: "4–6 weeks. Ship one high-leverage internal tool (search, drafting, triage, or analytics).",
    bullets: ["Prototype → pilot", "Human-in-the-loop", "Team handoff"],
  },
  {
    id: "s3",
    title: "Newsletter Sponsorships",
    desc: "Tasteful placements for tools I actually use. Audience: builders, operators, founders.",
    bullets: ["One slot / issue", "Clear CTA", "Simple reporting"],
  },
];

function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">(() => {
    return (localStorage.getItem("theme") as "light" | "dark" | "system") || "system";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }

    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="flex items-center gap-1 rounded-full border bg-muted/50 p-1" data-testid="theme-toggle">
      <Button
        variant={theme === "light" ? "secondary" : "ghost"}
        size="icon"
        className="h-7 w-7 rounded-full"
        onClick={() => setTheme("light")}
        data-testid="button-theme-light"
      >
        <Sun className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant={theme === "system" ? "secondary" : "ghost"}
        size="icon"
        className="h-7 w-7 rounded-full"
        onClick={() => setTheme("system")}
        data-testid="button-theme-system"
      >
        <Laptop className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant={theme === "dark" ? "secondary" : "ghost"}
        size="icon"
        className="h-7 w-7 rounded-full"
        onClick={() => setTheme("dark")}
        data-testid="button-theme-dark"
      >
        <Moon className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

function CommandMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-full justify-start rounded-[0.5rem] bg-background text-sm font-normal text-muted-foreground shadow-none sm:pr-12 md:w-40 lg:w-64"
        onClick={() => setOpen(true)}
        data-testid="button-command-k"
      >
        <Search className="mr-2 h-4 w-4" />
        <span className="hidden lg:inline-flex">Search...</span>
        <span className="inline-flex lg:hidden">Search...</span>
        <kbd className="pointer-events-none absolute right-[0.3rem] top-[0.3rem] hidden h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Sections">
            <CommandItem onSelect={() => runCommand(() => scrollTo("newsletter"))}>
              <BookOpen className="mr-2 h-4 w-4" />
              <span>Newsletter</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => scrollTo("agency"))}>
              <Briefcase className="mr-2 h-4 w-4" />
              <span>AI Agency</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => scrollTo("artifacts"))}>
              <FileText className="mr-2 h-4 w-4" />
              <span>Artifacts</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Artifacts">
            {artifacts.map((a) => (
              <CommandItem key={a.id} onSelect={() => runCommand(() => console.log(a.title))}>
                <FileText className="mr-2 h-4 w-4" />
                <span>{a.title}</span>
                <Badge variant="outline" className="ml-auto text-[10px]">
                  {a.kind}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center rounded-full border bg-card px-2.5 py-1 text-xs text-muted-foreground"
      data-testid="badge-pill"
    >
      {children}
    </span>
  );
}

function LoginModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border bg-card p-8 shadow-2xl"
          >
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-4"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
            <div className="mb-8 text-center">
              <h2 className="font-serif text-3xl tracking-tight">Client Login</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Access your project dashboard, shared artifacts, and billing.
              </p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Email</label>
                <Input type="email" placeholder="client@company.com" className="bg-muted/50" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Password</label>
                <Input type="password" placeholder="••••••••" className="bg-muted/50" />
              </div>
              <Button className="w-full" onClick={onClose}>
                Sign In
              </Button>
            </div>
            <div className="mt-6 text-center text-xs text-muted-foreground">
              New client? <a href="#contact" onClick={onClose} className="text-primary underline-fx">Get in touch</a> to start a project.
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function TopNav() {
  const [location] = useLocation();
  const [showLogin, setShowLogin] = useState(false);

  const items = [
    { href: "/", label: "Home" },
    { href: "/ai", label: "AI" },
    { href: "/newsletter", label: "Newsletter" },
    { href: "/ideas", label: "Ideas" },
    { href: "/artifacts", label: "Artifacts" },
  ];

  return (
    <div className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" data-testid="link-home" className="group inline-flex items-center gap-2">
          <span className="font-serif text-lg tracking-tight" data-testid="text-brand">
            {brand.name}
          </span>
          <span
            className="hidden text-sm text-muted-foreground sm:inline"
            data-testid="text-tagline"
          >
            {brand.tagline}
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <nav className="hidden items-center gap-4 md:flex" data-testid="nav-primary">
            {items.map((it) => {
              const active = location === it.href;
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  data-testid={`link-nav-${it.label.toLowerCase().replace(" ", "-")}`}
                  className={
                    "underline-fx text-sm text-muted-foreground hover:text-foreground" +
                    (active ? " text-foreground" : "")
                  }
                >
                  {it.label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden h-4 w-[1px] bg-border md:block" />
          <CommandMenu />
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-2" data-testid="actions-top">
          <Button
            variant="ghost"
            size="sm"
            className="hidden sm:flex"
            onClick={() => setShowLogin(true)}
            data-testid="button-login"
          >
            Login
          </Button>
          <Button
            size="sm"
            data-testid="button-contact"
            onClick={() => {
              const el = document.getElementById("contact");
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            Contact
          </Button>
        </div>
      </div>
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
    </div>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-14 sm:pt-18" data-testid="section-hero">
      <div className="grid items-end gap-10 lg:grid-cols-12">
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="mb-4 flex flex-wrap gap-2" data-testid="row-hero-pills">
            <Pill>Weekly newsletter</Pill>
            <Pill>AI agency services</Pill>
            <Pill>Case studies by sector</Pill>
            <Pill>Artifacts + links</Pill>
          </div>
          <h1
          className="font-serif text-6xl tracking-tighter sm:text-8xl"
          data-testid="text-hero-title"
        >
          A calm home for
          <span className="block mt-4">writing + shipped work.</span>
        </h1>
        <p
          className="mt-12 max-w-xl text-xl text-muted-foreground/30 leading-relaxed font-light italic"
          data-testid="text-hero-subtitle"
        >
          {brand.bio} Browse by sector, save artifacts, and (soon) chat with articles.
        </p>
          <div className="mt-6 flex flex-wrap gap-2" data-testid="row-hero-cta">
            <Button
              className="gap-2"
              data-testid="button-view-articles"
              onClick={() => {
                const el = document.getElementById("newsletter");
                el?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              Browse newsletter <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              data-testid="button-view-services"
              onClick={() => {
                const el = document.getElementById("agency");
                el?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              AI agency services <Briefcase className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>

        <motion.div
          className="lg:col-span-5"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05, ease: "easeOut" }}
        >
          <Card
            className="grain overflow-hidden border bg-card/70 p-5 shadow-sm"
            data-testid="card-hero"
          >
            <div
              className="flex items-start justify-between gap-4"
              data-testid="row-hero-card-top"
            >
              <div>
                <div className="text-xs text-muted-foreground" data-testid="text-hero-card-label">
                  Now shipping
                </div>
                <div className="mt-1 font-medium" data-testid="text-hero-card-title">
                  Article chat (prototype)
                </div>
              </div>
              <Badge variant="secondary" data-testid="badge-hero-card">
                Mock
              </Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground" data-testid="text-hero-card-desc">
              In this prototype, chats are local (no API). In a full app we’d connect your
              real articles and an AI model.
            </p>
            <Separator className="my-4" />
            <div className="grid gap-3" data-testid="grid-hero-card-actions">
              <div className="flex items-center gap-2 text-sm" data-testid="row-hero-card-item-1">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <span>Ask questions about any article.</span>
              </div>
              <div className="flex items-center gap-2 text-sm" data-testid="row-hero-card-item-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span>Filter case studies by sector.</span>
              </div>
              <div className="flex items-center gap-2 text-sm" data-testid="row-hero-card-item-3">
                <Search className="h-4 w-4 text-muted-foreground" />
                <span>Search your artifact library.</span>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string;
  title: string;
  desc: string;
}) {
  return (
    <div
      className="mb-16 max-w-2xl"
      data-testid={`heading-${eyebrow.toLowerCase().replaceAll(" ", "-")}`}
    >
      <div
        className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/40"
        data-testid={`text-eyebrow-${eyebrow.toLowerCase().replaceAll(" ", "-")}`}
      >
        {eyebrow}
      </div>
      <h2
        className="mt-4 font-serif text-4xl tracking-tight"
        data-testid={`text-section-title-${eyebrow.toLowerCase().replaceAll(" ", "-")}`}
      >
        {title}
      </h2>
      <p
        className="mt-4 text-lg text-muted-foreground/60 leading-relaxed"
        data-testid={`text-section-desc-${eyebrow.toLowerCase().replaceAll(" ", "-")}`}
      >
        {desc}
      </p>
    </div>
  );
}

const advisorRoles = [
  {
    product: "Vercel",
    role: "Product Advisor",
    desc: "Advising on DX and frontend infrastructure scaling.",
    link: "#",
  },
  {
    product: "Linear",
    role: "Strategic Advisor",
    desc: "Helping refine product velocity and team workflows.",
    link: "#",
  },
];

function NewsletterSection() {
  return (
    <section
      id="newsletter"
      className="mx-auto max-w-6xl px-4 pt-48"
      data-testid="section-newsletter"
    >
      <SectionHeading
        eyebrow="Newsletter"
        title="Field reports by the week"
        desc="A chronological log of research, builds, and mental models."
      />

      <div className="mb-32 flex flex-col gap-10 sm:flex-row sm:items-center sm:justify-between border-b border-border/40 pb-16">
        <p className="text-base text-muted-foreground/40 italic">Join 2,000+ readers getting weekly insights.</p>
        <div className="flex w-full sm:w-auto gap-6">
          <input
            type="email"
            placeholder="email@example.com"
            className="h-12 w-full sm:w-80 rounded-none border-b border-border/40 bg-transparent px-0 text-base outline-none transition-colors focus:border-primary placeholder:text-muted-foreground/20"
          />
          <button className="underline-fx text-xs font-medium uppercase tracking-[0.3em] text-foreground/80">Subscribe</button>
        </div>
      </div>

      <div className="space-y-px border-b border-border/40" data-testid="grid-newsletter">
        {newsletterIssues.map((it, idx) => (
          <div
            key={idx}
            className="group flex flex-col gap-10 py-20 transition-colors hover:bg-muted/10 md:flex-row md:items-start md:gap-32 md:px-12"
            data-testid={`card-newsletter-${idx}`}
          >
            <div className="shrink-0 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/20 md:w-40 md:pt-2">
              {it.week}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-baseline gap-6">
                <h3 className="font-serif text-3xl group-hover:text-primary transition-colors leading-none">
                  {it.title}
                </h3>
                <div className="flex gap-4">
                  {it.tags.map((t) => (
                    <span key={t} className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground/10">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground/40 font-light">
                {it.blurb}
              </p>
              <div className="mt-12 flex items-center gap-16">
                <button className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/60 hover:text-foreground transition-colors" data-testid={`button-read-${idx}`}>
                  Read issue
                </button>
                <button
                  className="text-[10px] font-medium uppercase tracking-[0.3em] text-muted-foreground/20 hover:text-foreground transition-colors"
                  data-testid={`button-chat-${idx}`}
                  onClick={() => {
                    const el = document.getElementById("article-chat");
                    el?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  Chat with context
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function AdvisorSection() {
  return (
    <section id="advisor" className="mx-auto max-w-6xl px-4 pt-48 pb-24" data-testid="section-advisor">
      <SectionHeading
        eyebrow="Advisory"
        title="Portfolio & Partnerships"
        desc="Helping teams bridge the gap between product strategy and engineering. I actively advise and recommend these platforms."
      />
      <div className="grid gap-20 md:grid-cols-2">
        {advisorRoles.map((role) => (
          <div key={role.product} className="group border-l border-border/20 pl-10 transition-colors hover:border-primary/40">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-4xl tracking-tight italic">{role.product}</h3>
              <ExternalLink className="h-4 w-4 text-muted-foreground/10 group-hover:text-primary transition-colors" />
            </div>
            <div className="mt-4 font-mono text-[9px] uppercase tracking-[0.3em] text-primary/40">
              {role.role}
            </div>
            <p className="mt-8 text-lg leading-relaxed text-muted-foreground/40 font-light italic">
              {role.desc}
            </p>
            <div className="mt-8">
              <button className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/60 hover:text-foreground transition-colors">
                Explore {role.product}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function AgencySection() {
  return (
    <section id="agency" className="mx-auto max-w-6xl px-4 pt-48" data-testid="section-agency">
      <SectionHeading
        eyebrow="AI Agency"
        title="Services, packaged"
        desc="A small set of offers designed to produce clear outcomes fast."
      />

      <div className="grid gap-20 lg:grid-cols-3" data-testid="grid-services">
        {services.map((s) => (
          <div key={s.id} className="group" data-testid={`card-service-${s.id}`}>
            <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/20">
              Service
            </div>
            <h3 className="mt-6 font-serif text-3xl tracking-tight">
              {s.title}
            </h3>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground/40 font-light">
              {s.desc}
            </p>
            <ul className="mt-10 space-y-4" data-testid={`list-service-bullets-${s.id}`}>
              {s.bullets.map((b) => (
                <li key={b} className="flex items-start gap-4 text-sm" data-testid={`item-service-${s.id}-${b}`}>
                  <span className="mt-2 h-0.5 w-3 shrink-0 bg-primary/20" />
                  <span className="text-muted-foreground/60 font-light leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-16 flex items-center gap-10">
              <button className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/80" data-testid={`button-book-${s.id}`}>
                Book sprint
              </button>
              <button className="text-[10px] font-medium uppercase tracking-[0.3em] text-muted-foreground/20 hover:text-foreground transition-colors" data-testid={`button-scope-${s.id}`}>
                See scope
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CaseStudiesSection() {
  const sectors = useMemo(() => {
    const s = Array.from(new Set(caseStudies.map((c) => c.sector)));
    return ["All", ...s];
  }, []);

  const [sector, setSector] = useState("All");

  const filtered = useMemo(() => {
    if (sector === "All") return caseStudies;
    return caseStudies.filter((c) => c.sector === sector);
  }, [sector]);

  return (
    <section id="case-studies" className="mx-auto max-w-6xl px-4 pt-14" data-testid="section-case-studies">
      <SectionHeading
        eyebrow="Case studies"
        title="By sector"
        desc="A few representative builds. Filter by the kind of team you’re running."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2" data-testid="row-sector-filters">
        {sectors.map((s) => (
          <Button
            key={s}
            size="sm"
            variant={s === sector ? "default" : "outline"}
            data-testid={`button-sector-${s.toLowerCase().replaceAll(" ", "-")}`}
            onClick={() => setSector(s)}
          >
            {s}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-3" data-testid="grid-case-studies">
        {filtered.map((cs) => (
          <Card key={cs.id} className="border bg-card/70" data-testid={`card-case-${cs.id}`}>
            <div className="p-5">
              <div className="flex items-center justify-between" data-testid={`row-case-top-${cs.id}`}>
                <Badge variant="secondary" data-testid={`badge-case-sector-${cs.id}`}>
                  {cs.sector}
                </Badge>
                <div className="text-xs text-muted-foreground" data-testid={`text-case-year-${cs.id}`}>
                  {cs.year}
                </div>
              </div>
              <div className="mt-2 font-medium" data-testid={`text-case-title-${cs.id}`}>
                {cs.title}
              </div>
              <p className="mt-3 text-sm text-muted-foreground" data-testid={`text-case-summary-${cs.id}`}>
                {cs.summary}
              </p>
              <div className="mt-4 flex flex-wrap gap-2" data-testid={`row-case-outcomes-${cs.id}`}>
                {cs.outcomes.map((o) => (
                  <Badge key={o} variant="outline" data-testid={`badge-case-outcome-${cs.id}-${o}`}>
                    {o}
                  </Badge>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between" data-testid={`row-case-actions-${cs.id}`}>
                <Button variant="ghost" className="px-0 gap-2" data-testid={`button-case-read-${cs.id}`}>
                  View <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  data-testid={`button-case-links-${cs.id}`}
                >
                  Links <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

function ArtifactsSection() {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return artifacts;
    return artifacts.filter((a) =>
      [a.title, a.note, a.kind, a.tag].some((v) => v.toLowerCase().includes(qq)),
    );
  }, [q]);

  return (
    <section id="artifacts" className="mx-auto max-w-6xl px-4 pt-24" data-testid="section-artifacts">
      <SectionHeading
        eyebrow="Artifacts"
        title="Searchable library"
        desc="Documents, templates, and curated links."
      />

      <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search artifacts..."
            className="w-full border-b border-border/60 bg-transparent pb-2 pl-7 text-sm outline-none transition-colors focus:border-primary"
            data-testid="input-artifacts-search"
          />
        </div>
        <div className="flex flex-wrap gap-4">
          {["agency", "ops", "writing", "ai"].map((t) => (
            <button key={t} className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/40 hover:text-foreground transition-colors">
              #{t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2" data-testid="grid-artifacts">
        {filtered.map((a) => (
          <div key={a.id} className="group flex items-start gap-6 border-l border-border/40 pl-6 transition-colors hover:border-primary" data-testid={`card-artifact-${a.id}`}>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-4">
                <h4 className="font-serif text-lg tracking-tight group-hover:text-primary transition-colors">
                  {a.title}
                </h4>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/20 group-hover:text-primary transition-colors" />
              </div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/50">
                {a.kind} • {a.tag}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground/80">
                {a.note}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function VideosSection() {
  return (
    <section id="videos" className="mx-auto max-w-6xl px-4 pt-14" data-testid="section-videos">
      <SectionHeading
        eyebrow="Videos"
        title="Interviews + self-produced"
        desc="A place for conversations and short walkthroughs."
      />

      <div className="grid gap-3 lg:grid-cols-3" data-testid="grid-videos">
        {videos.map((v) => (
          <Card key={v.id} className="border bg-card/70" data-testid={`card-video-${v.id}`}>
            <div className="p-5">
              <div className="flex items-center justify-between" data-testid={`row-video-top-${v.id}`}>
                <Badge variant="secondary" data-testid={`badge-video-kind-${v.id}`}>
                  {v.kind}
                </Badge>
                <div className="text-xs text-muted-foreground" data-testid={`text-video-duration-${v.id}`}>
                  {v.duration}
                </div>
              </div>
              <div className="mt-2 font-medium" data-testid={`text-video-title-${v.id}`}>
                {v.title}
              </div>
              <p className="mt-3 text-sm text-muted-foreground" data-testid={`text-video-topic-${v.id}`}>
                Topic: {v.topic}
              </p>
              <div className="mt-5 flex items-center justify-between" data-testid={`row-video-actions-${v.id}`}>
                <Button variant="outline" size="sm" className="gap-2" data-testid={`button-watch-${v.id}`}>
                  Watch <PlayCircle className="h-4 w-4" />
                </Button>
                <Button variant="ghost" className="px-0 gap-2" data-testid={`button-video-notes-${v.id}`}>
                  Notes <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

function ArticleChatSection() {
  const [selected, setSelected] = useState("What I learned building reliable AI workflows");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string }[]
  >([
    {
      role: "assistant",
      text: "Pick an article and ask a question. This is a UI-only prototype (no real AI yet).",
    },
  ]);

  const suggested = [
    "Summarize the main takeaways",
    "What’s the checklist I should follow?",
    "Give me a 5-bullet action plan",
  ];

  function send(text: string) {
    const t = text.trim();
    if (!t) return;

    setMessages((m) => [...m, { role: "user", text: t }]);
    setInput("");

    window.setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text:
            "Mock answer: In the full version, this would cite the article and respond with grounded excerpts. For now, try changing the article and asking a more specific question.",
        },
      ]);
    }, 450);
  }

  return (
    <section id="article-chat" className="mx-auto max-w-6xl px-4 pt-14" data-testid="section-article-chat">
      <SectionHeading
        eyebrow="Chat"
        title="Chat with articles"
        desc="Prototype interaction: pick an essay and ask questions."
      />

      <div className="grid gap-3 lg:grid-cols-12" data-testid="grid-chat">
        <Card className="border bg-card/70 lg:col-span-4" data-testid="card-chat-sidebar">
          <div className="p-5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground" data-testid="text-chat-sidebar-label">
              Articles
            </div>
            <div className="mt-3 grid gap-2" data-testid="list-articles">
              {[
                "What I learned building reliable AI workflows",
                "The agency playbook for small teams",
                "A better way to write case studies",
              ].map((t) => (
                <Button
                  key={t}
                  variant={t === selected ? "default" : "outline"}
                  className="justify-start"
                  data-testid={`button-article-${t.toLowerCase().replaceAll(" ", "-")}`}
                  onClick={() => setSelected(t)}
                >
                  {t}
                </Button>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="text-xs text-muted-foreground" data-testid="text-chat-sidebar-note">
              Selected:
            </div>
            <div className="mt-1 font-medium" data-testid="text-chat-selected">
              {selected}
            </div>
          </div>
        </Card>

        <Card className="border bg-card/70 lg:col-span-8" data-testid="card-chat-main">
          <div className="flex h-[420px] flex-col p-5">
            <div className="flex items-center justify-between" data-testid="row-chat-top">
              <div>
                <div className="text-xs text-muted-foreground" data-testid="text-chat-context">
                  Context
                </div>
                <div className="mt-1 font-medium" data-testid="text-chat-title">
                  {selected}
                </div>
              </div>
              <Badge variant="secondary" data-testid="badge-chat-mode">
                UI prototype
              </Badge>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-auto pr-2" data-testid="list-chat-messages">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={
                    "max-w-[88%] rounded-xl border px-3 py-2 text-sm " +
                    (m.role === "user"
                      ? "ml-auto bg-foreground text-background border-foreground/10"
                      : "bg-background")
                  }
                  data-testid={`message-${m.role}-${idx}`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div className="mt-4" data-testid="row-chat-suggested">
              <div className="mb-2 text-xs text-muted-foreground" data-testid="text-suggested-label">
                Suggested
              </div>
              <div className="flex flex-wrap gap-2" data-testid="row-suggested-chips">
                {suggested.map((s) => (
                  <Button
                    key={s}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    data-testid={`button-suggested-${s.toLowerCase().replaceAll(" ", "-")}`}
                    onClick={() => send(s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex gap-2" data-testid="row-chat-input">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask something…"
                className="min-h-[44px] resize-none"
                data-testid="input-chat"
              />
              <Button className="gap-2" data-testid="button-send" onClick={() => send(input)}>
                Send <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}

function SubscribeSection() {
  return (
    <section id="subscribe" className="mx-auto max-w-6xl px-4 pt-14" data-testid="section-subscribe">
      <Card className="grain border bg-card/70" data-testid="card-subscribe">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="text-xs uppercase tracking-widest text-muted-foreground" data-testid="text-subscribe-label">
              Newsletter
            </div>
            <div className="mt-2 font-serif text-3xl tracking-tight" data-testid="text-subscribe-title">
              Get one useful thing each week
            </div>
            <p className="mt-2 text-sm text-muted-foreground" data-testid="text-subscribe-desc">
              No spam. Just field notes, case studies, and the occasional template.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="grid gap-2" data-testid="form-subscribe">
              <Input type="email" placeholder="you@domain.com" data-testid="input-email" />
              <Button className="gap-2" data-testid="button-join">
                Join <ArrowRight className="h-4 w-4" />
              </Button>
              <div className="text-xs text-muted-foreground" data-testid="text-subscribe-footnote">
                Prototype form (no backend). We can wire this to your email tool later.
              </div>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-16" data-testid="section-contact">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="text-xs uppercase tracking-widest text-muted-foreground" data-testid="text-contact-label">
            Contact
          </div>
          <div className="mt-2 font-serif text-3xl tracking-tight" data-testid="text-contact-title">
            Let’s build something useful
          </div>
          <p className="mt-2 text-sm text-muted-foreground" data-testid="text-contact-desc">
            If you’re exploring AI copilots, internal tools, or knowledge search, send a note with context and constraints.
          </p>
          <div className="mt-5 flex flex-wrap gap-2" data-testid="row-contact-links">
            <Button variant="outline" className="gap-2" data-testid="button-email">
              Email <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              data-testid="button-calendly"
              onClick={() => window.open('https://calendly.com/human-agency/30min', '_blank')}
            >
              Book a call <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Card className="border bg-card/70 lg:col-span-6" data-testid="card-contact">
          <div className="p-6" data-testid="form-contact">
            <div className="grid gap-3">
              <Input placeholder="Name" data-testid="input-name" />
              <Input placeholder="Email" data-testid="input-contact-email" />
              <Textarea placeholder="What are you building?" data-testid="input-message" />
              <Button className="gap-2" data-testid="button-send-contact">
                Send message <ArrowRight className="h-4 w-4" />
              </Button>
              <div className="text-xs text-muted-foreground" data-testid="text-contact-footnote">
                Prototype form (no backend). We’ll wire it up when you’re ready.
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}

function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: "Hi! I'm the Human Agency assistant. Ask me anything about our services, articles, or artifacts." },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setInput("");

    setTimeout(() => {
      setMessages(prev => [...prev, {
        role: "assistant",
        text: "This is a mockup response. In the full version, I would be connected to an AI model trained on Human Agency's content to answer your specific questions."
      }]);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]" data-testid="floating-chat">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-[350px] overflow-hidden rounded-2xl border bg-card shadow-2xl md:w-[400px]"
          >
            <div className="flex items-center justify-between border-b bg-primary p-4 text-primary-foreground">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <span className="font-serif font-medium">Human Agency AI</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/10"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div
              ref={scrollRef}
              className="h-[400px] space-y-4 overflow-y-auto p-4 scrollbar-thin"
            >
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex max-w-[80%] gap-2 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div className={`rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-muted rounded-tl-none"}`}>
                      {m.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t p-4">
              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex gap-2"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  className="rounded-full"
                />
                <Button type="submit" size="icon" className="shrink-0 rounded-full">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        size="icon"
        className="h-14 w-14 rounded-full shadow-lg"
        onClick={() => setIsOpen(!isOpen)}
        data-testid="button-chat-toggle"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </Button>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen" data-testid="page-home">
      <TopNav />
      <main>
        <Hero />
        <NewsletterSection />
        <AdvisorSection />
        <CaseStudiesSection />
        <ArtifactsSection />
        <VideosSection />
        <ArticleChatSection />
        <SubscribeSection />
        <ContactSection />
      </main>
      <footer className="border-t" data-testid="footer">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted-foreground" data-testid="text-footer-left">
            © {new Date().getFullYear()} {brand.name}. Minimal by design.
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm" data-testid="row-footer-links">
            <a
              href="#"
              className="underline-fx text-muted-foreground hover:text-foreground"
              data-testid="link-footer-x"
            >
              X
            </a>
            <a
              href="#"
              className="underline-fx text-muted-foreground hover:text-foreground"
              data-testid="link-footer-linkedin"
            >
              LinkedIn
            </a>
            <a
              href="#"
              className="underline-fx text-muted-foreground hover:text-foreground"
              data-testid="link-footer-github"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
      <FloatingChat />
    </div>
  );
}
