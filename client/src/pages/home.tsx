import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

/* ─────────────────────────────────────────────
   Curator.io tweet feed
───────────────────────────────────────────── */
function CuratorFeed() {
  useEffect(() => {
    if (document.getElementById("curator-script")) return;
    const s = document.createElement("script");
    s.id = "curator-script";
    s.async = true;
    s.charset = "UTF-8";
    s.src = "https://cdn.curator.io/published/334adab4-f87d-4796-959a-19fed67d8190.js";
    document.body.appendChild(s);
  }, []);
  return (
    <>
      <style>{`
        #curator-feed-default-feed-layout .crt-grid{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:16px!important}
        #curator-feed-default-feed-layout .crt-grid-col{width:100%!important;padding:0!important}
        @media(max-width:640px){#curator-feed-default-feed-layout .crt-grid{grid-template-columns:1fr!important}}
      `}</style>
      <div id="curator-feed-default-feed-layout" data-testid="curator-feed">
        <a href="https://curator.io" target="_blank" rel="noopener noreferrer" className="crt-logo crt-tag">Powered by Curator.io</a>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────
   Kagi business news
───────────────────────────────────────────── */
type Story = { title: string; summary: string; url: string; image?: string; domain?: string; sources?: number; emoji?: string };

function NewsGrid() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("https://miru.humanagency.co/api/kagi-news?category=business")
      .then(r => r.json()).then(d => { if (d.stories) setStories(d.stories.slice(0, 6)); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <p style={T.muted}>Loading…</p>;
  if (!stories.length) return <p style={T.muted}>No stories available right now.</p>;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }} className="sm:grid-cols-1" data-testid="news-grid">
      {stories.map((s, i) => (
        <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" style={T.newsCard} className="hover:shadow-lg transition-shadow" data-testid={`news-card-${i}`}>
          {s.image
            ? <img src={s.image} alt="" style={{ width: "100%", height: 130, objectFit: "cover" }} onError={e => (e.currentTarget.style.display = "none")} />
            : <div style={{ height: 64, background: "#f4f4f4", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>{s.emoji || "📰"}</div>}
          <div style={{ padding: "12px 14px 14px" }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#111", lineHeight: 1.35, marginBottom: 5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{s.title}</p>
            <p style={{ fontSize: 12, color: "#888" }}>{s.domain}{s.sources && s.sources > 1 ? ` · ${s.sources} sources` : ""}</p>
          </div>
        </a>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Tokens / mini design system
───────────────────────────────────────────── */
const T = {
  page:    { fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", background: "#fafaf9", color: "#111", lineHeight: 1.6, WebkitFontSmoothing: "antialiased" as const },
  wrap:    { maxWidth: 1060, margin: "0 auto", padding: "0 24px" } as React.CSSProperties,
  sec:     { maxWidth: 1060, margin: "0 auto", padding: "0 24px 80px" } as React.CSSProperties,
  divider: { borderBottom: "1px solid #e8e8e8", paddingBottom: 14, marginBottom: 28, display: "flex", alignItems: "baseline", gap: 12 } as React.CSSProperties,
  label:   { fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: "#999" },
  h2:      { fontSize: 18, fontWeight: 800, letterSpacing: "-0.4px", color: "#111" },
  muted:   { fontSize: 14, color: "#777", lineHeight: 1.6 } as React.CSSProperties,
  chip:    (color: string, bg: string) => ({ display: "inline-block", fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 50, background: bg, color }) as React.CSSProperties,
  newsCard:{ display: "flex", flexDirection: "column" as const, background: "#fff", border: "1px solid #e8e8e8", borderRadius: 14, overflow: "hidden", textDecoration: "none" } as React.CSSProperties,
};

/* ─────────────────────────────────────────────
   IDEAS
───────────────────────────────────────────── */
const IDEAS = [
  { emoji: "🧠", title: "AI co-pilot for UK small businesses", area: "AI / SME", status: "Exploring" },
  { emoji: "📍", title: "A price oracle for everyday life", area: "Local data", status: "Exploring" },
  { emoji: "🤝", title: "Shared intelligence for small communities", area: "Community", status: "Exploring" },
  { emoji: "📋", title: "Intelligence briefs for life decisions", area: "Decisions", status: "Exploring" },
  { emoji: "🔍", title: "AI recruiter for niche tech talent", area: "Talent", status: "Building" },
  { emoji: "📡", title: "Signal — personal AI news briefing", area: "Media / AI", status: "Soon" },
];

const statusStyle = (s: string): React.CSSProperties =>
  s === "Building"   ? T.chip("#065f46", "#d1fae5")
  : s === "Soon"     ? T.chip("#92400e", "#fef3c7")
  : /* Exploring */    T.chip("#6b7280", "#f3f4f6");

/* ─────────────────────────────────────────────
   PAGE
───────────────────────────────────────────── */
export function TopNav() { return null; }   // Nav is baked into this page's header

export default function HomePage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const subscribe = useMutation({
    mutationFn: (e: string) => apiRequest("POST", "/api/newsletter", { email: e }),
    onSuccess: () => setDone(true),
  });

  return (
    <div style={T.page} data-testid="page-home">

      {/* Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* ── Header ── */}
      <header style={{ borderBottom: "1px solid #e8e8e8", background: "#fff", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ ...T.wrap, height: 58, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <a href="/" style={{ fontSize: 16, fontWeight: 900, letterSpacing: "-0.5px", color: "#111", textDecoration: "none" }} data-testid="link-home">
            Human<span style={{ color: "#dc2626" }}>Agency</span>
          </a>
          <nav style={{ display: "flex", gap: 24 }}>
            {[["#miru","Miru"],["#tweets","Tweets"],["#news","News"],["#ideas","Ideas"],["#talent","Talent"],["#newsletter","Newsletter"],["#contact","Contact"]].map(([href,label]) => (
              <a key={href} href={href} style={{ fontSize: 13, fontWeight: 500, color: "#777", textDecoration: "none" }}
                onMouseOver={e => (e.currentTarget.style.color="#111")}
                onMouseOut={e => (e.currentTarget.style.color="#777")}
              >{label}</a>
            ))}
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <div style={{ ...T.wrap, padding: "56px 24px 48px", textAlign: "center" }}>
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.4px", textTransform: "uppercase", color: "#dc2626", marginBottom: 16 }}>Personal AI Lab</p>
        <h1 style={{ fontSize: "clamp(26px, 3.5vw, 42px)", fontWeight: 900, letterSpacing: "-1px", lineHeight: 1.15, maxWidth: 580, margin: "0 auto", color: "#111" }}>
          Building intelligence tools for better decisions.
        </h1>
        <p style={{ marginTop: 14, fontSize: 15, color: "#777", maxWidth: 460, margin: "14px auto 0", lineHeight: 1.65 }}>
          AI experiments, startup ideas, and writing on technology and human agency.
        </p>
        <div style={{ marginTop: 28, display: "flex", gap: 12, justifyContent: "center" }}>
          <a href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer"
            style={{ fontSize: 14, fontWeight: 700, padding: "10px 22px", borderRadius: 50, background: "#111", color: "#fff", textDecoration: "none" }}
            data-testid="link-miru-hero">Try Miru →</a>
          <a href="#newsletter"
            style={{ fontSize: 14, fontWeight: 600, padding: "10px 22px", borderRadius: 50, background: "#f0f0f0", color: "#111", textDecoration: "none" }}>
            Subscribe</a>
        </div>
      </div>

      {/* ── Miru ── */}
      <section style={T.sec} id="miru" data-testid="section-miru">
        <div style={T.divider}>
          <span style={T.h2}>Miru</span>
          <span style={T.label}>AI Experiments · Live</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Feature tile */}
          <a href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer"
            style={{ background: "#111", color: "#fff", borderRadius: 20, padding: "36px 32px", textDecoration: "none", display: "flex", flexDirection: "column", gap: 0 }}
            className="hover:-translate-y-1 hover:shadow-2xl transition-all col-span-1"
            data-testid="link-miru">
            <span style={{ fontSize: 40, marginBottom: 18 }}>👁</span>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,.4)", marginBottom: 8 }}>Live Tool</p>
            <h2 style={{ fontSize: 28, fontWeight: 900, letterSpacing: "-0.6px", marginBottom: 10 }}>Miru</h2>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,.6)", lineHeight: 1.65, flex: 1 }}>
              Local intelligence for the UK. Fuel prices, area reports, company intel, and a personal knowledge library — all powered by AI.
            </p>
            <span style={{ marginTop: 28, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.15)", padding: "9px 18px", borderRadius: 50, width: "fit-content" }}>Open Miru →</span>
          </a>
          {/* Feature list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { icon: "🏠", t: "Area Reports", d: "House prices, schools, pubs, transport — know a neighbourhood before you move." },
              { icon: "💼", t: "Company Intel", d: "Overview, news, open roles — prep for any meeting or interview in seconds." },
              { icon: "📚", t: "Personal Library", d: "Upload PDFs, notes, contracts — then chat with your own documents." },
              { icon: "⛽", t: "Fuel Prices", d: "Live local fuel prices so you never overpay at the pump." },
            ].map((f, i) => (
              <a key={i} href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer"
                style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 14, padding: "16px 18px", display: "flex", gap: 14, alignItems: "flex-start", textDecoration: "none" }}
                className="hover:shadow-md transition-shadow" data-testid={`miru-feature-${i}`}>
                <span style={{ fontSize: 22, lineHeight: 1, marginTop: 1 }}>{f.icon}</span>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "#111", marginBottom: 3 }}>{f.t}</p>
                  <p style={{ fontSize: 13, color: "#777", lineHeight: 1.5 }}>{f.d}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tweets ── */}
      <section style={T.sec} id="tweets" data-testid="section-tweets">
        <div style={T.divider}>
          <span style={T.h2}>Latest Tweets</span>
          <a href="https://x.com/mekalav" target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "#777", marginLeft: "auto", textDecoration: "none" }}>@mekalav →</a>
        </div>
        <CuratorFeed />
      </section>

      {/* ── News ── */}
      <section style={T.sec} id="news" data-testid="section-news">
        <div style={T.divider}>
          <span style={T.h2}>Business News</span>
          <span style={T.label}>via Kagi</span>
        </div>
        <NewsGrid />
      </section>

      {/* ── Ideas Database ── */}
      <section style={T.sec} id="ideas" data-testid="section-ideas">
        <div style={T.divider}>
          <span style={T.h2}>Ideas Database</span>
          <span style={T.label}>Startups &amp; AI</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* column headers */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 100px", gap: 12, padding: "0 4px 10px", borderBottom: "1px solid #e8e8e8", marginBottom: 4 }}>
            {["Idea","Area","Status"].map(h => <span key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase" as const, color: "#bbb" }}>{h}</span>)}
          </div>
          {IDEAS.map((idea, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 120px 100px", gap: 12, alignItems: "center", padding: "14px 4px", borderBottom: i < IDEAS.length - 1 ? "1px solid #f0f0f0" : "none" }} data-testid={`idea-${i}`}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <span style={{ fontSize: 18, lineHeight: 1.4 }}>{idea.emoji}</span>
                <span style={{ fontSize: 15, fontWeight: 600, color: "#111" }}>{idea.title}</span>
              </div>
              <span style={{ fontSize: 12, color: "#888" }}>{idea.area}</span>
              <span style={statusStyle(idea.status)}>{idea.status}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── AI Talent Scout ── */}
      <section style={T.sec} id="talent" data-testid="section-talent">
        <div style={T.divider}>
          <span style={T.h2}>AI Talent Scout</span>
          <span style={{ ...T.chip("#065f46", "#d1fae5"), fontSize: 11 }}>Building</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 20, padding: "32px" }}>
            <span style={{ fontSize: 36, display: "block", marginBottom: 18 }}>🎯</span>
            <h3 style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.4px", marginBottom: 10, color: "#111" }}>Find rare AI talent, fast</h3>
            <p style={{ fontSize: 14, color: "#777", lineHeight: 1.7, marginBottom: 20 }}>
              Stop wading through LinkedIn. Describe the role, the skills, the culture — and get a shortlist of people who actually fit. Built for startups and growing teams who need the right AI and tech talent without a big recruitment budget.
            </p>
            <a href="mailto:hello@humanagency.co?subject=AI Talent Scout"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, padding: "10px 18px", borderRadius: 50, background: "#111", color: "#fff", textDecoration: "none" }}
              data-testid="link-talent-cta">Get early access →</a>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { icon: "🔍", t: "Role-based matching", d: "Describe what you need in plain English — AI maps it to real candidates." },
              { icon: "🧩", t: "Niche skill discovery", d: "Find people with rare combinations: AI + domain expertise + culture fit." },
              { icon: "⚡", t: "Fast shortlists", d: "Get a vetted shortlist in hours, not weeks." },
              { icon: "💬", t: "Warm introductions", d: "We make the introduction — you skip the cold outreach." },
            ].map((f, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 14, padding: "16px 18px", display: "flex", gap: 14 }} data-testid={`talent-feature-${i}`}>
                <span style={{ fontSize: 20 }}>{f.icon}</span>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "#111", marginBottom: 2 }}>{f.t}</p>
                  <p style={{ fontSize: 13, color: "#777", lineHeight: 1.5 }}>{f.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter ── */}
      <section style={{ maxWidth: 1060, margin: "0 auto", padding: "0 24px 80px" }} id="newsletter" data-testid="section-newsletter">
        <div style={{ background: "#4f46e5", borderRadius: 20, padding: "48px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32, flexWrap: "wrap" as const }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.2px", textTransform: "uppercase" as const, color: "rgba(255,255,255,.45)", marginBottom: 10 }}>Newsletter</p>
            <h2 style={{ fontSize: 24, fontWeight: 900, color: "#fff", letterSpacing: "-0.6px", marginBottom: 6 }}>The Human Agency Letter</h2>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,.6)", maxWidth: 380, lineHeight: 1.65 }}>
              Occasional writing on AI, technology, startups, and the tools that make us sharper. No spam, unsubscribe anytime.
            </p>
          </div>
          {done ? (
            <p style={{ color: "#fff", fontWeight: 700, fontSize: 16 }} data-testid="text-subscribed">✓ You're on the list!</p>
          ) : (
            <form onSubmit={e => { e.preventDefault(); if (email) subscribe.mutate(email); }} style={{ display: "flex", gap: 10, flexWrap: "wrap" as const }}>
              <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required
                data-testid="input-email"
                style={{ fontFamily: "Inter,sans-serif", fontSize: 14, padding: "12px 16px", borderRadius: 12, border: "none", outline: "none", width: 230, background: "rgba(255,255,255,.15)", color: "#fff" }} />
              <button type="submit" disabled={subscribe.isPending} data-testid="button-subscribe"
                style={{ fontFamily: "Inter,sans-serif", fontSize: 14, fontWeight: 700, padding: "12px 24px", borderRadius: 12, border: "none", background: "#fff", color: "#4f46e5", cursor: "pointer" }}>
                {subscribe.isPending ? "…" : "Subscribe"}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ── Contact ── */}
      <section style={{ maxWidth: 1060, margin: "0 auto", padding: "0 24px 96px" }} id="contact" data-testid="section-contact">
        <div style={T.divider}>
          <span style={T.h2}>Contact</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {[
            { icon: "✉️", label: "Email", value: "hello@humanagency.co", href: "mailto:hello@humanagency.co" },
            { icon: "𝕏",  label: "X / Twitter",  value: "@mekalav",             href: "https://x.com/mekalav" },
            { icon: "👁", label: "Miru",          value: "miru.humanagency.co", href: "https://miru.humanagency.co" },
          ].map((c, i) => (
            <a key={i} href={c.href} target={c.href.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer"
              style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 16, padding: "24px", textDecoration: "none", display: "flex", gap: 14, alignItems: "center" }}
              className="hover:shadow-md transition-shadow" data-testid={`contact-${i}`}>
              <span style={{ fontSize: 24 }}>{c.icon}</span>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase" as const, color: "#bbb", marginBottom: 4 }}>{c.label}</p>
                <p style={{ fontSize: 14, fontWeight: 600, color: "#111" }}>{c.value}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ borderTop: "1px solid #e8e8e8", background: "#fff" }} data-testid="footer">
        <div style={{ ...T.wrap, height: 52, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <p style={{ fontSize: 13, color: "#bbb" }}>© {new Date().getFullYear()} Human Agency</p>
          <div style={{ display: "flex", gap: 20 }}>
            {[["https://miru.humanagency.co","Miru"],["https://x.com/mekalav","X"],["mailto:hello@humanagency.co","Email"]].map(([href, label]) => (
              <a key={label} href={href} target={href.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer"
                style={{ fontSize: 13, color: "#bbb", textDecoration: "none" }}
                onMouseOver={e => (e.currentTarget.style.color="#111")}
                onMouseOut={e => (e.currentTarget.style.color="#bbb")}
              >{label}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
