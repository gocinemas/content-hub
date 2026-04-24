import React, { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import AlgoliaSearch from "@/components/algolia-search";

/* ────────────────────────────────────────────
   THEME
──────────────────────────────────────────── */
type Theme = "sunny" | "dark" | "cloudy";

const THEMES: { key: Theme; label: string; icon: string }[] = [
  { key: "sunny",  label: "Sunny",  icon: "☀️" },
  { key: "dark",   label: "Dark",   icon: "🌙" },
  { key: "cloudy", label: "Cloudy", icon: "☁️" },
];

const palette: Record<Theme, {
  page: string; header: string; section: string;
  text: string; muted: string; faint: string;
  border: string; card: string; pill: string;
  accent: string; btnBg: string; btnText: string;
}> = {
  sunny: {
    page:    "#ffffff",
    header:  "rgba(255,255,255,0.95)",
    section: "#f9f9f9",
    text:    "#111111",
    muted:   "#666666",
    faint:   "#aaaaaa",
    border:  "#ebebeb",
    card:    "#ffffff",
    pill:    "#f3f4f6",
    accent:  "#dc2626",
    btnBg:   "#111111",
    btnText: "#ffffff",
  },
  dark: {
    page:    "#0f0f0f",
    header:  "rgba(15,15,15,0.95)",
    section: "#1a1a1a",
    text:    "#f0f0f0",
    muted:   "#888888",
    faint:   "#555555",
    border:  "#2a2a2a",
    card:    "#1a1a1a",
    pill:    "#2a2a2a",
    accent:  "#ef4444",
    btnBg:   "#f0f0f0",
    btnText: "#111111",
  },
  cloudy: {
    page:    "#f5f4f0",
    header:  "rgba(245,244,240,0.95)",
    section: "#eeede8",
    text:    "#2a2a2a",
    muted:   "#777777",
    faint:   "#bbbbbb",
    border:  "#dedcd6",
    card:    "#faf9f7",
    pill:    "#e8e7e2",
    accent:  "#b91c1c",
    btnBg:   "#2a2a2a",
    btnText: "#f5f4f0",
  },
};

/* ────────────────────────────────────────────
   X / TWITTER TIMELINE
──────────────────────────────────────────── */
function TwitterFeed({ theme }: { theme: Theme }) {
  const C = palette[theme];

  useEffect(() => {
    // Load or re-run the Twitter widget script
    const existing = document.getElementById("twitter-wjs");
    if (existing) {
      // Force widget re-render on theme change
      if ((window as any).twttr?.widgets) {
        (window as any).twttr.widgets.load();
      }
      return;
    }
    const s = document.createElement("script");
    s.id = "twitter-wjs";
    s.async = true;
    s.src = "https://platform.twitter.com/widgets.js";
    document.body.appendChild(s);
  }, [theme]);

  return (
    <div data-testid="twitter-feed" style={{ display: "flex", justifyContent: "center" }}>
      <a
        className="twitter-timeline"
        data-theme={theme === "dark" ? "dark" : "light"}
        data-tweet-limit="6"
        data-chrome="noheader nofooter noborders"
        data-width="900"
        href="https://twitter.com/mekalav"
        style={{
          display: "block",
          borderRadius: 16,
          overflow: "hidden",
          border: `1px solid ${C.border}`,
          width: "100%",
          maxWidth: 900,
        }}
      >
        Tweets by @mekalav
      </a>
    </div>
  );
}

/* ────────────────────────────────────────────
   NEWS
──────────────────────────────────────────── */
type Story = { title: string; url: string; domain?: string; sources?: number };

const NEWS_CATS = [
  { key: "business",   label: "Business"   },
  { key: "technology", label: "Technology" },
  { key: "ai",         label: "AI"         },
  { key: "world",      label: "World"      },
  { key: "science",    label: "Science"    },
  { key: "startups",   label: "Startups"   },
];

const storyCache: Record<string, Story[]> = {};

function NewsGrid({ theme }: { theme: Theme }) {
  const [cat, setCat]         = useState("business");
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const C = palette[theme];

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
      <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" as const }}>
        {NEWS_CATS.map(c => (
          <button key={c.key} onClick={() => setCat(c.key)} data-testid={`tab-${c.key}`}
            style={{
              fontSize: 13, fontWeight: cat === c.key ? 700 : 500,
              padding: "6px 14px", borderRadius: 50, border: "1px solid",
              borderColor: cat === c.key ? C.btnBg : C.border,
              background:  cat === c.key ? C.btnBg  : "transparent",
              color:       cat === c.key ? C.btnText : C.muted,
              cursor: "pointer", transition: "all .15s", fontFamily: "Inter,sans-serif",
            }}>
            {c.label}
          </button>
        ))}
      </div>
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", background: C.border }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{ background: C.card, padding: "18px 20px", height: 72 }}>
              <div style={{ height: 14, background: C.pill, borderRadius: 6, marginBottom: 8 }} />
              <div style={{ height: 10, background: C.section, borderRadius: 6, width: "60%" }} />
            </div>
          ))}
        </div>
      ) : stories.length === 0 ? (
        <p style={{ color: C.faint, fontSize: 13 }}>No stories available.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", background: C.border }}>
          {stories.map((s, i) => (
            <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
              style={{ background: C.card, padding: "18px 20px", textDecoration: "none", display: "flex", flexDirection: "column", gap: 6, transition: "background .12s" }}
              onMouseOver={e => (e.currentTarget.style.background = C.section)}
              onMouseOut={e => (e.currentTarget.style.background = C.card)}
              data-testid={`news-${i}`}>
              <p style={{ fontSize: 14, fontWeight: 650, color: C.text, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{s.title}</p>
              <p style={{ fontSize: 12, color: C.faint }}>{s.domain}{s.sources && s.sources > 1 ? ` · ${s.sources} sources` : ""}</p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────
   DATA
──────────────────────────────────────────── */
type Idea = { id: number; title: string; description: string | null; area: string | null; type: string | null; status: string | null };

const EXPERTS = [
  { name: "Sam Altman",      role: "CEO, OpenAI",              focus: "AGI / Foundation Models",    x: "sama"          },
  { name: "Andrej Karpathy", role: "Independent researcher",   focus: "LLMs / AI Education",        x: "karpathy"      },
  { name: "Demis Hassabis",  role: "CEO, Google DeepMind",     focus: "Science + AGI",              x: "demishassabis" },
  { name: "Yann LeCun",      role: "Chief AI Scientist, Meta", focus: "World Models / Research",    x: "ylecun"        },
  { name: "Ethan Mollick",   role: "Professor, Wharton",       focus: "AI in Work & Education",     x: "emollick"      },
  { name: "Paul Graham",     role: "Partner, YC",              focus: "Startups / Founders",        x: "paulg"         },
  { name: "Fei-Fei Li",      role: "Co-director, Stanford HAI",focus: "Computer Vision / Human AI", x: "drfeifei"      },
  { name: "Reid Hoffman",    role: "Partner, Greylock",        focus: "AI + Society",               x: "reidhoffman"   },
];

/* ────────────────────────────────────────────
   QUOTES
──────────────────────────────────────────── */
const QUOTES = [
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { text: "A person who never made a mistake never tried anything new.", author: "Albert Einstein" },
  { text: "You are the average of the five people you spend the most time with.", author: "Jim Rohn" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "The mind is everything. What you think you become.", author: "Buddha" },
  { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "What we fear doing most is usually what we most need to do.", author: "Tim Ferriss" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "The biggest risk is not taking any risk.", author: "Mark Zuckerberg" },
  { text: "Move fast and fix things.", author: "Human Agency" },
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "Clarity about what matters provides clarity about what does not.", author: "Cal Newport" },
  { text: "The quality of your decisions determines the quality of your life.", author: "Naval Ravikant" },
  { text: "You don't need more information. You need more courage.", author: "Seth Godin" },
  { text: "Ideas are worthless. Execution is everything.", author: "Steve Jobs" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "All progress takes place outside the comfort zone.", author: "Michael John Bobak" },
  { text: "The people who are crazy enough to think they can change the world, are the ones who do.", author: "Steve Jobs" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "Whether you think you can or you think you can't — you're right.", author: "Henry Ford" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
  { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
  { text: "Great things are done by a series of small things brought together.", author: "Vincent Van Gogh" },
  { text: "Do one thing every day that scares you.", author: "Eleanor Roosevelt" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "The future belongs to those who prepare for it today.", author: "Malcolm X" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
];

const WX_CODE: Record<number, { label: string; emoji: string }> = {
  0: { label: "Clear sky", emoji: "☀️" },
  1: { label: "Mainly clear", emoji: "🌤️" },
  2: { label: "Partly cloudy", emoji: "⛅" },
  3: { label: "Overcast", emoji: "☁️" },
  45: { label: "Foggy", emoji: "🌫️" },
  48: { label: "Foggy", emoji: "🌫️" },
  51: { label: "Drizzle", emoji: "🌦️" },
  53: { label: "Drizzle", emoji: "🌦️" },
  55: { label: "Drizzle", emoji: "🌦️" },
  61: { label: "Rain", emoji: "🌧️" },
  63: { label: "Rain", emoji: "🌧️" },
  65: { label: "Heavy rain", emoji: "🌧️" },
  71: { label: "Snow", emoji: "❄️" },
  80: { label: "Showers", emoji: "🌦️" },
  95: { label: "Thunderstorm", emoji: "⛈️" },
};

function DailyStrip({ C }: { C: typeof palette["sunny"] }) {
  const [time, setTime] = useState(new Date());
  const [weather, setWeather] = useState<{ temp: number; emoji: string; city: string } | null>(null);

  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const quote = QUOTES[quoteIdx];

  useEffect(() => {
    const t = setInterval(() => setQuoteIdx(Math.floor(Math.random() * QUOTES.length)), 30 * 60 * 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const fetch_wx = (lat: number, lon: number, city: string) => {
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`)
        .then(r => r.json())
        .then(d => {
          const code = d.current?.weather_code ?? 0;
          const temp = Math.round(d.current?.temperature_2m ?? 0);
          const wx = WX_CODE[code] || WX_CODE[Math.floor(code / 10) * 10] || { emoji: "🌡️", label: "" };
          setWeather({ temp, emoji: wx.emoji, city });
        })
        .catch(() => {});
    };
    const fallback = setTimeout(() => fetch_wx(51.5074, -0.1278, "London"), 3000);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => { clearTimeout(fallback); fetch_wx(pos.coords.latitude, pos.coords.longitude, "Local"); },
        () => { clearTimeout(fallback); fetch_wx(51.5074, -0.1278, "London"); },
        { timeout: 5000 }
      );
    } else {
      clearTimeout(fallback);
      fetch_wx(51.5074, -0.1278, "London");
    }
  }, []);

  const dayName = time.toLocaleDateString("en-GB", { weekday: "long" });
  const dateStr = time.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const timeStr = time.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

  return (
    <div style={{ marginTop: 32, paddingTop: 24, borderTop: `1px solid ${C.border}`, display: "flex", flexWrap: "wrap" as const, gap: "12px 32px", alignItems: "flex-start" }}>
      <div>
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: C.faint, margin: "0 0 3px" }}>Today</p>
        <p style={{ fontSize: 14, fontWeight: 600, color: C.text, margin: 0 }}>{dayName}, {dateStr}</p>
        <p style={{ fontSize: 13, color: C.muted, margin: "2px 0 0" }}>{timeStr}</p>
      </div>
      {weather && (
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: C.faint, margin: "0 0 3px" }}>Weather</p>
          <p style={{ fontSize: 14, fontWeight: 600, color: C.text, margin: 0 }}>{weather.emoji} {weather.temp}°C</p>
          <p style={{ fontSize: 13, color: C.muted, margin: "2px 0 0" }}>{weather.city}</p>
        </div>
      )}
      <div style={{ flex: "1 1 240px" }}>
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: C.faint, margin: "0 0 3px" }}>Today's thought</p>
        <p style={{ fontSize: 14, fontStyle: "italic", color: C.text, margin: 0, lineHeight: 1.5 }}>"{quote.text}"</p>
        <p style={{ fontSize: 12, color: C.muted, margin: "3px 0 0" }}>— {quote.author}</p>
      </div>
    </div>
  );
}

const statusDot: Record<string, string> = { Building: "#10b981", Soon: "#f59e0b", Exploring: "#94a3b8" };
const typeColor: Record<string, string> = { Idea: "#e63329", Podcast: "#7c3aed", Article: "#0369a1", Note: "#888" };

function IdeasSection({ C, W, SH }: { C: typeof palette["sunny"]; W: React.CSSProperties; SH: (p: { title: string; sub?: string }) => JSX.Element }) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch("/api/ideas")
      .then(r => r.json())
      .then(data => { setIdeas(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const types = ["All", ...Array.from(new Set(ideas.map(i => i.type || "Idea")))];
  const visible = filter === "All" ? ideas : ideas.filter(i => (i.type || "Idea") === filter);

  return (
    <section id="ideas" style={{ ...W, padding: "52px 32px" }} data-testid="section-ideas">
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 20 }}>
        <SH title="Ideas & Notes" sub="From Keep" />
        <a href="/admin/import-ideas" style={{ fontSize: 12, color: C.muted, textDecoration: "none" }}>Import from Keep →</a>
      </div>
      {!loading && ideas.length > 0 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" as const }}>
          {types.map(t => (
            <button key={t} onClick={() => setFilter(t)} style={{
              padding: "4px 12px", borderRadius: 16, border: `1.5px solid ${filter === t ? (typeColor[t] || C.accent) : C.border}`,
              background: filter === t ? (typeColor[t] || C.accent) : "transparent",
              color: filter === t ? "#fff" : C.muted, fontSize: 12, fontWeight: 600, cursor: "pointer"
            }}>{t}</button>
          ))}
        </div>
      )}
      {loading ? (
        <p style={{ fontSize: 13, color: C.faint }}>Loading…</p>
      ) : ideas.length === 0 ? (
        <p style={{ fontSize: 13, color: C.faint }}>No notes yet. <a href="/admin/import-ideas" style={{ color: C.accent }}>Import from Google Keep →</a></p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {["Type & Title","Area","Status"].map(h => (
                <th key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase" as const, color: C.faint, textAlign: "left" as const, paddingBottom: 10, paddingRight: 24 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((idea, i) => (
              <tr key={idea.id} style={{ borderBottom: i < visible.length - 1 ? `1px solid ${C.section}` : "none" }} data-testid={`idea-${i}`}>
                <td style={{ padding: "12px 0", paddingRight: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".5px", textTransform: "uppercase" as const, color: typeColor[idea.type || "Idea"] || C.accent, background: `${typeColor[idea.type || "Idea"] || C.accent}15`, padding: "2px 7px", borderRadius: 10, flexShrink: 0 }}>
                      {idea.type || "Idea"}
                    </span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{idea.title}</span>
                  </div>
                  {idea.description && (
                    <p style={{ fontSize: 12, color: C.muted, margin: "0 0 0 0", lineHeight: 1.4, paddingLeft: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const, maxWidth: 480 }}>{idea.description}</p>
                  )}
                </td>
                <td style={{ padding: "12px 0", paddingRight: 24 }}>
                  <span style={{ fontSize: 13, color: C.muted }}>{idea.area || "—"}</span>
                </td>
                <td style={{ padding: "12px 0" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: C.muted }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: statusDot[idea.status || "Exploring"], display: "inline-block" }} />
                    {idea.status || "Exploring"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export function TopNav() { return null; }

/* ────────────────────────────────────────────
   PAGE
──────────────────────────────────────────── */
export default function HomePage() {
  const [theme, setTheme] = useState<Theme>(() =>
    (localStorage.getItem("ha-theme") as Theme) || "sunny"
  );
  const [email, setEmail] = useState("");
  const [done, setDone]   = useState(false);

  useEffect(() => { localStorage.setItem("ha-theme", theme); }, [theme]);

  const subscribe = useMutation({
    mutationFn: (e: string) => apiRequest("POST", "/api/newsletter", { email: e }),
    onSuccess: () => setDone(true),
  });

  const C  = palette[theme];
  const W: React.CSSProperties = { maxWidth: 1080, margin: "0 auto", padding: "0 32px" };
  const Rule = () => <hr style={{ border: "none", borderTop: `1px solid ${C.border}`, margin: 0 }} />;

  const SH = ({ title, sub }: { title: string; sub?: string }) => (
    <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 28 }}>
      <h2 style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.4px", color: C.text }}>{title}</h2>
      {sub && <span style={{ fontSize: 12, color: C.faint, fontWeight: 500 }}>{sub}</span>}
    </div>
  );

  return (
    <div style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", background: C.page, color: C.text, lineHeight: 1.6, WebkitFontSmoothing: "antialiased" as const, transition: "background .25s, color .25s", minHeight: "100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* ── NAV ── */}
      <header style={{ borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 200, background: C.header, backdropFilter: "blur(10px)", transition: "background .25s, border-color .25s" }}>
        <div style={{ ...W, height: 54, display: "flex", alignItems: "center", gap: 16 }}>
          <a href="/" style={{ fontSize: 15, fontWeight: 900, letterSpacing: "-0.5px", color: C.text, textDecoration: "none", marginRight: "auto" }}>
            Human<span style={{ color: C.accent }}>Agency</span>
          </a>

          {/* anchor nav */}
          <nav style={{ display: "flex", gap: 2 }}>
            {[["#miru","Miru"],["#news","News"],["#tweets","Tweets"],["#ideas","Ideas"],["#experts","AI Experts"]].map(([h,l]) => (
              <a key={h} href={h}
                style={{ fontSize: 13, fontWeight: 500, color: C.muted, textDecoration: "none", padding: "5px 10px", borderRadius: 8, transition: "background .12s, color .12s" }}
                onMouseOver={e => { e.currentTarget.style.background = C.section; e.currentTarget.style.color = C.text; }}
                onMouseOut={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.muted; }}>{l}</a>
            ))}
          </nav>

          {/* search */}
          <AlgoliaSearch theme={theme} />

          {/* theme toggle */}
          <div style={{ display: "flex", background: C.section, borderRadius: 50, padding: 3, border: `1px solid ${C.border}`, gap: 2 }}>
            {THEMES.map(t => (
              <button key={t.key} onClick={() => setTheme(t.key)} title={t.label} data-testid={`theme-${t.key}`}
                style={{
                  fontSize: 14, lineHeight: 1, padding: "5px 8px", borderRadius: 50, border: "none", cursor: "pointer",
                  background: theme === t.key ? C.btnBg : "transparent",
                  transition: "background .15s",
                }}>
                {t.icon}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section data-testid="section-hero">
        <div style={{ ...W, padding: "72px 32px 60px" }}>
          <h1 style={{ fontSize: "clamp(32px, 5vw, 64px)", fontWeight: 900, letterSpacing: "-2px", lineHeight: 1.05, color: C.text, maxWidth: 760, margin: "0 0 20px" }}>
            The deciding factor isn't the AI. It's you.
          </h1>
          <p style={{ fontSize: 17, color: C.muted, margin: 0, letterSpacing: "-0.2px" }}>
            Tools, ideas and intelligence for humans who want the edge.
          </p>
          <DailyStrip C={C} />
        </div>
        <Rule />
      </section>

      {/* ── MIRU ── */}
      <section id="miru" data-testid="section-miru">
        <div style={{ ...W, padding: "56px 32px" }}>
          <div style={{ marginBottom: 28 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: C.faint, marginBottom: 6 }}>First tool</p>
            <h2 style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.4px", color: C.text }}>Miru — local intelligence for the UK</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "center" }}>
            <div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: "#10b981", marginBottom: 18 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
                Live now
              </span>
              <p style={{ fontSize: 26, fontWeight: 900, letterSpacing: "-0.8px", lineHeight: 1.2, color: C.text, marginBottom: 14 }}>Know more.<br />Decide better.</p>
              <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.7, marginBottom: 28, maxWidth: 380 }}>
                Miru gives you the kind of local intelligence that used to take hours — area reports, company intel, fuel prices, your own document library — powered by AI.
              </p>
              <a href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, padding: "12px 24px", borderRadius: 50, background: C.btnBg, color: C.btnText, textDecoration: "none" }}
                data-testid="link-miru">Open Miru →</a>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { icon: "🏠", t: "Area Reports",  d: "Schools, pubs, prices, transport." },
                { icon: "💼", t: "Company Intel",  d: "News, roles & overview in seconds." },
                { icon: "📚", t: "Your Library",   d: "Chat with your own documents." },
                { icon: "⛽", t: "Fuel Prices",    d: "Live local prices near you." },
              ].map((f, i) => (
                <a key={i} href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer"
                  style={{ background: C.section, borderRadius: 16, padding: "16px 14px", textDecoration: "none", border: `1px solid ${C.border}`, transition: "border-color .12s" }}
                  onMouseOver={e => (e.currentTarget.style.borderColor = C.muted)}
                  onMouseOut={e => (e.currentTarget.style.borderColor = C.border)}
                  data-testid={`miru-feat-${i}`}>
                  <span style={{ fontSize: 20, display: "block", marginBottom: 8 }}>{f.icon}</span>
                  <p style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 3 }}>{f.t}</p>
                  <p style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{f.d}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
        <Rule />
      </section>

      {/* ── NEWS ── */}
      <section id="news" style={{ ...W, padding: "52px 32px" }} data-testid="section-news">
        <SH title="News" />
        <NewsGrid theme={theme} />
      </section>
      <Rule />

      {/* ── TWEETS ── */}
      <section id="tweets" style={{ ...W, padding: "52px 32px" }} data-testid="section-tweets">
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 28 }}>
          <SH title="Latest Tweets" />
          <a href="https://x.com/mekalav" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: C.muted, textDecoration: "none", marginTop: -28 }}>@mekalav on X →</a>
        </div>
        <TwitterFeed theme={theme} />
      </section>
      <Rule />

      {/* ── IDEAS ── */}
      <IdeasSection C={C} W={W} SH={SH} />
      <Rule />

      {/* ── AI EXPERTS ── */}
      <section id="experts" style={{ ...W, padding: "52px 32px" }} data-testid="section-experts">
        <SH title="AI Experts" sub="People worth following" />
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {["Name","Role","Focus","X"].map(h => (
                <th key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase", color: C.faint, textAlign: "left", paddingBottom: 10, paddingRight: 24 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EXPERTS.map((e, i) => (
              <tr key={i} style={{ borderBottom: i < EXPERTS.length - 1 ? `1px solid ${C.section}` : "none" }} data-testid={`expert-${i}`}>
                <td style={{ padding: "12px 0", paddingRight: 24 }}><span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{e.name}</span></td>
                <td style={{ padding: "12px 0", paddingRight: 24 }}><span style={{ fontSize: 13, color: C.muted }}>{e.role}</span></td>
                <td style={{ padding: "12px 0", paddingRight: 24 }}><span style={{ fontSize: 13, color: C.faint }}>{e.focus}</span></td>
                <td style={{ padding: "12px 0" }}>
                  <a href={`https://x.com/${e.x}`} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 12, color: C.faint, textDecoration: "none", fontWeight: 500, transition: "color .12s" }}
                    onMouseOver={ev => (ev.currentTarget.style.color = C.text)}
                    onMouseOut={ev => (ev.currentTarget.style.color = C.faint)}
                    data-testid={`expert-x-${i}`}>@{e.x}</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Rule />

      {/* ── NEWSLETTER + FOOTER ── */}
      <div style={{ ...W, padding: "52px 32px 64px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" as const, gap: 24, marginBottom: 40 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-0.3px", color: C.text, marginBottom: 4 }}>The Human Agency Letter</p>
            <p style={{ fontSize: 13, color: C.muted }}>AI, startups, and better decisions. No spam.</p>
          </div>
          {done ? (
            <p style={{ fontSize: 14, fontWeight: 600, color: "#10b981" }} data-testid="text-subscribed">✓ You're subscribed!</p>
          ) : (
            <form onSubmit={e => { e.preventDefault(); if (email) subscribe.mutate(email); }} style={{ display: "flex", gap: 8 }} data-testid="form-newsletter">
              <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required
                data-testid="input-email"
                style={{ fontFamily: "Inter,sans-serif", fontSize: 13, padding: "9px 14px", borderRadius: 10, border: `1px solid ${C.border}`, outline: "none", width: 200, color: C.text, background: C.section }} />
              <button type="submit" disabled={subscribe.isPending} data-testid="button-subscribe"
                style={{ fontFamily: "Inter,sans-serif", fontSize: 13, fontWeight: 700, padding: "9px 18px", borderRadius: 10, border: "none", background: C.btnBg, color: C.btnText, cursor: "pointer" }}>
                {subscribe.isPending ? "…" : "Subscribe"}
              </button>
            </form>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 24, borderTop: `1px solid ${C.border}` }}>
          <p style={{ fontSize: 12, color: C.faint }}>© {new Date().getFullYear()} Human Agency</p>
          <div style={{ display: "flex", gap: 20 }}>
            {[["https://miru.humanagency.co","Miru"],["https://x.com/mekalav","X"],["mailto:hello@humanagency.co","Email"]].map(([h,l]) => (
              <a key={l} href={h} target={h.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer"
                style={{ fontSize: 12, color: C.faint, textDecoration: "none", transition: "color .12s" }}
                onMouseOver={e => (e.currentTarget.style.color = C.text)}
                onMouseOut={e => (e.currentTarget.style.color = C.faint)}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
