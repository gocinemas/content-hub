import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Moon, Sun, Laptop } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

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
          <span className="text-sm font-medium" data-testid="text-brand">Human Agency</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex" data-testid="nav-primary">
          {items.map((it) => {
            const active = location === it.href;
            return (
              <Link key={it.href} href={it.href} data-testid={`link-nav-${it.label.toLowerCase()}`} className={`text-sm transition-colors ${active ? "text-foreground font-medium" : "text-foreground/45 hover:text-foreground"}`}>
                {it.label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </div>
  );
}

type NewsStory = {
  title: string;
  summary: string;
  url: string;
  image?: string;
  domain?: string;
  sources?: number;
  emoji?: string;
};

function BusinessNews() {
  const [stories, setStories] = useState<NewsStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://miru.humanagency.co/api/kagi-news?category=business")
      .then(r => r.json())
      .then(d => { if (d.stories) setStories(d.stories); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ fontSize: 13, color: "#999" }}>Loading…</p>;
  if (!stories.length) return null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }} data-testid="news-grid">
      {stories.slice(0, 6).map((s, i) => (
        <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
          style={{ display: "flex", flexDirection: "column", background: "#fff", border: "1px solid #ebebeb", borderRadius: 16, overflow: "hidden", textDecoration: "none" }}
          className="hover:shadow-md transition-shadow"
          data-testid={`news-${i}`}
        >
          {s.image
            ? <img src={s.image} alt="" style={{ width: "100%", height: 140, objectFit: "cover" }} onError={(e) => (e.currentTarget.style.display = "none")} />
            : <div style={{ height: 72, background: "#f9f8f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>{s.emoji || "📰"}</div>
          }
          <div style={{ padding: "12px 14px 14px" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#111", lineHeight: 1.35, marginBottom: 6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{s.title}</div>
            <div style={{ fontSize: 13, color: "#666", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{s.summary}</div>
            <div style={{ marginTop: 8, fontSize: 11, color: "#999" }}>{s.domain}{s.sources && s.sources > 1 ? ` · ${s.sources} sources` : ""}</div>
          </div>
        </a>
      ))}
    </div>
  );
}

function CuratorFeed() {
  useEffect(() => {
    if (document.getElementById("curator-script")) return;
    const script = document.createElement("script");
    script.id = "curator-script";
    script.async = true;
    script.charset = "UTF-8";
    script.src = "https://cdn.curator.io/published/334adab4-f87d-4796-959a-19fed67d8190.js";
    document.body.appendChild(script);
  }, []);

  return (
    <>
      <style>{`
        #curator-feed-default-feed-layout .crt-grid { display:grid !important; grid-template-columns:repeat(3,1fr) !important; gap:16px !important; }
        #curator-feed-default-feed-layout .crt-grid-col { width:100% !important; padding:0 !important; }
        @media(max-width:640px) { #curator-feed-default-feed-layout .crt-grid { grid-template-columns:1fr !important; } }
      `}</style>
      <div id="curator-feed-default-feed-layout" data-testid="curator-feed">
        <a href="https://curator.io" target="_blank" rel="noopener noreferrer" className="crt-logo crt-tag">Powered by Curator.io</a>
      </div>
    </>
  );
}

const S: Record<string, React.CSSProperties> = {
  page:        { fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", background: "#f9f8f6", color: "#111", lineHeight: 1.6, WebkitFontSmoothing: "antialiased" as any },
  inner:       { maxWidth: 1100, margin: "0 auto", padding: "0 24px" },
  hero:        { maxWidth: 1100, margin: "0 auto", padding: "52px 24px 44px", textAlign: "center" as const, display: "flex", flexDirection: "column" as const, alignItems: "center" },
  heroLabel:   { display: "inline-block", fontSize: 12, fontWeight: 700, letterSpacing: "1.2px", textTransform: "uppercase" as const, color: "#dc2626", marginBottom: 16 },
  h1:          { fontSize: "clamp(24px, 3vw, 36px)", fontWeight: 800, letterSpacing: "-0.8px", lineHeight: 1.2, maxWidth: 600, color: "#111" },
  heroP:       { marginTop: 12, fontSize: 15, color: "#666", maxWidth: 480, lineHeight: 1.65 },
  section:     { maxWidth: 1100, margin: "0 auto", padding: "0 24px 72px" },
  sectionHead: { display: "flex", alignItems: "baseline", gap: 12, marginBottom: 24, paddingBottom: 14, borderBottom: "1px solid #ebebeb" },
  sectionTitle:{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px" },
  sectionCount:{ fontSize: 13, color: "#666", fontWeight: 500 },
  cards:       { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 },
  featCard:    { background: "#111", color: "#fff", borderRadius: 20, padding: 32, display: "flex", flexDirection: "column" as const, textDecoration: "none", transition: "transform .2s, box-shadow .2s" },
  card:        { background: "#fff", border: "1px solid #ebebeb", borderRadius: 20, padding: 28, display: "flex", flexDirection: "column" as const },
  cardIcon:    { fontSize: 28, marginBottom: 14 },
  cardTag:     { fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: "#666", marginBottom: 6 },
  cardTagWhite:{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: "rgba(255,255,255,.45)", marginBottom: 6 },
  cardH3:      { fontSize: 18, fontWeight: 700, letterSpacing: "-0.3px", marginBottom: 8, color: "#111" },
  cardH3White: { fontSize: 24, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 10, color: "#fff" },
  cardP:       { fontSize: 14, color: "#666", lineHeight: 1.65, flex: 1 },
  cardPWhite:  { fontSize: 14, color: "rgba(255,255,255,.65)", lineHeight: 1.65, flex: 1 },
  pill:        { marginTop: 18, display: "inline-block", fontSize: 11, fontWeight: 600, padding: "5px 12px", borderRadius: 50, width: "fit-content" },
  pillSoon:    { background: "#f3f4f6", color: "#6b7280" },
  pillLive:    { background: "#d1fae5", color: "#065f46" },
  pillNew:     { background: "#fef3c7", color: "#92400e" },
  featLink:    { marginTop: 24, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: "#fff", background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.18)", padding: "9px 18px", borderRadius: 50, width: "fit-content" },
  nlStrip:     { background: "#4f46e5", borderRadius: 20, padding: "36px 44px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 28, flexWrap: "wrap" as const, marginBottom: 72 },
  nlH2:        { fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: "-0.5px" },
  nlP:         { fontSize: 14, color: "rgba(255,255,255,.65)", marginTop: 4 },
  dbRow:       { display: "grid", gridTemplateColumns: "1fr 120px 100px", gap: 12, alignItems: "center", padding: "13px 4px", borderBottom: "1px solid #ebebeb" },
  footer:      { borderTop: "1px solid #ebebeb", background: "#fff" },
  footInner:   { maxWidth: 1100, margin: "0 auto", padding: "24px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" as const, gap: 12 },
};

export default function HomePage() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const subscribeMutation = useMutation({
    mutationFn: async (email: string) => {
      await apiRequest("POST", "/api/newsletter", { email });
    },
    onSuccess: () => setSubscribed(true),
  });

  return (
    <div style={S.page} data-testid="page-home">
      {/* Header */}
      <header style={{ borderBottom: "1px solid #ebebeb", background: "#fff", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ ...S.inner, height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <a href="/" style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.5px", color: "#111", textDecoration: "none" }} data-testid="link-home">
            Human<span style={{ color: "#dc2626" }}>Agency</span>
          </a>
          <nav style={{ display: "flex", gap: 28 }}>
            <a href="#tools"    style={{ fontSize: 14, fontWeight: 500, color: "#666" }}>Tools</a>
            <a href="#tweets"   style={{ fontSize: 14, fontWeight: 500, color: "#666" }}>Tweets</a>
            <a href="#articles" style={{ fontSize: 14, fontWeight: 500, color: "#666" }}>Articles</a>
            <a href="#ideas"    style={{ fontSize: 14, fontWeight: 500, color: "#666" }}>Ideas DB</a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section style={S.hero} data-testid="section-hero">
        <span style={S.heroLabel}>Human Agency</span>
        <h1 style={S.h1}>Tools and thinking for people who want to understand more.</h1>
        <p style={S.heroP}>Intelligence tools, ideas, and writing at the intersection of technology and human decision-making.</p>
      </section>

      {/* Tools */}
      <section style={S.section} id="tools" data-testid="section-tools">
        <div style={S.sectionHead}>
          <span style={S.sectionTitle}>Tools</span>
          <span style={S.sectionCount}>1 live</span>
        </div>
        <div style={S.cards}>
          <a href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer" style={S.featCard} className="hover:-translate-y-1 hover:shadow-2xl transition-all" data-testid="link-miru">
            <div style={{ fontSize: 36, marginBottom: 18 }}>👁</div>
            <div style={S.cardTagWhite}>Live Tool</div>
            <h3 style={S.cardH3White}>Miru</h3>
            <p style={S.cardPWhite}>Local intelligence for the UK. Fuel prices, area reports, company intel and a personal knowledge library — all in one place.</p>
            <span style={S.featLink}>Open Miru →</span>
          </a>

          <div style={S.card} className="hover:-translate-y-0.5 hover:shadow-lg transition-all">
            <div style={S.cardIcon}>🗂</div>
            <div style={S.cardTag}>Coming Soon</div>
            <h3 style={S.cardH3}>Compass</h3>
            <p style={S.cardP}>A decision-making tool that helps you think through complex choices using structured frameworks and AI reasoning.</p>
            <span style={{ ...S.pill, ...S.pillSoon }}>In development</span>
          </div>

          <div style={S.card} className="hover:-translate-y-0.5 hover:shadow-lg transition-all">
            <div style={S.cardIcon}>📡</div>
            <div style={S.cardTag}>Coming Soon</div>
            <h3 style={S.cardH3}>Signal</h3>
            <p style={S.cardP}>A personal news briefing that filters signal from noise across topics you actually care about.</p>
            <span style={{ ...S.pill, ...S.pillSoon }}>In development</span>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <div style={{ ...S.inner, paddingBottom: 0 }}>
        <div style={S.nlStrip} data-testid="section-newsletter">
          <div>
            <h2 style={S.nlH2}>The Human Agency Letter</h2>
            <p style={S.nlP}>Occasional writing on technology, intelligence, and better decisions.</p>
          </div>
          {subscribed ? (
            <p style={{ color: "#fff", fontWeight: 600, fontSize: 15 }} data-testid="text-subscribed">✓ You're subscribed!</p>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); if (email) subscribeMutation.mutate(email); }} style={{ display: "flex", gap: 10, flexWrap: "wrap" as const }}>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                data-testid="input-email"
                style={{ fontFamily: "Inter, sans-serif", fontSize: 14, padding: "11px 16px", borderRadius: 12, border: "none", outline: "none", width: 220, background: "rgba(255,255,255,.15)", color: "#fff" }}
              />
              <button type="submit" disabled={subscribeMutation.isPending} data-testid="button-subscribe"
                style={{ fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 700, padding: "11px 22px", borderRadius: 12, border: "none", background: "#fff", color: "#4f46e5", cursor: "pointer" }}>
                {subscribeMutation.isPending ? "Subscribing…" : "Subscribe"}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Latest Tweets */}
      <section style={{ ...S.section, paddingTop: 72 }} id="tweets" data-testid="section-tweets">
        <div style={S.sectionHead}>
          <span style={S.sectionTitle}>Latest Tweets</span>
        </div>
        <CuratorFeed />
      </section>

      {/* Business News */}
      <section style={{ ...S.section, paddingTop: 72 }} id="news" data-testid="section-news">
        <div style={S.sectionHead}>
          <span style={S.sectionTitle}>Business News</span>
          <span style={S.sectionCount}>via Kagi</span>
        </div>
        <BusinessNews />
      </section>

      {/* Articles */}
      <section style={{ ...S.section, paddingTop: 72 }} id="articles" data-testid="section-articles">
        <div style={S.sectionHead}>
          <span style={S.sectionTitle}>Articles</span>
          <a href="/newsletter" style={{ fontSize: 13, color: "#666", marginLeft: "auto" }}>View all →</a>
        </div>
        <div style={S.cards}>
          {[
            { icon: "✍️", tag: "Essay", title: "What does it mean to have agency?", desc: "On the difference between being informed and being empowered — and the tools that close the gap." },
            { icon: "🔬", tag: "Analysis", title: "Local intelligence in the age of AI", desc: "Why hyper-local, real-world data is becoming more valuable as general AI knowledge becomes commoditised." },
            { icon: "💡", tag: "Perspective", title: "The second brain is not enough", desc: "Personal knowledge management tools are everywhere. What they're missing is the ability to act on what you know." },
          ].map((a, i) => (
            <div key={i} style={S.card} data-testid={`article-${i}`}>
              <div style={S.cardIcon}>{a.icon}</div>
              <div style={S.cardTag}>{a.tag}</div>
              <h3 style={S.cardH3}>{a.title}</h3>
              <p style={S.cardP}>{a.desc}</p>
              <span style={{ ...S.pill, ...S.pillSoon }}>Coming soon</span>
            </div>
          ))}
        </div>
      </section>

      {/* Use Cases */}
      <section style={S.section} id="usecases" data-testid="section-usecases">
        <div style={S.sectionHead}>
          <span style={S.sectionTitle}>Use Cases</span>
          <span style={S.sectionCount}>Real examples</span>
        </div>
        <div style={S.cards}>
          {[
            { icon: "🏠", tag: "Miru · Area Report", title: "Researching a neighbourhood before moving", desc: "House price trends, nearby schools, local pubs and transport — everything you need before committing to a move." },
            { icon: "💼", tag: "Miru · Company Intel", title: "Preparing for a job interview or meeting", desc: "Instantly understand a company's overview, key facts, recent news and open roles before you walk in the door." },
            { icon: "📚", tag: "Miru · Library", title: "Chatting with your own documents", desc: "Upload contracts, PDFs, notes and research — then ask questions and get answers pulled directly from your own files." },
          ].map((u, i) => (
            <a key={i} href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer" style={{ ...S.card, textDecoration: "none" }} className="hover:-translate-y-0.5 hover:shadow-lg transition-all" data-testid={`usecase-${i}`}>
              <div style={S.cardIcon}>{u.icon}</div>
              <div style={S.cardTag}>{u.tag}</div>
              <h3 style={S.cardH3}>{u.title}</h3>
              <p style={S.cardP}>{u.desc}</p>
              <span style={{ ...S.pill, ...S.pillLive }}>Live in Miru</span>
            </a>
          ))}
        </div>
      </section>

      {/* Ideas Database */}
      <section style={S.section} id="ideas" data-testid="section-ideas">
        <div style={S.sectionHead}>
          <span style={S.sectionTitle}>Ideas Database</span>
          <a href="/ideas" style={{ fontSize: 13, color: "#666", marginLeft: "auto" }}>View all →</a>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 100px", gap: 12, padding: "0 4px 10px", borderBottom: "1px solid #ebebeb", marginBottom: 8 }}>
          {["Idea", "Area", "Status"].map(h => (
            <span key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase", color: "#666" }}>{h}</span>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {[
            { title: "A price oracle for everyday life", desc: "Compare what you pay — fuel, rent, a tradesman — against a real-time local benchmark.", area: "Local data" },
            { title: "Shared intelligence for small communities", desc: "Neighbourhood knowledge bases — best plumber, hidden gem café, local watchlist.", area: "Community" },
            { title: "Intelligence briefs for life decisions", desc: "Buying a house, changing jobs — AI briefings that surface what you don't know to ask.", area: "Decisions" },
          ].map((idea, i) => (
            <div key={i} style={{ ...S.dbRow, borderBottom: i < 2 ? "1px solid #ebebeb" : "none" }} data-testid={`idea-${i}`}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: "#111", marginBottom: 3 }}>{idea.title}</div>
                <div style={{ fontSize: 13, color: "#666", lineHeight: 1.5 }}>{idea.desc}</div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 500, color: "#666" }}>{idea.area}</span>
              <span style={{ ...S.pill, ...S.pillNew, marginTop: 0 }}>Exploring</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={S.footer} data-testid="footer">
        <div style={S.footInner}>
          <p style={{ fontSize: 13, color: "#666" }}>© {new Date().getFullYear()} Human Agency</p>
          <div style={{ display: "flex", gap: 20 }}>
            <a href="https://miru.humanagency.co" style={{ fontSize: 13, color: "#666" }} target="_blank" rel="noopener noreferrer">Miru</a>
            <a href="https://x.com/mekalav" style={{ fontSize: 13, color: "#666" }} target="_blank" rel="noopener noreferrer">X</a>
            <a href="mailto:hello@humanagency.co" style={{ fontSize: 13, color: "#666" }}>Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
