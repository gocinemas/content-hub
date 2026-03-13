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

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/client-portal">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-sm font-medium hover:bg-foreground/5 rounded-full px-4" data-testid="button-portal">
              Client Portal
            </Button>
          </Link>
          <a href="/onboarding">
            <Button className="h-10 px-6 bg-foreground text-background rounded-full hover:bg-foreground/90 font-medium text-sm shadow-md" size="sm" data-testid="button-contact">
              Book Consultation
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
  "RAG-based systems reduce hallucinations by up to 70% compared to vanilla LLMs.",
  "Most AI consultancies sell technology. We sell outcomes.",
  "A well-scoped pilot project delivers more value than a company-wide AI rollout.",
  "Testing AI systems requires fundamentally different approaches than traditional software QA.",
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
    <div className="flex flex-col gap-1.5" data-testid="weather-widget">
      <div className="inline-flex items-center gap-4 text-xs text-foreground/30 font-light tracking-wide">
        <span className="flex items-center gap-1.5">
          <MapPin className="w-3 h-3" /> London
        </span>
        <span className="text-foreground/15">·</span>
        <span>{timeNoSeconds}</span>
        <span className="text-foreground/15">·</span>
        <span>{Math.round(data.temperature)}°C</span>
      </div>
      <p className="text-xs text-foreground/25 font-light italic max-w-lg">{fact}</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen" data-testid="page-home">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        {/* Hero */}
        <section className="pt-10 pb-14 md:pt-12 md:pb-16" data-testid="section-hero">
          <div className="max-w-4xl">
            <div className="mb-5">
              <WeatherWidget />
            </div>
            <h1 className="text-5xl md:text-7xl font-serif tracking-tight leading-[1.1] mb-5 text-foreground">
              We help businesses<br />
              <span className="text-foreground/50 italic">implement AI that works.</span>
            </h1>
            <p className="text-xl md:text-2xl text-foreground/60 leading-relaxed max-w-2xl mb-8 font-light">
              Not another AI vendor. We're an advisory team with 25 years of IT delivery experience, helping SMBs cut through the hype and build AI systems that deliver real ROI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="/onboarding" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-all hover:scale-105 font-medium text-sm shadow-xl shadow-foreground/10" data-testid="button-consultation">
                Book a Free Consultation <ArrowRight className="h-4 w-4" />
              </a>
              <a href="/ai" className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-foreground/10 rounded-full hover:bg-foreground/5 transition-colors font-medium text-sm" data-testid="button-services">
                See How We Help
              </a>
            </div>
          </div>
        </section>

        {/* What Are You Looking For */}
        <section className="py-10 border-t border-border/40" data-testid="section-intent">
          <p className="text-xs text-foreground/40 uppercase tracking-widest font-medium mb-6">What are you looking for?</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "I want to understand AI", desc: "Executive primers & workshops to get your team aligned", href: "/ai" },
              { label: "I need to automate something", desc: "We'll find and build the highest-ROI use case for you", href: "/onboarding" },
              { label: "I have an AI project failing", desc: "25 years of IT delivery to rescue and de-risk your build", href: "/onboarding" },
              { label: "I'm just exploring", desc: "Browse our Knowledge Hub for free frameworks & guides", href: "/ideas" },
            ].map((item, idx) => (
              <a
                key={idx}
                href={item.href}
                className="group p-6 rounded-2xl border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.03] transition-all"
                data-testid={`intent-${idx}`}
              >
                <h3 className="text-sm font-medium mb-2 group-hover:text-foreground transition-colors">{item.label}</h3>
                <p className="text-xs text-foreground/45 font-light leading-relaxed">{item.desc}</p>
              </a>
            ))}
          </div>
        </section>

        {/* Value Prop */}
        <section className="py-14 border-t border-border/40" data-testid="section-value">
          <p className="text-xs text-foreground/40 uppercase tracking-widest font-medium mb-8">Why Human Agency</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Zero Hype",
                desc: "We focus on pragmatic, high-ROI use cases. No vaporware, just measurable business value."
              },
              {
                title: "Proven Delivery",
                desc: "25 years of IT service management applied to the chaos of modern AI development."
              },
              {
                title: "Production Ready",
                desc: "We don't build toys. Our solutions include rigorous testing, fallbacks, and human-in-the-loop design."
              }
            ].map((prop, i) => (
              <div key={i} className="space-y-3">
                <div className="h-10 w-10 rounded-full border border-foreground/15 flex items-center justify-center font-serif italic text-sm text-foreground/40">
                  {i + 1}
                </div>
                <h3 className="text-xl font-medium">{prop.title}</h3>
                <p className="text-foreground/60 leading-relaxed font-light">{prop.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Work */}
        <section className="py-14 border-t border-border/40" data-testid="section-work">
          <div className="flex items-end justify-between mb-8">
            <h2 className="text-4xl md:text-5xl font-serif tracking-tight">Recent Work</h2>
            <a href="/case-studies" className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-foreground/50 hover:text-foreground transition-colors">
              View all work →
            </a>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { title: "Support Triage Copilot", sector: "Technology", metric: "31% faster response" },
              { title: "Knowledge Base AI", sector: "Services", metric: "2.3x faster discovery" },
              { title: "Invoice Automation", sector: "Finance", metric: "60% time saved" },
            ].map((item, idx) => (
              <a key={idx} href="/case-studies" className="group space-y-3 p-8 rounded-[2rem] border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all" data-testid={`work-${idx}`}>
                <p className="text-xs text-foreground/40 uppercase tracking-widest font-medium">{item.sector}</p>
                <h3 className="text-xl font-serif group-hover:text-foreground transition-colors">{item.title}</h3>
                <p className="text-sm text-foreground/60 font-light">{item.metric}</p>
              </a>
            ))}
          </div>
        </section>

        {/* Services */}
        <section className="py-14 border-t border-border/40" data-testid="section-services">
          <div className="flex flex-col md:flex-row gap-6 items-start justify-between mb-8">
            <div>
              <h2 className="text-4xl md:text-5xl font-serif tracking-tight mb-3">Capabilities</h2>
              <p className="text-foreground/60 max-w-xl font-light text-lg">End-to-end transformation. From leadership alignment to production deployment.</p>
            </div>
            <a href="/ai" className="inline-flex items-center gap-2 px-8 py-4 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-all hover:scale-105 font-medium text-sm shadow-xl shadow-foreground/10 flex-shrink-0" data-testid="button-services-detail">
              View All Services <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Basics & Primer", desc: "Executive education & alignment" },
              { name: "User Research", desc: "Operational workflow analysis" },
              { name: "Use Case Discovery", desc: "ROI mapping & prioritization" },
              { name: "Program Mgmt", desc: "Rigorous enterprise delivery" },
              { name: "AI Development", desc: "Custom tool & agent builds" },
              { name: "Testing & Validation", desc: "Production quality assurance" }
            ].map((service, idx) => (
              <a key={idx} href="/ai" className="group block p-8 rounded-[2rem] border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all" data-testid={`service-${idx}`}>
                <h3 className="text-lg font-serif mb-2 group-hover:translate-x-1 transition-transform">{service.name}</h3>
                <p className="text-sm text-foreground/50 font-light leading-relaxed">{service.desc}</p>
              </a>
            ))}
          </div>
        </section>

        {/* Knowledge Hub */}
        <section className="py-14 border-t border-border/40" data-testid="section-resources">
          <div className="bg-foreground text-background rounded-[3rem] p-10 md:p-16 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-background/10 to-transparent opacity-20 pointer-events-none" />
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-serif tracking-tight mb-4">The Knowledge Hub</h2>
              <p className="text-lg text-background/70 mb-8 font-light leading-relaxed">Access our complete repository of AI use cases, implementation frameworks, executive primers, and IT strategy articles.</p>
              <a href="/ideas" className="inline-flex items-center gap-2 px-8 py-4 bg-background text-foreground rounded-full hover:bg-background/90 transition-all hover:scale-105 font-medium text-sm shadow-xl">
                Enter the Hub <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="py-14 border-t border-border/40" data-testid="section-contact">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-serif tracking-tight mb-4">Start your transformation.</h2>
            <p className="text-lg text-foreground/60 mb-8 font-light">Let's discuss your IT infrastructure and map out a pragmatic AI approach.</p>
            <a href="/onboarding">
              <Button className="h-14 px-10 rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium text-base shadow-xl shadow-foreground/10 hover:scale-105 transition-all" data-testid="button-send">
                Start Strategy Assessment <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 py-8" data-testid="footer">
        <div className="mx-auto max-w-7xl px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-foreground/40 font-medium tracking-widest uppercase">
          <p>© {new Date().getFullYear()} {brand.name}. IT & AI ADVISORY.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition-colors">LinkedIn</a>
            <a href="#" className="hover:text-foreground transition-colors">Twitter</a>
            <a href="/onboarding" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
