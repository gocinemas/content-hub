import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Moon, Sun, Laptop, ArrowRight, ChevronRight } from "lucide-react";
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
      <Button variant={theme === "light" ? "secondary" : "ghost"} size="icon" className="h-7 w-7 rounded-full" onClick={() => setTheme("light")} data-testid="button-theme-light">
        <Sun className="h-3.5 w-3.5" />
      </Button>
      <Button variant={theme === "system" ? "secondary" : "ghost"} size="icon" className="h-7 w-7 rounded-full" onClick={() => setTheme("system")} data-testid="button-theme-system">
        <Laptop className="h-3.5 w-3.5" />
      </Button>
      <Button variant={theme === "dark" ? "secondary" : "ghost"} size="icon" className="h-7 w-7 rounded-full" onClick={() => setTheme("dark")} data-testid="button-theme-dark">
        <Moon className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

export function TopNav() {
  const [location] = useLocation();

  const items = [
    { href: "/", label: "Home" },
    { href: "/ai", label: "Services" },
    { href: "/newsletter", label: "Newsletter" },
    { href: "/case-studies", label: "Work" },
    { href: "/ideas", label: "Resources" },
  ];

  return (
    <div className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" data-testid="link-home" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600" />
          <span className="font-bold text-lg" data-testid="text-brand">{brand.name}</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" data-testid="nav-primary">
          {items.map((it) => {
            const active = location === it.href;
            return (
              <Link key={it.href} href={it.href} data-testid={`link-nav-${it.label.toLowerCase()}`} className={`text-sm font-medium transition-colors ${active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {it.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button size="sm" data-testid="button-contact" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>
            Let's Talk
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/50" data-testid="page-home">
      <TopNav />
      <main>
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32" data-testid="section-hero">
          <div className="max-w-3xl">
            <h1 className="text-5xl sm:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Build AI systems
              <span className="block text-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text">that actually work</span>
            </h1>
            <p className="text-lg text-muted-foreground/80 mb-8 leading-relaxed max-w-2xl">
              We help teams move from AI prototypes to production systems. Strategic guidance, custom builds, and hands-on support from discovery to deployment.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="/ai" className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/20 transition-all font-medium" data-testid="button-services">
                Explore Services <ArrowRight className="h-4 w-4" />
              </a>
              <button onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })} className="inline-flex items-center justify-center gap-2 px-8 py-3 border rounded-lg hover:bg-muted/50 transition-colors font-medium" data-testid="button-talk">
                Schedule Call
              </button>
            </div>
          </div>
        </section>

        {/* Recent Work */}
        <section className="mx-auto max-w-7xl px-6 py-24" data-testid="section-work">
          <div className="mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Recent Work</h2>
            <p className="text-muted-foreground max-w-2xl">Real projects with measurable impact. See what we've shipped.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { title: "Support Triage Copilot", sector: "SaaS", metric: "31% faster response" },
              { title: "Knowledge Base Search", sector: "Healthcare", metric: "2.3x faster discovery" },
              { title: "Proposal Generator", sector: "Services", metric: "60% time saved" },
            ].map((item, idx) => (
              <div key={idx} className="group relative overflow-hidden rounded-xl border bg-card p-6 hover:border-blue-500/50 hover:bg-muted/50 transition-all duration-300" data-testid={`work-${idx}`}>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition-all" />
                <div className="relative">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{item.sector}</p>
                  <h3 className="font-bold text-lg mb-4 group-hover:text-blue-500 transition-colors">{item.title}</h3>
                  <p className="text-sm font-semibold text-transparent bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text">{item.metric}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <a href="/case-studies" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-600">
              View all work <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </section>

        {/* Services Preview */}
        <section className="mx-auto max-w-7xl px-6 py-24 bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-2xl" data-testid="section-services">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Our Services</h2>
          <p className="text-muted-foreground max-w-2xl mb-12">Tiered consulting from foundations to production deployment.</p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {["AI Primer", "AI Intermediate", "AI Advanced", "Development & Testing", "User Research"].map((service, idx) => (
              <div key={idx} className="flex items-center gap-3 p-4 rounded-lg bg-background/50 backdrop-blur-sm border border-border/50 hover:border-blue-500/50 transition-colors" data-testid={`service-${idx}`}>
                <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600" />
                <span className="font-medium text-sm">{service}</span>
              </div>
            ))}
          </div>
          <a href="/ai" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/20 transition-all font-medium" data-testid="button-services-detail">
            Explore Services <ArrowRight className="h-4 w-4" />
          </a>
        </section>

        {/* Newsletter */}
        <section className="mx-auto max-w-7xl px-6 py-24" data-testid="section-newsletter">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Weekly Insights</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">Subscribe to field reports on AI strategy, implementation patterns, and real-world lessons learned.</p>
          <div className="max-w-md flex flex-col sm:flex-row gap-3">
            <Input type="email" placeholder="your@email.com" className="h-12 rounded-lg flex-1" data-testid="input-email" />
            <Button className="h-12 px-8 bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-lg hover:shadow-blue-500/20" data-testid="button-subscribe">
              Subscribe
            </Button>
          </div>
          <a href="/newsletter" className="inline-block mt-4 text-sm font-medium text-blue-500 hover:text-blue-600">
            Read past issues →
          </a>
        </section>

        {/* Resources */}
        <section className="mx-auto max-w-7xl px-6 py-24" data-testid="section-resources">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Free Resources</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">Templates, scripts, and frameworks we've open-sourced from our projects.</p>
          <a href="/ideas" className="inline-flex items-center gap-2 px-6 py-3 border rounded-lg hover:bg-muted/50 transition-colors font-medium" data-testid="link-resources">
            Browse Resources <ChevronRight className="h-4 w-4" />
          </a>
        </section>

        {/* Contact */}
        <section id="contact" className="mx-auto max-w-7xl px-6 py-24 border-t" data-testid="section-contact">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Let's build something</h2>
            <p className="text-muted-foreground mb-8">Tell us about your AI goals. We'll discuss which service tier is the right fit.</p>
            <div className="space-y-4">
              <Input placeholder="Your name" className="h-12 rounded-lg" data-testid="input-name" />
              <Input type="email" placeholder="your@email.com" className="h-12 rounded-lg" data-testid="input-email-contact" />
              <textarea placeholder="What are you building?" className="w-full p-3 rounded-lg border border-input bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" rows={4} data-testid="input-message" />
              <Button className="w-full sm:w-auto h-12 px-8 bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-lg hover:shadow-blue-500/20" data-testid="button-send">
                Send Message
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 mt-12" data-testid="footer">
        <div className="mx-auto max-w-7xl px-6 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
