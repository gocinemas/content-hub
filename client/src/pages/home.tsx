import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Moon, Sun, Laptop, ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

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

  const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Laptop;

  return (
    <Button variant="ghost" size="sm" className="h-8 w-8 rounded-full text-foreground/40 hover:text-foreground" onClick={() => setTheme(next)} data-testid="button-theme-toggle">
      <Icon className="h-4 w-4" />
    </Button>
  );
}

export function TopNav() {
  const [location] = useLocation();

  const items = [
    { href: "/", label: "Home" },
    { href: "/ai", label: "Services" },
    { href: "/ideas", label: "Knowledge Hub" },
    { href: "/newsletter", label: "Articles" },
    { href: "/case-studies", label: "Work" },
  ];

  return (
    <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/40">
      <div className="mx-auto max-w-5xl px-8 h-16 flex items-center justify-between">
        <Link href="/" data-testid="link-home">
          <span className="text-sm font-medium tracking-tight" data-testid="text-brand">{brand.name}</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" data-testid="nav-primary">
          {items.map((it) => {
            const active = location === it.href;
            return (
              <Link key={it.href} href={it.href} data-testid={`link-nav-${it.label.toLowerCase()}`} className={`text-sm transition-colors ${active ? "text-foreground font-medium" : "text-foreground/50 hover:text-foreground"}`}>
                {it.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href="/onboarding">
            <Button className="h-9 px-5 bg-foreground text-background rounded-full hover:bg-foreground/90 font-medium text-sm" size="sm" data-testid="button-contact">
              Get in touch
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}

function getWeatherDescription(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  if (code <= 86) return "Snow Showers";
  return "Stormy";
}

const facts = [
  "AI can reduce customer support costs by up to 30% when implemented correctly.",
  "80% of enterprise AI projects fail due to poor change management, not technology.",
  "The average SMB wastes 23 hours per week on tasks that AI can automate.",
  "Companies with structured AI adoption see 3x faster ROI than those without.",
  "Human-in-the-loop AI systems outperform fully autonomous ones in 9 out of 10 enterprise use cases.",
  "The best AI strategy starts with understanding your existing IT infrastructure.",
  "Most AI consultancies sell technology. We sell outcomes.",
  "A well-scoped pilot project delivers more value than a company-wide AI rollout.",
];

function WeatherWidget() {
  const { data } = useQuery<{ temperature: number; weatherCode: number; time: string }>({
    queryKey: ["/api/weather"],
    refetchInterval: 60000,
  });

  const [fact] = useState(() => facts[Math.floor(Math.random() * facts.length)]);

  if (!data) return null;

  const timeNoSeconds = data.time.replace(/(\d{1,2}:\d{2}):\d{2}/, "$1");

  return (
    <div className="flex flex-col gap-1" data-testid="weather-widget">
      <div className="inline-flex items-center gap-3 text-xs text-foreground/30 font-light tracking-wide">
        <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /> London</span>
        <span className="text-foreground/15">·</span>
        <span>{timeNoSeconds}</span>
        <span className="text-foreground/15">·</span>
        <span>{Math.round(data.temperature)}°C</span>
      </div>
      <p className="text-xs text-foreground/20 font-light italic max-w-lg">{fact}</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen" data-testid="page-home">
      <TopNav />

      <main className="mx-auto max-w-5xl px-8">

        {/* Hero */}
        <section className="pt-16 pb-20" data-testid="section-hero">
          <div className="mb-6">
            <WeatherWidget />
          </div>
          <h1 className="text-5xl md:text-6xl font-serif tracking-tight leading-[1.15] mb-6 text-foreground max-w-3xl">
            We help SMBs implement AI that actually works.
          </h1>
          <p className="text-lg text-foreground/55 leading-relaxed max-w-xl mb-10 font-light">
            Not hype. Not demos. Real systems — built on 25 years of IT delivery expertise and designed for production from day one.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="/onboarding" className="inline-flex items-center gap-2 px-6 py-3 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-all font-medium text-sm shadow-lg" data-testid="button-consultation">
              Book a free consultation <ArrowRight className="h-4 w-4" />
            </a>
            <a href="/ai" className="inline-flex items-center gap-2 px-6 py-3 border border-foreground/15 rounded-full hover:bg-foreground/5 transition-colors font-medium text-sm text-foreground/70" data-testid="button-services">
              See how we help
            </a>
          </div>
        </section>

        {/* What we do */}
        <section className="py-14 border-t border-border/40" data-testid="section-what">
          <p className="text-xs text-foreground/35 uppercase tracking-widest font-medium mb-8">What we do</p>
          <div className="grid md:grid-cols-3 gap-px bg-border/40 rounded-2xl overflow-hidden">
            {[
              { num: "01", title: "Strategy & Discovery", desc: "We map your business against proven AI use cases and build a realistic, prioritised roadmap." },
              { num: "02", title: "Build & Deliver", desc: "We design, build, and deploy AI solutions with rigorous testing and human-in-the-loop safeguards." },
              { num: "03", title: "Train & Embed", desc: "We upskill your team and embed AI into your workflows so it sticks long after we leave." },
            ].map((item) => (
              <div key={item.num} className="bg-background p-8 space-y-4" data-testid={`what-${item.num}`}>
                <span className="text-xs font-mono text-foreground/25">{item.num}</span>
                <h3 className="text-base font-medium">{item.title}</h3>
                <p className="text-sm text-foreground/50 font-light leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why us */}
        <section className="py-14 border-t border-border/40" data-testid="section-why">
          <p className="text-xs text-foreground/35 uppercase tracking-widest font-medium mb-8">Why Human Agency</p>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              { title: "25 years of IT delivery", desc: "We've shipped complex enterprise systems for decades. We know what breaks in production — and how to prevent it." },
              { title: "No vendor bias", desc: "We're tool-agnostic. We recommend what's right for your problem, not what we're paid to sell." },
              { title: "We start with your people", desc: "AI fails when people don't adopt it. Our process starts with user research before a single line is written." },
              { title: "Transparent, fixed scope", desc: "No open-ended retainers. Each phase has clear deliverables, timelines, and success criteria." },
            ].map((item, i) => (
              <div key={i} className="flex gap-4" data-testid={`why-${i}`}>
                <div className="h-1.5 w-1.5 rounded-full bg-foreground/20 mt-2.5 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-medium mb-1.5">{item.title}</h3>
                  <p className="text-sm text-foreground/50 font-light leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Work samples */}
        <section className="py-14 border-t border-border/40" data-testid="section-work">
          <div className="flex items-center justify-between mb-8">
            <p className="text-xs text-foreground/35 uppercase tracking-widest font-medium">Recent Work</p>
            <a href="/case-studies" className="text-xs text-foreground/40 hover:text-foreground transition-colors">View all →</a>
          </div>
          <div className="space-y-4">
            {[
              { title: "Support Triage Copilot", sector: "Technology", metric: "31% faster response time" },
              { title: "Knowledge Base AI", sector: "Professional Services", metric: "2.3× faster knowledge retrieval" },
              { title: "Invoice Automation", sector: "Finance", metric: "60% reduction in manual processing" },
            ].map((item, idx) => (
              <a key={idx} href="/case-studies" className="flex items-center justify-between p-5 rounded-xl border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all group" data-testid={`work-${idx}`}>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-foreground/35 uppercase tracking-widest w-24 flex-shrink-0">{item.sector}</span>
                  <span className="text-sm font-medium">{item.title}</span>
                </div>
                <span className="text-sm text-foreground/40 font-light hidden sm:block">{item.metric}</span>
              </a>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="py-14 border-t border-border/40" data-testid="section-cta">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-serif tracking-tight mb-2">Ready to explore what AI can do for you?</h2>
              <p className="text-sm text-foreground/50 font-light">A free 30-minute strategy call. No commitment, no sales pitch.</p>
            </div>
            <a href="/onboarding" className="flex-shrink-0 inline-flex items-center gap-2 px-7 py-3.5 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-all font-medium text-sm shadow-lg" data-testid="button-cta">
              Book a call <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>

      </main>

      <footer className="border-t border-border/40 py-7" data-testid="footer">
        <div className="mx-auto max-w-5xl px-8 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-foreground/30 font-light">
          <p>© {new Date().getFullYear()} Human Agency. AI & IT Advisory. London.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-foreground transition-colors">LinkedIn</a>
            <a href="#" className="hover:text-foreground transition-colors">Twitter</a>
            <a href="/onboarding" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
