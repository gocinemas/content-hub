import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Moon, Sun, Laptop, ArrowRight } from "lucide-react";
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
    <div className="flex items-center gap-2" data-testid="theme-toggle">
      <Button variant={theme === "light" ? "default" : "ghost"} size="sm" className="h-8 w-8 rounded-full" onClick={() => setTheme("light")} data-testid="button-theme-light">
        <Sun className="h-4 w-4" />
      </Button>
      <Button variant={theme === "system" ? "default" : "ghost"} size="sm" className="h-8 w-8 rounded-full" onClick={() => setTheme("system")} data-testid="button-theme-system">
        <Laptop className="h-4 w-4" />
      </Button>
      <Button variant={theme === "dark" ? "default" : "ghost"} size="sm" className="h-8 w-8 rounded-full" onClick={() => setTheme("dark")} data-testid="button-theme-dark">
        <Moon className="h-4 w-4" />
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
    <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/40">
      <div className="mx-auto max-w-7xl px-8 h-16 flex items-center justify-between">
        <Link href="/" data-testid="link-home" className="flex items-center">
          <span className="text-base font-medium tracking-tight" data-testid="text-brand">{brand.name}</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" data-testid="nav-primary">
          {items.map((it) => {
            const active = location === it.href;
            return (
              <Link key={it.href} href={it.href} data-testid={`link-nav-${it.label.toLowerCase()}`} className={`text-sm transition-colors ${active ? "text-foreground font-medium" : "text-foreground/60 hover:text-foreground"}`}>
                {it.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Button className="h-9 px-6 bg-foreground text-background rounded-full hover:bg-foreground/90 font-medium text-sm" size="sm" data-testid="button-contact" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>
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
      <main className="mx-auto max-w-7xl px-8">
        {/* Hero */}
        <section className="py-24 md:py-40" data-testid="section-hero">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-medium tracking-tight leading-tight mb-6">
              AI systems that work.
            </h1>
            <p className="text-lg text-foreground/70 leading-relaxed max-w-2xl mb-10">
              We help teams move from prototypes to production. Strategic guidance, custom builds, and hands-on support.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="/ai" className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-colors font-medium text-sm" data-testid="button-services">
                Explore Services <ArrowRight className="h-4 w-4" />
              </a>
              <button onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })} className="inline-flex items-center justify-center gap-2 px-7 py-3 border border-foreground/20 rounded-full hover:bg-foreground/5 transition-colors font-medium text-sm" data-testid="button-talk">
                Schedule Call
              </button>
            </div>
          </div>
        </section>

        {/* Recent Work */}
        <section className="py-24 border-t border-border/40" data-testid="section-work">
          <h2 className="text-3xl font-medium tracking-tight mb-12">Recent Work</h2>
          <div className="grid gap-8 md:grid-cols-3 mb-8">
            {[
              { title: "Support Triage Copilot", sector: "SaaS", metric: "31% faster response" },
              { title: "Knowledge Base Search", sector: "Healthcare", metric: "2.3x faster discovery" },
              { title: "Proposal Generator", sector: "Services", metric: "60% time saved" },
            ].map((item, idx) => (
              <div key={idx} className="space-y-3" data-testid={`work-${idx}`}>
                <p className="text-xs text-foreground/50 uppercase tracking-widest">{item.sector}</p>
                <h3 className="text-lg font-medium">{item.title}</h3>
                <p className="text-sm text-foreground/70">{item.metric}</p>
              </div>
            ))}
          </div>
          <a href="/case-studies" className="inline-flex items-center gap-2 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">
            View all work →
          </a>
        </section>

        {/* Services */}
        <section className="py-24 border-t border-border/40" data-testid="section-services">
          <h2 className="text-3xl font-medium tracking-tight mb-3">Our Services</h2>
          <p className="text-foreground/70 mb-10 max-w-2xl">Tiered consulting from foundations to production.</p>
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            {["AI Primer", "AI Intermediate", "AI Advanced", "Development & Testing", "User Research"].map((service, idx) => (
              <div key={idx} className="text-sm text-foreground/70" data-testid={`service-${idx}`}>
                • {service}
              </div>
            ))}
          </div>
          <a href="/ai" className="inline-flex items-center gap-2 px-6 py-2.5 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-colors font-medium text-sm" data-testid="button-services-detail">
            View Services <ArrowRight className="h-4 w-4" />
          </a>
        </section>

        {/* Newsletter */}
        <section className="py-24 border-t border-border/40" data-testid="section-newsletter">
          <h2 className="text-3xl font-medium tracking-tight mb-3">Weekly Newsletter</h2>
          <p className="text-foreground/70 mb-8 max-w-2xl">Field reports on AI strategy, implementation, and lessons learned.</p>
          <div className="max-w-sm flex flex-col sm:flex-row gap-2">
            <Input type="email" placeholder="your@email.com" className="h-10 rounded-full border-foreground/20 bg-background placeholder:text-foreground/40 text-sm" data-testid="input-email" />
            <Button className="h-10 rounded-full px-6 bg-foreground text-background hover:bg-foreground/90 font-medium text-sm" data-testid="button-subscribe">
              Subscribe
            </Button>
          </div>
        </section>

        {/* Resources */}
        <section className="py-24 border-t border-border/40" data-testid="section-resources">
          <h2 className="text-3xl font-medium tracking-tight mb-3">Free Resources</h2>
          <p className="text-foreground/70 mb-8 max-w-2xl">Templates, scripts, and frameworks open-sourced from our projects.</p>
          <a href="/ideas" className="inline-flex items-center gap-2 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">
            Browse Resources →
          </a>
        </section>

        {/* Contact */}
        <section id="contact" className="py-24 border-t border-border/40" data-testid="section-contact">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-medium tracking-tight mb-8">Let's build something.</h2>
            <div className="space-y-4">
              <Input placeholder="Your name" className="h-10 rounded-full border-foreground/20 bg-background placeholder:text-foreground/40 text-sm" data-testid="input-name" />
              <Input type="email" placeholder="your@email.com" className="h-10 rounded-full border-foreground/20 bg-background placeholder:text-foreground/40 text-sm" data-testid="input-email-contact" />
              <textarea placeholder="Tell us about your project..." className="w-full p-3 rounded-2xl border border-foreground/20 bg-background text-foreground placeholder:text-foreground/40 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-foreground/40" rows={4} data-testid="input-message" />
              <Button className="h-10 px-6 rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium text-sm" data-testid="button-send">
                Send Message
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 py-16 mt-8" data-testid="footer">
        <div className="mx-auto max-w-7xl px-8 text-center text-sm text-foreground/40 font-light">
          <p>© {new Date().getFullYear()} {brand.name}.</p>
        </div>
      </footer>
    </div>
  );
}
