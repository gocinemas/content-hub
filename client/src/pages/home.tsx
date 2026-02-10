import { useMemo, useState, useEffect } from "react";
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
  tagline: "Building a better internet.",
  location: "London, UK",
  bio: "I'm building a better internet. Before that I pottered about at the FT.",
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
    date: "24 Dec 2025",
    title: "The Human Element in AI Ops",
    blurb: "Why automation fails without clear human-in-the-loop checkpoints.",
    tags: ["AI", "Strategy"],
  },
  {
    date: "8 Oct 2025",
    title: "Building a Searchable Artifact Hub",
    blurb: "How to organize your digital brain for maximum retrieval speed.",
    tags: ["Productivity", "Ops"],
  },
  {
    date: "10 Aug 2025",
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

function TopNav() {
  const [location] = useLocation();

  const items = [
    { href: "/", label: "Home" },
    { href: "/articles", label: "Blog" },
    { href: "/projects", label: "Projects" },
  ];

  return (
    <div className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" data-testid="link-home" className="font-medium">
            {brand.name}
          </Link>
          <nav className="hidden items-center gap-4 md:flex" data-testid="nav-primary">
            {items.map((it) => {
              const active = location === it.href;
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  data-testid={`link-nav-${it.label.toLowerCase()}`}
                  className={
                    "text-sm text-muted-foreground transition-colors hover:text-foreground" +
                    (active ? " text-foreground" : "")
                  }
                >
                  {it.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <CommandMenu />
          <ThemeToggle />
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
    </div>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-20" data-testid="section-hero">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex flex-col gap-6"
      >
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 overflow-hidden rounded-full border">
             <img src="https://tk.gg/cdn-cgi/image/onerror=redirect,width=800,height=800,format=webp/_astro/avatar.D7-NIyJd.jpg" alt="Profile" className="h-full w-full object-cover" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{brand.name}</h1>
            <p className="text-muted-foreground">{brand.location}</p>
          </div>
        </div>
        <p className="max-w-2xl text-xl text-muted-foreground leading-relaxed">
          {brand.bio}
        </p>
        <div className="flex gap-4">
          <Button variant="outline" className="gap-2" onClick={() => window.open('https://bsky.app/profile/tk.gg', '_blank')}>
            Bluesky
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => window.open('https://github.com/MattieTK', '_blank')}>
            GitHub
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => window.open('mailto:matt@tk.gg', '_blank')}>
            Email
          </Button>
        </div>
      </motion.div>
    </section>
  );
}

function NewsletterSection() {
  return (
    <section id="newsletter" className="mx-auto max-w-4xl px-4 py-12" data-testid="section-newsletter">
      <h2 className="mb-8 text-2xl font-bold tracking-tight">Blog</h2>
      <div className="space-y-4">
        {newsletterIssues.map((it, idx) => (
          <div key={idx} className="group flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
            <span className="font-mono text-sm text-muted-foreground bg-muted/50 px-2 py-0.5 rounded w-fit">
              {it.date}
            </span>
            <Link href="#" className="text-lg font-medium underline-offset-4 hover:underline">
              {it.title}
            </Link>
          </div>
        ))}
      </div>
      <Button variant="ghost" className="mt-8 px-0 text-muted-foreground hover:text-foreground">
        More posts <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </section>
  );
}

function ProjectsSection() {
  const projects = [
    {
      title: "VidGrid",
      desc: "Flexible multiviewer for editors focused on news networks",
      image: "https://tk.gg/cdn-cgi/image/onerror=redirect,width=1918,height=958,format=webp/_astro/vidgrid.wqdMUhND.png"
    },
    {
      title: "Project Push",
      desc: "Over 200,000 news push notifications tracked and categorised",
      image: "https://tk.gg/cdn-cgi/image/onerror=redirect,width=444,height=194,format=webp/_astro/project-push.CJyfzys-.png"
    },
    {
      title: "Bsky Explorer",
      desc: "An app to explore the Bluesky API visually",
      image: "https://tk.gg/cdn-cgi/image/onerror=redirect,width=1222,height=625,format=webp/_astro/bsky-explorer.CeO0FXWB.png"
    }
  ];

  return (
    <section id="agency" className="mx-auto max-w-4xl px-4 py-12" data-testid="section-projects">
      <h2 className="mb-8 text-2xl font-bold tracking-tight">Projects</h2>
      <div className="grid gap-12">
        {projects.map((p, idx) => (
          <div key={idx} className="group flex flex-col gap-6 md:flex-row md:items-center">
            <div className="flex-1 overflow-hidden rounded-lg border bg-muted">
              <img src={p.image} alt={p.title} className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold">{p.title}</h3>
              <p className="mt-2 text-muted-foreground">{p.desc}</p>
              <Button variant="outline" size="sm" className="mt-4">
                View project
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ArtifactsSection() {
  return (
    <section id="artifacts" className="mx-auto max-w-4xl px-4 py-12" data-testid="section-artifacts">
      <h2 className="mb-8 text-2xl font-bold tracking-tight">Artifacts</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {artifacts.map((a) => (
          <Card key={a.id} className="p-4 bg-muted/30 hover:bg-muted/50 transition-colors border-none shadow-none rounded-none border-l-2 border-primary/20">
             <div className="flex justify-between items-start">
               <div>
                 <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{a.kind}</span>
                 <h3 className="font-bold text-lg leading-tight mt-1">{a.title}</h3>
               </div>
               <ExternalLink className="h-4 w-4 text-muted-foreground" />
             </div>
             <p className="mt-2 text-sm text-muted-foreground">{a.note}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="mx-auto max-w-4xl px-4 py-20" data-testid="section-contact">
      <div className="rounded-lg border bg-muted/30 p-8">
        <h2 className="text-2xl font-bold tracking-tight">Get in touch</h2>
        <p className="mt-2 text-muted-foreground">If you're exploring AI copilots or internal tools, I'd love to chat.</p>
        <div className="mt-6 flex flex-wrap gap-4">
           <Button className="gap-2" onClick={() => window.open('https://calendly.com/human-agency/30min', '_blank')}>
            Book a call <ArrowRight className="h-4 w-4" />
           </Button>
           <Button variant="outline" onClick={() => window.open('mailto:matt@tk.gg', '_blank')}>
            Send email
           </Button>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen selection:bg-primary selection:text-primary-foreground" data-testid="page-home">
      <TopNav />
      <main>
        <Hero />
        <NewsletterSection />
        <ProjectsSection />
        <ArtifactsSection />
        <ContactSection />
      </main>
      <footer className="mx-auto max-w-4xl border-t px-4 py-10" data-testid="footer">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {brand.name}. Minimal by design.
        </p>
      </footer>
    </div>
  );
}
