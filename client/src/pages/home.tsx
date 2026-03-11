import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Moon, Sun, Laptop, X, Menu, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const brand = {
  name: "Human Agency",
  tagline: "AI Consultancy",
};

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

export function TopNav() {
  const [location] = useLocation();

  const items = [
    { href: "/", label: "Home" },
    { href: "/ai", label: "AI Services" },
    { href: "/newsletter", label: "Newsletter" },
    { href: "/case-studies", label: "Case Studies" },
    { href: "/ideas", label: "Ideas" },
  ];

  return (
    <div className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" data-testid="link-home" className="group inline-flex items-center gap-2">
          <span className="font-serif text-lg tracking-tight" data-testid="text-brand">
            {brand.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" data-testid="nav-primary">
          {items.map((it) => {
            const active = location === it.href;
            return (
              <Link
                key={it.href}
                href={it.href}
                data-testid={`link-nav-${it.label.toLowerCase().replace(" ", "-")}`}
                className={
                  "text-sm transition-colors " +
                  (active ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground")
                }
              >
                {it.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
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

export default function HomePage() {
  return (
    <div className="min-h-screen" data-testid="page-home">
      <TopNav />
      <main className="mx-auto max-w-4xl px-4 py-20">
        {/* Hero */}
        <section className="mb-32 pt-12" data-testid="section-hero">
          <h1 className="font-serif text-5xl sm:text-7xl tracking-tight mb-8" data-testid="text-hero-title">
            Building reliable AI systems
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground/60 leading-relaxed mb-12 max-w-2xl">
            From AI fundamentals to production systems. We work with teams building AI infrastructure that actually ships.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href="/ai"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
              data-testid="button-services"
            >
              Explore Services <ArrowRight className="h-4 w-4" />
            </a>
            <button
              onClick={() => {
                const el = document.getElementById("contact");
                el?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="inline-flex items-center gap-2 px-6 py-3 border rounded-lg hover:bg-muted/50 transition-colors font-medium"
              data-testid="button-talk"
            >
              Let's Talk
            </button>
          </div>
        </section>

        {/* Case Studies Preview */}
        <section className="mb-32" data-testid="section-case-studies-preview">
          <h2 className="font-serif text-3xl tracking-tight mb-8">Recent Work</h2>
          <div className="space-y-4">
            {[
              {
                title: "Support Triage Copilot",
                sector: "SaaS",
                outcome: "31% faster first response",
              },
              {
                title: "Knowledge Base Search",
                sector: "Healthcare",
                outcome: "2.3x faster article discovery",
              },
              {
                title: "Proposal Generator",
                sector: "Professional Services",
                outcome: "Reduced proposal time by 60%",
              },
            ].map((cs, idx) => (
              <div key={idx} className="border-b border-border/40 py-4 flex items-between justify-between">
                <div>
                  <h3 className="font-medium text-foreground">{cs.title}</h3>
                  <p className="text-sm text-muted-foreground/60">{cs.sector}</p>
                </div>
                <p className="text-sm font-medium text-primary">{cs.outcome}</p>
              </div>
            ))}
          </div>
          <a
            href="/case-studies"
            className="inline-block mt-6 text-sm font-medium hover:underline"
            data-testid="link-all-cases"
          >
            View all case studies →
          </a>
        </section>

        {/* Newsletter */}
        <section className="mb-32" data-testid="section-newsletter">
          <h2 className="font-serif text-3xl tracking-tight mb-8">Weekly Newsletter</h2>
          <p className="text-muted-foreground/60 mb-6">
            Field reports on AI strategy, implementation patterns, and lessons learned.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Input
              type="email"
              placeholder="you@company.com"
              className="flex-1 h-12"
              data-testid="input-email"
            />
            <Button className="h-12" data-testid="button-subscribe">
              Subscribe
            </Button>
          </div>
          <a
            href="/newsletter"
            className="inline-block mt-6 text-sm font-medium hover:underline"
            data-testid="link-archives"
          >
            Read past issues →
          </a>
        </section>

        {/* Ideas Database */}
        <section className="mb-32" data-testid="section-ideas">
          <h2 className="font-serif text-3xl tracking-tight mb-8">Templates & Resources</h2>
          <p className="text-muted-foreground/60 mb-6">
            Open-source templates, scripts, and frameworks from our projects.
          </p>
          <a
            href="/ideas"
            className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
            data-testid="link-ideas"
          >
            Browse artifacts →
          </a>
        </section>

        {/* Contact */}
        <section id="contact" className="py-16 border-t border-border/40" data-testid="section-contact">
          <h2 className="font-serif text-3xl tracking-tight mb-8">Let's work together</h2>
          <p className="text-muted-foreground/60 mb-8 max-w-xl">
            We take on consulting projects, custom builds, and strategic advisory work. Send a message with context and constraints.
          </p>
          <div className="grid gap-6 max-w-xl">
            <Input placeholder="Your name" data-testid="input-name" />
            <Input type="email" placeholder="your@email.com" data-testid="input-email-contact" />
            <textarea
              placeholder="Tell us about your project..."
              className="p-3 rounded-lg border border-input bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              rows={4}
              data-testid="input-message"
            />
            <Button className="w-full sm:w-auto" data-testid="button-send">
              Send Message
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 mt-16 py-8" data-testid="footer">
        <div className="mx-auto max-w-4xl px-4 text-center text-sm text-muted-foreground/60">
          <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
