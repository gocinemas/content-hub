import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

/* ── Curator.io ── */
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
        #curator-feed-default-feed-layout .crt-grid{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:12px!important}
        #curator-feed-default-feed-layout .crt-grid-col{width:100%!important;padding:0!important}
        #curator-feed-default-feed-layout .crt-post{border-radius:12px!important;border:1px solid #ebebeb!important}
        @media(max-width:640px){#curator-feed-default-feed-layout .crt-grid{grid-template-columns:1fr!important}}
      `}</style>
      <div id="curator-feed-default-feed-layout" data-testid="curator-feed">
        <a href="https://curator.io" target="_blank" rel="noopener noreferrer" className="crt-logo crt-tag">Powered by Curator.io</a>
      </div>
    </>
  );
}

/* ── Kagi news ── */
type Story = { title: string; summary: string; url: string; image?: string; domain?: string; sources?: number; emoji?: string };

const NEWS_CATS = [
  { key: "business",    label: "Business"    },
  { key: "technology",  label: "Technology"  },
  { key: "ai",          label: "AI"          },
  { key: "world",       label: "World"       },
  { key: "science",     label: "Science"     },
  { key: "startups",    label: "Startups"    },
];

const storyCache: Record<string, Story[]> = {};

function NewsGrid() {
  const [cat, setCat] = useState("business");
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (storyCache[cat]) { setStories(storyCache[cat]); setLoading(false); return; }
    setLoading(true);
    fetch(`/api/news?category=${cat}`)
      .then(r => r.json())
      .then(d => { const s = (d.stories || []).slice(0, 6); storyCache[cat] = s; setStories(s); })
      .catch(() => setStories([]))
      .finally(() => setLoading(false));
  }, [cat]);

  return (
    <div>
      {/* Category tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" as const }}>
        {NEWS_CATS.map(c => (
          <button key={c.key} onClick={() => setCat(c.key)} data-testid={`tab-${c.key}`}
            style={{
              fontSize: 13, fontWeight: cat === c.key ? 700 : 500,
              padding: "6px 14px", borderRadius: 50, border: "1px solid",
              borderColor: cat === c.key ? "#111" : "#e0e0e0",
              background: cat === c.key ? "#111" : "#fff",
              color: cat === c.key ? "#fff" : "#666",
              cursor: "pointer", transition: "all .15s",
            }}>
            {c.label}
          </button>
        ))}
      </div>
      {/* Stories */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, border: "1px solid #ebebeb", borderRadius: 16, overflow: "hidden", background: "#ebebeb" }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{ background: "#fff", padding: "18px 20px", height: 72 }}>
              <div style={{ height: 14, background: "#f0f0f0", borderRadius: 6, marginBottom: 8 }} />
              <div style={{ height: 10, background: "#f5f5f5", borderRadius: 6, width: "60%" }} />
            </div>
          ))}
        </div>
      ) : stories.length === 0 ? (
        <p style={{ color: "#999", fontSize: 13 }}>No stories available right now.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, border: "1px solid #ebebeb", borderRadius: 16, overflow: "hidden", background: "#ebebeb" }}>
          {stories.map((s, i) => (
            <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
              style={{ background: "#fff", padding: "18px 20px", textDecoration: "none", display: "flex", flexDirection: "column", gap: 6 }}
              className="hover:bg-stone-50 transition-colors" data-testid={`news-${i}`}>
              <p style={{ fontSize: 14, fontWeight: 650, color: "#111", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{s.title}</p>
              <p style={{ fontSize: 12, color: "#aaa" }}>{s.domain}{s.sources && s.sources > 1 ? ` · ${s.sources} sources` : ""}</p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Data ── */
const IDEAS = [
  { title: "AI co-pilot for UK small businesses",      area: "AI / SME",    status: "Exploring" },
  { title: "A price oracle for everyday life",          area: "Local data",  status: "Exploring" },
  { title: "Shared intelligence for small communities", area: "Community",   status: "Exploring" },
  { title: "Signal — personal AI news briefing",        area: "Media",       status: "Building"  },
  { title: "Intelligence briefs for life decisions",    area: "Decisions",   status: "Exploring" },
  { title: "Compass — structured decision making",      area: "Productivity",status: "Soon"      },
];

const EXPERTS = [
  { name: "Sam Altman",        role: "CEO, OpenAI",             focus: "AGI / Foundation Models",   x: "sama"           },
  { name: "Andrej Karpathy",   role: "Independent researcher",  focus: "LLMs / AI Education",        x: "karpathy"       },
  { name: "Demis Hassabis",    role: "CEO, Google DeepMind",    focus: "Science + AGI",              x: "demishassabis"  },
  { name: "Yann LeCun",        role: "Chief AI Scientist, Meta",focus: "World Models / Research",    x: "ylecun"         },
  { name: "Emad Mostaque",     role: "Founder, Stability AI",   focus: "Open Source AI",             x: "emostaque"      },
  { name: "Ethan Mollick",     role: "Professor, Wharton",      focus: "AI in Work & Education",     x: "emollick"       },
  { name: "Paul Graham",       role: "Partner, YC",             focus: "Startups / Founders",        x: "paulg"          },
  { name: "Fei-Fei Li",        role: "Co-director, Stanford HAI",focus: "Computer Vision / Human AI",x: "drfeifei"       },
];

const statusDot: Record<string, string> = {
  "Building":  "#10b981",
  "Soon":      "#f59e0b",
  "Exploring": "#94a3b8",
};

export function TopNav() { return null; }

/* ── Page ── */
export default function HomePage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const subscribe = useMutation({
    mutationFn: (e: string) => apiRequest("POST", "/api/newsletter", { email: e }),
    onSuccess: () => setDone(true),
  });

  const W: React.CSSProperties = { maxWidth: 1080, margin: "0 auto", padding: "0 32px" };
  const Rule = () => <hr style={{ border: "none", borderTop: "1px solid #ebebeb", margin: 0 }} />;
  const SectionHead = ({ title, sub, link }: { title: string; sub?: string; link?: { href: string; label: string } }) => (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 28 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
        <h2 style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.4px", color: "#111" }}>{title}</h2>
        {sub && <span style={{ fontSize: 12, color: "#bbb", fontWeight: 500 }}>{sub}</span>}
      </div>
      {link && <a href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" style={{ fontSize: 12, color: "#999", textDecoration: "none" }}>{link.label} →</a>}
    </div>
  );

  return (
    <div style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", background: "#fff", color: "#111", lineHeight: 1.6, WebkitFontSmoothing: "antialiased" as const }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* ── NAV ── */}
      <header style={{ borderBottom: "1px solid #ebebeb", position: "sticky", top: 0, zIndex: 100, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)" }}>
        <div style={{ ...W, height: 54, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <a href="/" style={{ fontSize: 15, fontWeight: 900, letterSpacing: "-0.5px", color: "#111", textDecoration: "none" }}>
            Human<span style={{ color: "#dc2626" }}>Agency</span>
          </a>
          <nav style={{ display: "flex", gap: 6 }}>
            {[["#miru","Miru"],["#news","News"],["#tweets","Tweets"],["#ideas","Ideas"],["#experts","AI Experts"]].map(([h,l]) => (
              <a key={h} href={h} style={{ fontSize: 13, fontWeight: 500, color: "#888", textDecoration: "none", padding: "5px 10px", borderRadius: 8 }}
                onMouseOver={e=>(e.currentTarget.style.background="#f5f5f5")}
                onMouseOut={e=>(e.currentTarget.style.background="transparent")}>{l}</a>
            ))}
          </nav>
        </div>
      </header>

      {/* ── HERO ── */}
      <section data-testid="section-hero">
        <div style={{ ...W, padding: "72px 32px 64px", textAlign: "center" as const }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase" as const, color: "#dc2626", marginBottom: 24 }}>Human Agency</p>
          <h1 style={{ fontSize: "clamp(32px, 4.5vw, 58px)", fontWeight: 900, letterSpacing: "-1.8px", lineHeight: 1.08, color: "#111", maxWidth: 700, margin: "0 auto 24px" }}>
            The human who wields AI well<br />has an unfair advantage.
          </h1>
          <p style={{ fontSize: 16, color: "#666", maxWidth: 520, margin: "0 auto 16px", lineHeight: 1.7 }}>
            AI doesn't replace judgment — it amplifies it. Human Agency is about building tools, ideas, and habits that put that amplification in your hands.
          </p>
          <p style={{ fontSize: 14, color: "#aaa", maxWidth: 460, margin: "0 auto 40px", lineHeight: 1.7 }}>
            Below is what I'm building, reading, thinking, and exploring.
          </p>
          {/* three pillars */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, maxWidth: 640, margin: "0 auto" }}>
            {[
              { icon: "🧠", label: "Think clearly",  sub: "Better frameworks, not more information." },
              { icon: "⚡", label: "Act decisively", sub: "Tools that close the gap between insight and action." },
              { icon: "🔭", label: "See further",    sub: "Local and global intelligence, on demand." },
            ].map((p,i) => (
              <div key={i} style={{ background: "#f9f9f9", border: "1px solid #f0f0f0", borderRadius: 16, padding: "20px 16px" }} data-testid={`pillar-${i}`}>
                <span style={{ fontSize: 24, display: "block", marginBottom: 8 }}>{p.icon}</span>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#111", marginBottom: 4 }}>{p.label}</p>
                <p style={{ fontSize: 12, color: "#999", lineHeight: 1.5 }}>{p.sub}</p>
              </div>
            ))}
          </div>
        </div>
        <div style={{ borderTop: "1px solid #ebebeb" }} />
      </section>

      {/* ── MIRU ── */}
      <section id="miru" data-testid="section-miru">
        <div style={{ ...W, padding: "56px 32px 56px" }}>
          <div style={{ marginBottom: 32 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: "#aaa", marginBottom: 6 }}>First tool</p>
            <h2 style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.4px", color: "#111" }}>Miru — local intelligence for the UK</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "center" }}>
            <div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: "#10b981", marginBottom: 20 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
                Live now
              </span>
              <p style={{ fontSize: 28, fontWeight: 900, letterSpacing: "-0.8px", lineHeight: 1.2, color: "#111", marginBottom: 16 }}>
                Know more.<br />Decide better.
              </p>
              <p style={{ fontSize: 15, color: "#555", lineHeight: 1.7, marginBottom: 32, maxWidth: 380 }}>
                Miru gives you the kind of local intelligence that used to take hours of research — area reports, company intel, fuel prices, your own document library — all in one place, powered by AI.
              </p>
              <a href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, padding: "12px 24px", borderRadius: 50, background: "#111", color: "#fff", textDecoration: "none" }}
                data-testid="link-miru">
                Open Miru →
              </a>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { icon: "🏠", t: "Area Reports",   d: "Schools, pubs, prices, transport." },
                { icon: "💼", t: "Company Intel",   d: "News, roles & overview in seconds." },
                { icon: "📚", t: "Your Library",    d: "Chat with your own documents." },
                { icon: "⛽", t: "Fuel Prices",     d: "Live local prices near you." },
              ].map((f,i) => (
                <a key={i} href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer"
                  style={{ background: "#f9f9f9", borderRadius: 16, padding: "18px 16px", textDecoration: "none", border: "1px solid #f0f0f0" }}
                  className="hover:border-stone-300 transition-colors" data-testid={`miru-feat-${i}`}>
                  <span style={{ fontSize: 22, display: "block", marginBottom: 10 }}>{f.icon}</span>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#111", marginBottom: 4 }}>{f.t}</p>
                  <p style={{ fontSize: 12, color: "#888", lineHeight: 1.5 }}>{f.d}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
        <Rule />
      </section>

      {/* ── NEWS ── */}
      <section id="news" style={{ ...W, padding: "52px 32px" }} data-testid="section-news">
        <SectionHead title="News" />
        <NewsGrid />
      </section>
      <Rule />

      {/* ── TWEETS ── */}
      <section id="tweets" style={{ ...W, padding: "52px 32px" }} data-testid="section-tweets">
        <SectionHead title="Latest Tweets" link={{ href: "https://x.com/mekalav", label: "@mekalav on X" }} />
        <CuratorFeed />
      </section>
      <Rule />

      {/* ── IDEAS DATABASE ── */}
      <section id="ideas" style={{ ...W, padding: "52px 32px" }} data-testid="section-ideas">
        <SectionHead title="Ideas Database" sub="Startups &amp; AI" />
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #ebebeb" }}>
              {["Idea","Area","Status"].map(h => (
                <th key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase", color: "#ccc", textAlign: "left", paddingBottom: 10, paddingRight: 24 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {IDEAS.map((idea, i) => (
              <tr key={i} style={{ borderBottom: i < IDEAS.length - 1 ? "1px solid #f5f5f5" : "none" }} data-testid={`idea-${i}`}>
                <td style={{ padding: "14px 0", paddingRight: 24 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, color: "#111" }}>{idea.title}</span>
                </td>
                <td style={{ padding: "14px 0", paddingRight: 24 }}>
                  <span style={{ fontSize: 13, color: "#888" }}>{idea.area}</span>
                </td>
                <td style={{ padding: "14px 0" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "#555" }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: statusDot[idea.status], display: "inline-block", flexShrink: 0 }} />
                    {idea.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Rule />

      {/* ── AI EXPERTS ── */}
      <section id="experts" style={{ ...W, padding: "52px 32px" }} data-testid="section-experts">
        <SectionHead title="AI Experts" sub="People worth following" />
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #ebebeb" }}>
              {["Name","Role","Focus","X"].map(h => (
                <th key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase", color: "#ccc", textAlign: "left", paddingBottom: 10, paddingRight: 24 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EXPERTS.map((e, i) => (
              <tr key={i} style={{ borderBottom: i < EXPERTS.length - 1 ? "1px solid #f5f5f5" : "none" }} data-testid={`expert-${i}`}>
                <td style={{ padding: "13px 0", paddingRight: 24 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#111" }}>{e.name}</span>
                </td>
                <td style={{ padding: "13px 0", paddingRight: 24 }}>
                  <span style={{ fontSize: 13, color: "#666" }}>{e.role}</span>
                </td>
                <td style={{ padding: "13px 0", paddingRight: 24 }}>
                  <span style={{ fontSize: 13, color: "#888" }}>{e.focus}</span>
                </td>
                <td style={{ padding: "13px 0" }}>
                  <a href={`https://x.com/${e.x}`} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 12, color: "#aaa", textDecoration: "none", fontWeight: 500 }}
                    className="hover:text-black transition-colors" data-testid={`expert-x-${i}`}>
                    @{e.x}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Rule />

      {/* ── NEWSLETTER + FOOTER ── */}
      <div style={{ ...W, padding: "52px 32px 64px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 28 }}>
        <div>
          <p style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-0.3px", color: "#111", marginBottom: 4 }}>The Human Agency Letter</p>
          <p style={{ fontSize: 13, color: "#999" }}>AI, startups, and better decisions. No spam.</p>
        </div>
        {done ? (
          <p style={{ fontSize: 14, fontWeight: 600, color: "#10b981" }} data-testid="text-subscribed">✓ You're subscribed!</p>
        ) : (
          <form onSubmit={e => { e.preventDefault(); if (email) subscribe.mutate(email); }} style={{ display: "flex", gap: 8 }} data-testid="form-newsletter">
            <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required
              data-testid="input-email"
              style={{ fontFamily: "Inter,sans-serif", fontSize: 13, padding: "9px 14px", borderRadius: 10, border: "1px solid #e0e0e0", outline: "none", width: 200, color: "#111" }} />
            <button type="submit" disabled={subscribe.isPending} data-testid="button-subscribe"
              style={{ fontFamily: "Inter,sans-serif", fontSize: 13, fontWeight: 700, padding: "9px 18px", borderRadius: 10, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
              {subscribe.isPending ? "…" : "Subscribe"}
            </button>
          </form>
        )}
        <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 28, borderTop: "1px solid #f0f0f0" }}>
          <p style={{ fontSize: 12, color: "#ccc" }}>© {new Date().getFullYear()} Human Agency</p>
          <div style={{ display: "flex", gap: 20 }}>
            {[["https://miru.humanagency.co","Miru"],["https://x.com/mekalav","X"],["mailto:hello@humanagency.co","Email"]].map(([h,l]) => (
              <a key={l} href={h} target={h.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer"
                style={{ fontSize: 12, color: "#bbb", textDecoration: "none" }}
                onMouseOver={e=>(e.currentTarget.style.color="#111")}
                onMouseOut={e=>(e.currentTarget.style.color="#bbb")}>{l}</a>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
