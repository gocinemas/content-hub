import React, { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import AlgoliaSearch from "@/components/algolia-search";

/* ────────────────────────────────────────────
   MOBILE HOOK
──────────────────────────────────────────── */
function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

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
   CURATOR.IO FEED
──────────────────────────────────────────── */
function TwitterFeed({ theme }: { theme: Theme }) {
  useEffect(() => {
    const id = "curator-feed-script";
    if (document.getElementById(id)) return;
    const s = document.createElement("script");
    s.id = id;
    s.async = true;
    s.src = "https://cdn.curator.io/published/334adab4-f87d-4796-959a-19fed67d8190.js";
    document.body.appendChild(s);
  }, []);

  return (
    <div data-testid="twitter-feed">
      <div id="curator-feed-default-feed-layout">
        <a href="https://curator.io" target="_blank" rel="noopener noreferrer" className="crt-logo crt-tag">Powered by Curator.io</a>
      </div>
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
  { key: "tech",        label: "Startups"   },
];

const storyCache: Record<string, Story[]> = {};

function NewsGrid({ theme, mobile }: { theme: Theme; mobile: boolean }) {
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
        <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "repeat(3,1fr)", gap: 1, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", background: C.border }}>
          {[...Array(mobile ? 3 : 6)].map((_, i) => (
            <div key={i} style={{ background: C.card, padding: "18px 20px", height: 72 }}>
              <div style={{ height: 14, background: C.pill, borderRadius: 6, marginBottom: 8 }} />
              <div style={{ height: 10, background: C.section, borderRadius: 6, width: "60%" }} />
            </div>
          ))}
        </div>
      ) : stories.length === 0 ? (
        <p style={{ color: C.faint, fontSize: 13 }}>No stories available.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "repeat(3,1fr)", gap: 1, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", background: C.border }}>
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
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current=temperature_2m,weather_code&timezone=Europe/London`)
      .then(r => r.json())
      .then(d => {
        const code = d.current?.weather_code ?? 0;
        const temp = Math.round(d.current?.temperature_2m ?? 0);
        const wx = WX_CODE[code] || WX_CODE[Math.floor(code / 10) * 10] || { emoji: "🌡️", label: "" };
        setWeather({ temp, emoji: wx.emoji, city: "London" });
      })
      .catch(() => {});
  }, []);

  const dayName = time.toLocaleDateString("en-GB", { weekday: "long" });
  const dateStr = time.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const timeStr = time.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

  const dot = <span style={{ margin: "0 7px", opacity: 0.3 }}>·</span>;

  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" as const, fontSize: 12, fontWeight: 500, color: C.muted, letterSpacing: "0.1px", marginBottom: 6 }}>
        <span>{dayName}, {dateStr}</span>
        {dot}
        <span>{timeStr}</span>
        {weather && <>{dot}<span>{weather.emoji} {weather.temp}°C · {weather.city}</span></>}
      </div>
      <p style={{ fontSize: 13, color: C.faint, fontStyle: "italic", margin: 0, lineHeight: 1.5 }}>
        "{quote.text}" <span style={{ fontStyle: "normal", fontWeight: 500 }}>— {quote.author}</span>
      </p>
    </div>
  );
}

const statusDot: Record<string, string> = { Building: "#10b981", Soon: "#f59e0b", Exploring: "#94a3b8" };
const typeColor: Record<string, string> = { Idea: "#e63329", Podcast: "#7c3aed", Article: "#0369a1", Note: "#888" };

/* ────────────────────────────────────────────
   AI PEOPLE DIRECTORY
──────────────────────────────────────────── */
type AiPersonEntry = {
  id: number; name: string; role: string; company: string | null;
  specialism: string | null; location: string | null;
  linkedin: string | null; twitter: string | null; featured: string | null;
};

const ROLE_COLOR: Record<string, string> = {
  "AI Engineer": "#2563eb", "ML Engineer": "#7c3aed", "AI Researcher": "#0369a1",
  "Data Scientist": "#0891b2", "Field AI Engineer": "#059669", "Solutions Architect": "#d97706",
  "AI Product Manager": "#db2777", "AI Consultant": "#64748b", "Founder": "#e63329",
  "CTO": "#111", "Other": "#888",
};

/* ── WATCH ITEMS (fetched from DB) ──────────────── */
type WatchItemDB = {
  id: number;
  title: string;
  author: string | null;
  desc: string | null;
  url: string;
  videoId: string | null;
  tag: string | null;
  note: string | null;
  sortOrder: number | null;
};

const TAG_COLORS: Record<string, string> = {
  YouTube:            "#e63329",
  Podcast:            "#f59e0b",
  Article:            "#2563eb",
  Blog:               "#0369a1",
  "Book Suggestions": "#7c3aed",
  "Tool Suggestions": "#10b981",
};

function WatchSection({ C, W, SH, M }: { C: typeof palette["sunny"]; W: React.CSSProperties; SH: (p: { title: string; sub?: string }) => React.ReactElement; M: boolean }) {
  const [items, setItems] = useState<WatchItemDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [cinema, setCinema] = useState(false);
  const [cinemaStart, setCinemaStart] = useState(0);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("All");
  const videoStartedAtRef = useRef<number>(Date.now());

  const TAB_GROUPS = [
    { id: "All",    label: "All" },
    { id: "Watch",  label: "Watch",   tags: ["YouTube"] },
    { id: "Listen", label: "Listen",  tags: ["Podcast"] },
    { id: "Read",   label: "Read",    tags: ["Article", "Blog", "Book Suggestions"] },
    { id: "Tools",  label: "Tools",   tags: ["Tool Suggestions"] },
  ] as const;

  const filteredItems = activeTab === "All"
    ? items
    : items.filter(i => {
        const g = TAB_GROUPS.find(g => g.id === activeTab);
        return g && "tags" in g && g.tags.includes(i.tag as any);
      });

  useEffect(() => {
    function loadItems() {
      fetch(`/api/watch-items?t=${Date.now()}`, { cache: "no-store" })
        .then(r => r.json())
        .then(d => { setItems(d); setLoading(false); })
        .catch(() => setLoading(false));
    }
    loadItems();
    const onVisible = () => { if (document.visibilityState === "visible") loadItems(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    if (!cinema) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setCinema(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [cinema]);

  useEffect(() => {
    videoStartedAtRef.current = Date.now();
  }, [activeIdx]);

  useEffect(() => { setActiveIdx(0); }, [activeTab]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx(i => Math.min(i + 1, filteredItems.length - 1));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx(i => Math.max(i - 1, 0));
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [filteredItems.length]);

  const active = filteredItems[activeIdx];
  const embedId = active?.videoId;

  function handleShare() {
    if (!active) return;
    const parts: string[] = [active.title];
    if (active.note) parts.push(active.note);
    else if (active.desc) parts.push(active.desc);
    parts.push(active.url);
    const shareText = parts.join("\n\n");
    if (navigator.share) {
      navigator.share({ text: shareText }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  }

  return (
    <section id="watch" style={{ ...W, padding: M ? "32px 16px" : "40px 32px" }} data-testid="section-watch">

      {/* ── Cinema overlay ── */}
      {cinema && active && embedId && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.92)", display: "flex", flexDirection: "column" as const, alignItems: "center", justifyContent: "center", padding: M ? 12 : 32 }}
          onClick={e => { if (e.target === e.currentTarget) setCinema(false); }}>
          <div style={{ width: "100%", maxWidth: 1100, position: "relative" }}>
            {/* Close button */}
            <button onClick={() => setCinema(false)}
              style={{ position: "absolute", top: -44, right: 0, background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", fontSize: 18, width: 36, height: 36, borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1, transition: "background .15s" }}
              onMouseOver={e => (e.currentTarget.style.background = "rgba(255,255,255,0.2)")}
              onMouseOut={e => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
              data-testid="button-cinema-close">✕</button>
            {/* Player */}
            <div style={{ borderRadius: 14, overflow: "hidden", background: "#000", boxShadow: "0 24px 80px rgba(0,0,0,.6)", aspectRatio: "16/9" }}>
              <iframe
                key={`cinema-${embedId}-${cinemaStart}`}
                src={`https://www.youtube.com/embed/${embedId}?autoplay=1&rel=0&start=${cinemaStart}`}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: "100%", height: "100%", border: "none", display: "block" }}
              />
            </div>
            {/* Title bar */}
            <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <p style={{ fontSize: 16, fontWeight: 700, color: "#fff", margin: 0 }}>{active.title}</p>
              <a href={active.url} target="_blank" rel="noopener noreferrer"
                style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", textDecoration: "none", flexShrink: 0, whiteSpace: "nowrap" as const }}>YouTube ↗</a>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <SH title="Briefing" sub="Things worth your time — videos, reads, listens, tools" />
        <a href="/admin/watch" style={{ fontSize: 12, color: C.faint, textDecoration: "none", marginTop: 2, whiteSpace: "nowrap" as const, flexShrink: 0, marginLeft: 16 }}
          onMouseOver={e => (e.currentTarget.style.color = C.text)}
          onMouseOut={e => (e.currentTarget.style.color = C.faint)}>Manage →</a>
      </div>

      {/* ── Tab filters ── */}
      {!loading && items.length > 0 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" as const }}>
          {TAB_GROUPS.filter(g => g.id === "All" || items.some(i => "tags" in g && g.tags.includes(i.tag as any))).map(g => (
            <button key={g.id}
              onClick={() => setActiveTab(g.id)}
              data-testid={`tab-${g.id.toLowerCase()}`}
              style={{ padding: "5px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, border: "1.5px solid", cursor: "pointer", transition: "all .15s",
                borderColor: activeTab === g.id ? C.text : C.border,
                background: activeTab === g.id ? C.text : "transparent",
                color: activeTab === g.id ? C.bg : C.muted,
              }}>
              {g.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p style={{ fontSize: 13, color: C.faint }}>Loading…</p>
      ) : items.length === 0 ? (
        <p style={{ fontSize: 13, color: C.faint }}>Nothing here yet — <a href="/admin/watch" style={{ color: C.accent }}>add something</a>.</p>
      ) : filteredItems.length === 0 ? (
        <p style={{ fontSize: 13, color: C.faint }}>No {activeTab.toLowerCase()} items yet.</p>
      ) : (
        /* ── Two-column layout: player left, sidebar right ── */
        <div style={{ display: "flex", gap: 20, flexDirection: M ? "column" : "row", alignItems: "flex-start" }}>

          {/* ── LEFT: Player + info ── */}
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            {active && embedId ? (
              <>
                <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", background: "#000", boxShadow: "0 4px 24px rgba(0,0,0,0.14)" }}>
                  <div style={{ aspectRatio: "16/9" }}>
                    <iframe
                      key={embedId}
                      src={`https://www.youtube.com/embed/${embedId}?autoplay=1&rel=0`}
                      title={active.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ width: "100%", height: "100%", border: "none", display: "block" }}
                      data-testid="watch-player"
                    />
                  </div>
                  {/* Cinema mode button */}
                  <button onClick={() => { setCinemaStart(Math.floor((Date.now() - videoStartedAtRef.current) / 1000)); setCinema(true); }}
                    title="Cinema mode"
                    data-testid="button-cinema"
                    style={{ position: "absolute", bottom: 10, right: 10, background: "rgba(0,0,0,0.6)", border: "none", color: "#fff", borderRadius: 6, padding: "5px 8px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 5, backdropFilter: "blur(4px)", transition: "background .15s" }}
                    onMouseOver={e => (e.currentTarget.style.background = "rgba(0,0,0,0.85)")}
                    onMouseOut={e => (e.currentTarget.style.background = "rgba(0,0,0,0.6)")}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                    Cinema
                  </button>
                </div>
                <div style={{ marginTop: 14 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: C.text, margin: 0, lineHeight: 1.4 }}>{active.title}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, marginTop: 2 }}>
                      <a href={active.url} target="_blank" rel="noopener noreferrer"
                        style={{ fontSize: 11, color: C.faint, textDecoration: "none", whiteSpace: "nowrap" as const }}
                        onMouseOver={e => (e.currentTarget.style.color = C.text)}
                        onMouseOut={e => (e.currentTarget.style.color = C.faint)}>YouTube ↗</a>
                      <button onClick={handleShare} data-testid="button-share-watch"
                        title="Share this video"
                        style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: `1px solid ${C.border}`, borderRadius: 20, padding: "3px 10px", cursor: "pointer", fontSize: 11, color: copied ? "#22c55e" : C.muted, transition: "all .2s", whiteSpace: "nowrap" as const }}
                        onMouseOver={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.color = C.accent; }}
                        onMouseOut={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = copied ? "#22c55e" : C.muted; }}>
                        {copied
                          ? <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Copied</>
                          : <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg> Share</>
                        }
                      </button>
                    </div>
                  </div>
                  {active.desc && <p style={{ fontSize: 13, color: C.muted, margin: "0 0 8px", lineHeight: 1.6 }}>{active.desc}</p>}
                  {active.note && (
                    <p style={{ fontSize: 12, fontStyle: "italic", color: C.muted, margin: 0, padding: "8px 12px", background: C.section, borderRadius: 10, borderLeft: `3px solid ${C.border}`, whiteSpace: "pre-wrap" as const, lineHeight: 1.65 }}>
                      {active.note}
                    </p>
                  )}
                </div>
              </>
            ) : active ? (
              /* ── Non-YouTube card ── */
              (() => {
                const tag = active.tag || "Article";
                const accentColor = TAG_COLORS[tag] || C.accent;
                const isReadType = ["Article", "Blog", "Book Suggestions"].includes(tag);
                const actionText = tag === "Podcast" ? "Listen →" : tag === "Tool Suggestions" ? "Open →" : "Read →";

                // Render note: HTML from rich editor, or plain text / bullet list fallback
                function renderNote(note: string | null) {
                  if (!note) return null;
                  const isHtml = note.trimStart().startsWith("<");
                  if (isHtml) {
                    return (
                      <div className="rich-note" dangerouslySetInnerHTML={{ __html: note }}
                        style={{ fontSize: 14, lineHeight: 1.75, color: C.text }} />
                    );
                  }
                  // Plain text fallback — parse bullet lines
                  const lines = note.split("\n").filter(l => l.trim());
                  const isBulletList = lines.length > 1 && lines.some(l => /^[-•*\d]/.test(l.trim()));
                  if (isBulletList) {
                    return (
                      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" as const, gap: 10 }}>
                        {lines.map((line, i) => {
                          const clean = line.replace(/^[-•*]|\d+\.\s*/, "").trim();
                          return (
                            <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                              <span style={{ width: 6, height: 6, borderRadius: "50%", background: accentColor, flexShrink: 0, marginTop: 7 }} />
                              <span style={{ fontSize: 14, color: C.text, lineHeight: 1.65 }}>{clean}</span>
                            </li>
                          );
                        })}
                      </ul>
                    );
                  }
                  return (
                    <p style={{ fontSize: 13, color: C.muted, margin: 0, lineHeight: 1.75, fontStyle: "italic", whiteSpace: "pre-wrap" as const }}>{note}</p>
                  );
                }

                // Article / Thread / Book / Newsletter — editorial layout
                if (isReadType) {
                  return (
                    <div style={{ borderRadius: 16, border: `1px solid ${C.border}`, background: C.card, overflow: "hidden" }}>
                      {/* Accent bar + header */}
                      <div style={{ borderBottom: `1px solid ${C.border}`, padding: "20px 24px 18px", borderTop: `3px solid ${accentColor}` }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                          <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase" as const, color: accentColor, background: `${accentColor}14`, padding: "3px 9px", borderRadius: 20 }}>{tag}</span>
                          {active.author && (
                            <span style={{ fontSize: 12, color: C.faint, fontWeight: 500 }}>· {active.author}</span>
                          )}
                        </div>
                        <p style={{ fontSize: M ? 18 : 22, fontWeight: 800, color: C.text, margin: 0, lineHeight: 1.3, letterSpacing: "-0.3px" }}>
                          {active.title}
                        </p>
                        {active.desc && (
                          <p style={{ fontSize: 13, color: C.muted, margin: "8px 0 0", lineHeight: 1.6 }}>{active.desc}</p>
                        )}
                      </div>

                      {/* Note / key points */}
                      {active.note && (
                        <div style={{ padding: "20px 24px" }}>
                          {renderNote(active.note)}
                        </div>
                      )}

                      {/* Footer actions */}
                      <div style={{ padding: "14px 24px", borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: C.section }}>
                        {active.url ? (
                          <a href={active.url} target="_blank" rel="noopener noreferrer"
                            style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 18px", borderRadius: 24, background: accentColor, color: "#fff", fontWeight: 700, fontSize: 13, textDecoration: "none", transition: "opacity .15s" }}
                            onMouseOver={e => (e.currentTarget.style.opacity = "0.85")}
                            onMouseOut={e => (e.currentTarget.style.opacity = "1")}>
                            {actionText}
                          </a>
                        ) : <div />}
                        <button onClick={handleShare} data-testid="button-share-watch-card"
                          style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: `1px solid ${C.border}`, borderRadius: 20, padding: "5px 12px", cursor: "pointer", fontSize: 11, color: copied ? "#22c55e" : C.muted, transition: "all .2s" }}
                          onMouseOver={e => { e.currentTarget.style.borderColor = accentColor; e.currentTarget.style.color = accentColor; }}
                          onMouseOut={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = copied ? "#22c55e" : C.muted; }}>
                          {copied
                            ? <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Copied</>
                            : <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg> Share</>
                          }
                        </button>
                      </div>
                    </div>
                  );
                }

                // Podcast / Tool Suggestions — icon card style
                const icons: Record<string, React.ReactElement> = {
                  Podcast: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
                  "Tool Suggestions": <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>,
                };
                return (
                  <div style={{ borderRadius: 14, border: `1px solid ${C.border}`, padding: 28, display: "flex", flexDirection: "column" as const, gap: 16, background: C.card, minHeight: 220, justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 14 }}>
                        <div style={{ width: 52, height: 52, borderRadius: 14, background: `${accentColor}18`, display: "flex", alignItems: "center", justifyContent: "center", color: accentColor, flexShrink: 0 }}>
                          {icons[tag] || icons.Podcast}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase" as const, color: accentColor }}>{tag}</span>
                          <p style={{ fontSize: 16, fontWeight: 700, color: C.text, margin: "4px 0 0", lineHeight: 1.35 }}>{active.title}</p>
                          {active.author && <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 0" }}>{active.author}</p>}
                        </div>
                      </div>
                      {active.desc && <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, margin: "0 0 10px" }}>{active.desc}</p>}
                      {active.note && renderNote(active.note)}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                      {active.url ? (
                        <a href={active.url} target="_blank" rel="noopener noreferrer"
                          style={{ display: "inline-block", padding: "9px 20px", borderRadius: 24, background: accentColor, color: "#fff", fontWeight: 700, fontSize: 13, textDecoration: "none", transition: "opacity .15s" }}
                          onMouseOver={e => (e.currentTarget.style.opacity = "0.85")}
                          onMouseOut={e => (e.currentTarget.style.opacity = "1")}>
                          {actionText}
                        </a>
                      ) : <div />}
                      <button onClick={handleShare} data-testid="button-share-watch-card"
                        style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: `1px solid ${C.border}`, borderRadius: 20, padding: "5px 12px", cursor: "pointer", fontSize: 11, color: copied ? "#22c55e" : C.muted, transition: "all .2s" }}
                        onMouseOver={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.color = C.accent; }}
                        onMouseOut={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = copied ? "#22c55e" : C.muted; }}>
                        {copied
                          ? <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Copied</>
                          : <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg> Share</>
                        }
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : null}
          </div>

          {/* ── RIGHT: Sidebar playlist (only if >1 item) ── */}
          {filteredItems.length > 1 && (
            <div style={{ width: M ? "100%" : 260, flexShrink: 0, display: "flex", flexDirection: "column" as const, gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0 0 4px" }}>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase" as const, color: C.faint, margin: 0 }}>Up next</p>
                {!M && <span style={{ fontSize: 10, color: C.faint, opacity: 0.6 }}>← → keys</span>}
              </div>
              {filteredItems.map((item, i) => {
                const thumb = item.videoId ? `https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg` : "";
                const isActive = i === activeIdx;
                const isHover = hoverIdx === i;
                return (
                  <button key={item.id}
                    onClick={() => setActiveIdx(i)}
                    onMouseEnter={() => setHoverIdx(i)}
                    onMouseLeave={() => setHoverIdx(null)}
                    data-testid={`watch-thumb-${i}`}
                    style={{
                      all: "unset", cursor: "pointer",
                      display: "flex", gap: 10, alignItems: "flex-start",
                      padding: "8px 10px", borderRadius: 12,
                      background: isActive ? C.section : isHover ? C.section : "transparent",
                      border: `1.5px solid ${isActive ? C.border : "transparent"}`,
                      transition: "background .15s, border-color .15s",
                      textAlign: "left" as const,
                    }}>
                    {/* Thumbnail */}
                    {thumb && (
                      <div style={{ position: "relative", width: 96, flexShrink: 0, borderRadius: 8, overflow: "hidden", aspectRatio: "16/9" }}>
                        <img src={thumb} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                        {!isActive && (
                          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <svg width="8" height="8" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
                            </div>
                          </div>
                        )}
                        {isActive && (
                          <div style={{ position: "absolute", bottom: 4, right: 4, width: 8, height: 8, borderRadius: "50%", background: C.accent }} />
                        )}
                      </div>
                    )}
                    {/* Text */}
                    <div style={{ flex: 1, minWidth: 0, paddingTop: 1 }}>
                      <p style={{ fontSize: 12, fontWeight: isActive ? 700 : 500, color: isActive ? C.text : C.muted, margin: "0 0 3px", lineHeight: 1.4, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const }}>{item.title}</p>
                      {item.author && <span style={{ fontSize: 10, fontWeight: 600, color: C.faint, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.author}</span>}
                      {item.tag && <span style={{ fontSize: 10, color: C.faint }}>{item.tag}</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function AiPeopleSection({ C, W, SH, M }: { C: typeof palette["sunny"]; W: React.CSSProperties; SH: (p: { title: string; sub?: string }) => React.ReactElement; M: boolean }) {
  const [people, setPeople] = useState<AiPersonEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/ai-people")
      .then(r => r.json())
      .then(d => { setPeople(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const roles = ["All", ...Array.from(new Set(people.map(p => p.role))).sort()];
  const visible = people.filter(p => {
    if (roleFilter !== "All" && p.role !== roleFilter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) &&
        !(p.company || "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const P = M ? "32px 16px" : "40px 32px";

  function RoleBadge({ role }: { role: string }) {
    const color = ROLE_COLOR[role] || "#888";
    return (
      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".4px", textTransform: "uppercase" as const,
        color, background: `${color}15`, padding: "2px 7px", borderRadius: 10, flexShrink: 0 }}>
        {role}
      </span>
    );
  }

  return (
    <section id="directory" style={{ ...W, padding: P }} data-testid="section-ai-people">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
        <SH title="AI People Directory" sub="Specialists & engineers" />
        <a href="/admin/ai-people" style={{ fontSize: 12, color: C.faint, textDecoration: "none", marginTop: 2, whiteSpace: "nowrap" as const, flexShrink: 0, marginLeft: 16 }}
          onMouseOver={e => (e.currentTarget.style.color = C.text)}
          onMouseOut={e => (e.currentTarget.style.color = C.faint)}>Manage →</a>
      </div>

      {loading ? (
        <p style={{ fontSize: 13, color: C.faint }}>Loading…</p>
      ) : people.length === 0 ? (
        <div style={{ textAlign: "center" as const, padding: "40px 24px", background: C.section, borderRadius: 16, border: `1px dashed ${C.border}` }}>
          <p style={{ fontSize: 24, margin: "0 0 8px" }}>👤</p>
          <p style={{ fontSize: 15, fontWeight: 700, color: C.text, margin: "0 0 6px" }}>Directory is empty</p>
          <p style={{ fontSize: 13, color: C.muted, margin: "0 0 16px" }}>Add AI engineers, researchers, and specialists to build your network.</p>
          <a href="/admin/ai-people" style={{ fontSize: 13, fontWeight: 700, padding: "9px 18px", borderRadius: 8, background: C.btnBg, color: C.btnText, textDecoration: "none" }}>
            Add first person →
          </a>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" as const, alignItems: "center" }}>
            <input placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ fontFamily: "Inter,sans-serif", fontSize: 12, padding: "6px 10px", borderRadius: 8,
                border: `1px solid ${C.border}`, outline: "none", color: C.text, background: C.section, width: M ? "100%" : 180 }}
              data-testid="input-people-search" />
            {!M && roles.map(r => (
              <button key={r} onClick={() => setRoleFilter(r)} style={{
                padding: "4px 10px", borderRadius: 14, fontSize: 11, fontWeight: 600, cursor: "pointer",
                border: `1.5px solid ${roleFilter === r ? (ROLE_COLOR[r] || C.accent) : C.border}`,
                background: roleFilter === r ? (ROLE_COLOR[r] || C.accent) : "transparent",
                color: roleFilter === r ? "#fff" : C.muted,
              }}>{r}</button>
            ))}
            {M && (
              <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
                style={{ fontFamily: "Inter,sans-serif", fontSize: 12, padding: "6px 10px", borderRadius: 8,
                  border: `1px solid ${C.border}`, background: C.section, color: C.text }}>
                {roles.map(r => <option key={r}>{r}</option>)}
              </select>
            )}
            <span style={{ marginLeft: "auto", fontSize: 11, color: C.faint }}>{visible.length} shown</span>
          </div>

          {/* Cards on mobile, table on desktop */}
          {M ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {visible.map(p => (
                <div key={p.id} style={{ background: C.section, borderRadius: 12, padding: "14px 16px", border: `1px solid ${C.border}` }} data-testid={`person-${p.id}`}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>{p.name}</p>
                    <div style={{ display: "flex", gap: 4 }}>
                      {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: "#0369a1", fontWeight: 700, textDecoration: "none", background: "#e0f2fe", borderRadius: 5, padding: "1px 6px" }}>in</a>}
                      {p.twitter && <a href={`https://x.com/${p.twitter.replace("@","")}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: "#555", fontWeight: 700, textDecoration: "none", background: "#f3f4f6", borderRadius: 5, padding: "1px 6px" }}>𝕏</a>}
                    </div>
                  </div>
                  <RoleBadge role={p.role} />
                  {p.company && <p style={{ fontSize: 13, color: C.muted, margin: "6px 0 2px" }}>{p.company}</p>}
                  {p.specialism && <p style={{ fontSize: 12, color: C.faint, margin: 0 }}>{p.specialism}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: C.section, borderBottom: `1px solid ${C.border}` }}>
                    {["Role","Name","Company","Specialism","Location","Links"].map(h => (
                      <th key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".7px", textTransform: "uppercase" as const,
                        color: C.faint, textAlign: "left" as const, padding: "10px 14px" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((p, i) => (
                    <tr key={p.id} data-testid={`person-${p.id}`}
                      style={{ borderBottom: i < visible.length - 1 ? `1px solid ${C.section}` : "none", transition: "background .1s" }}
                      onMouseOver={e => (e.currentTarget.style.background = C.section)}
                      onMouseOut={e => (e.currentTarget.style.background = "")}>
                      <td style={{ padding: "11px 14px" }}><RoleBadge role={p.role} /></td>
                      <td style={{ padding: "11px 14px" }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                          {p.featured === "yes" && <span style={{ fontSize: 10, color: "#f59e0b", marginRight: 4 }}>★</span>}
                          {p.name}
                        </span>
                      </td>
                      <td style={{ padding: "11px 14px" }}><span style={{ fontSize: 13, color: C.muted }}>{p.company || <span style={{ color: C.faint }}>—</span>}</span></td>
                      <td style={{ padding: "11px 14px", maxWidth: 200 }}><span style={{ fontSize: 12, color: C.faint, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const, display: "block" }}>{p.specialism || <span style={{ color: C.faint }}>—</span>}</span></td>
                      <td style={{ padding: "11px 14px" }}><span style={{ fontSize: 12, color: C.faint }}>{p.location || "—"}</span></td>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", gap: 5 }}>
                          {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, fontWeight: 700, color: "#0369a1", textDecoration: "none", background: "#e0f2fe", borderRadius: 6, padding: "2px 7px" }}>in</a>}
                          {p.twitter && <a href={`https://x.com/${p.twitter.replace("@","")}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, fontWeight: 700, color: "#555", textDecoration: "none", background: "#f3f4f6", borderRadius: 6, padding: "2px 7px" }}>𝕏</a>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function IdeasSection({ C, W, SH, M }: { C: typeof palette["sunny"]; W: React.CSSProperties; SH: (p: { title: string; sub?: string }) => React.ReactElement; M: boolean }) {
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
  const P = M ? "32px 16px" : "40px 32px";

  return (
    <section id="ideas" style={{ ...W, padding: P }} data-testid="section-ideas">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
        <SH title="Ideas & Notes" sub="In progress" />
        <a href="/admin/ideas" style={{ fontSize: 12, color: C.faint, textDecoration: "none", marginTop: 2, whiteSpace: "nowrap" as const, flexShrink: 0, marginLeft: 16 }}
          onMouseOver={e => (e.currentTarget.style.color = C.text)}
          onMouseOut={e => (e.currentTarget.style.color = C.faint)}>Manage →</a>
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
        <p style={{ fontSize: 13, color: C.faint }}>Ideas in progress — check back soon.</p>
      ) : M ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {visible.map((idea, i) => (
            <div key={idea.id} style={{ background: C.section, borderRadius: 12, padding: "14px 16px", border: `1px solid ${C.border}` }} data-testid={`idea-${i}`}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".5px", textTransform: "uppercase" as const, color: typeColor[idea.type || "Idea"] || C.accent, background: `${typeColor[idea.type || "Idea"] || C.accent}15`, padding: "2px 7px", borderRadius: 10, flexShrink: 0 }}>{idea.type || "Idea"}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, color: C.muted, marginLeft: "auto" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: statusDot[idea.status || "Exploring"], display: "inline-block" }} />
                  {idea.status || "Exploring"}
                </span>
              </div>
              <p style={{ fontSize: 14, fontWeight: 600, color: C.text, margin: "0 0 4px" }}>{idea.title}</p>
              {idea.description && <p style={{ fontSize: 12, color: C.muted, margin: 0, lineHeight: 1.4 }}>{idea.description}</p>}
              {idea.area && <p style={{ fontSize: 11, color: C.faint, margin: "6px 0 0" }}>{idea.area}</p>}
            </div>
          ))}
        </div>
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
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".5px", textTransform: "uppercase" as const, color: typeColor[idea.type || "Idea"] || C.accent, background: `${typeColor[idea.type || "Idea"] || C.accent}15`, padding: "2px 7px", borderRadius: 10, flexShrink: 0 }}>{idea.type || "Idea"}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{idea.title}</span>
                  </div>
                  {idea.description && <p style={{ fontSize: 12, color: C.muted, margin: 0, lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const, maxWidth: 480 }}>{idea.description}</p>}
                </td>
                <td style={{ padding: "12px 0", paddingRight: 24 }}><span style={{ fontSize: 13, color: C.muted }}>{idea.area || "—"}</span></td>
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
   MUSIC CHARTS SECTION
──────────────────────────────────────────── */
type MusicTrack = { id: string; rank: number; title: string; artist: string; artworkUrl: string; spotifyUrl: string; previewUrl: string };

const musicCache: Record<string, MusicTrack[]> = {};

function MusicSection({ C, W, SH, M }: { C: typeof palette["sunny"]; W: React.CSSProperties; SH: (p: { title: string; sub?: string }) => React.ReactElement; M: boolean }) {
  const [open, setOpen]             = useState(false);
  const [country, setCountry]       = useState("global");
  const [tracks, setTracks]         = useState<MusicTrack[]>([]);
  const [loading, setLoading]       = useState(false);
  const [bookmarkIds, setBookmarkIds] = useState<Set<string>>(new Set());
  const [playerId, setPlayerId]     = useState<string | null>(null);
  const [playing, setPlaying]       = useState(false);
  const audioRef                    = useRef<HTMLAudioElement | null>(null);

  function getAudio() {
    if (!audioRef.current) {
      const a = new Audio();
      a.addEventListener("ended", () => setPlaying(false));
      audioRef.current = a;
    }
    return audioRef.current;
  }

  useEffect(() => () => { audioRef.current?.pause(); }, []);

  function loadBookmarks() {
    fetch("/api/spotify/bookmarks").then(r => r.json()).then(d => {
      if (Array.isArray(d)) setBookmarkIds(new Set(d.map((b: any) => b.spotifyId || "").filter(Boolean)));
    }).catch(() => {});
  }

  useEffect(() => { if (open) loadBookmarks(); }, [open]);

  function loadCharts(c: string) {
    if (musicCache[c]) { setTracks(musicCache[c]); return; }
    setLoading(true); setTracks([]);
    fetch(`/api/spotify/charts?country=${c}`)
      .then(r => r.json())
      .then(d => { const t = d.tracks || []; setTracks(t); musicCache[c] = t; })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => { if (open) loadCharts(country); }, [open, country]);

  function playTrack(t: MusicTrack) {
    if (!t.previewUrl) return;
    const a = getAudio();
    if (playerId === t.id) {
      if (playing) { a.pause(); setPlaying(false); } else { a.play().catch(() => {}); setPlaying(true); }
      return;
    }
    a.src = t.previewUrl;
    a.play().catch(() => {});
    setPlayerId(t.id); setPlaying(true);
  }

  async function toggleBookmark(t: MusicTrack) {
    if (bookmarkIds.has(t.id)) {
      const all = await fetch("/api/spotify/bookmarks").then(r => r.json()).catch(() => []);
      const bm = all.find((b: any) => b.spotifyId === t.id);
      if (bm) await fetch(`/api/spotify/bookmarks/${bm.id}`, { method: "DELETE" });
    } else {
      await fetch("/api/spotify/bookmarks", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t.title, artist: t.artist, artworkUrl: t.artworkUrl || null, spotifyUrl: t.spotifyUrl || null, previewUrl: t.previewUrl || null, spotifyId: t.id, country }) });
    }
    loadBookmarks();
  }

  const COUNTRIES = [
    { code: "global", flag: "🌍", label: "Global" },
    { code: "gb",     flag: "🇬🇧", label: "UK" },
    { code: "us",     flag: "🇺🇸", label: "US" },
    { code: "in",     flag: "🇮🇳", label: "India" },
  ];

  return (
    <section id="music" style={{ ...W, padding: M ? "32px 16px" : "40px 32px" }} data-testid="section-music">
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: open ? 20 : 0 }}>
        <SH title="Music Charts" sub="Top 20 right now" />
        <button onClick={() => setOpen(o => !o)} data-testid="button-music-toggle"
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 20, border: `1.5px solid ${C.border}`, background: open ? C.btnBg : "transparent", color: open ? C.btnText : C.muted, cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "Inter,sans-serif", transition: "all .15s" }}>
          🎵 {open ? "Close" : "Open"}
          <span style={{ display: "inline-block", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
        </button>
      </div>

      {open && (
        <div>
          {/* Country pills + full page link */}
          <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" as const, alignItems: "center" }}>
            {COUNTRIES.map(c => (
              <button key={c.code} onClick={() => setCountry(c.code)} data-testid={`music-country-${c.code}`}
                style={{ padding: "6px 14px", borderRadius: 20, border: "1.5px solid", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "Inter,sans-serif", transition: "all .15s",
                  borderColor: country === c.code ? "#1ed760" : C.border,
                  background:  country === c.code ? "rgba(30,215,96,0.1)" : "transparent",
                  color:       country === c.code ? "#1ed760" : C.muted }}>
                {c.flag} {c.label}
              </button>
            ))}
            <a href="/spotify" style={{ marginLeft: "auto", fontSize: 12, fontWeight: 700, color: C.muted, textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}
              onMouseOver={e => (e.currentTarget as HTMLElement).style.color = "#1ed760"}
              onMouseOut={e => (e.currentTarget as HTMLElement).style.color = C.muted}>
              More countries + Search →
            </a>
          </div>

          {/* Track list — dark card regardless of page theme */}
          <div style={{ background: "#0c1a0c", borderRadius: 16, overflow: "hidden", border: "1px solid rgba(30,215,96,0.1)" }}>
            {loading && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <div style={{ width: 18, height: 10, borderRadius: 3, background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />
                <div style={{ width: 40, height: 40, borderRadius: 6, background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: 11, borderRadius: 4, background: "rgba(255,255,255,0.06)", marginBottom: 6, width: "48%" }} />
                  <div style={{ height: 9,  borderRadius: 4, background: "rgba(255,255,255,0.04)", width: "32%" }} />
                </div>
              </div>
            ))}

            {!loading && tracks.slice(0, 10).map((t, i) => {
              const isActive  = playerId === t.id;
              const isPlaying = isActive && playing;
              const saved     = bookmarkIds.has(t.id);
              return (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderBottom: i < 9 ? "1px solid rgba(255,255,255,0.04)" : "none", background: isActive ? "rgba(30,215,96,0.06)" : "transparent", transition: "background .15s" }}
                  data-testid={`music-track-${t.id}`}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.22)", minWidth: 18, textAlign: "right", flexShrink: 0 }}>{t.rank}</span>
                  {t.artworkUrl
                    ? <img src={t.artworkUrl} alt={t.title} style={{ width: 40, height: 40, borderRadius: 6, objectFit: "cover", flexShrink: 0 }} />
                    : <div style={{ width: 40, height: 40, borderRadius: 6, background: "rgba(30,215,96,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 16 }}>🎵</div>}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.artist}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                    <button onClick={() => toggleBookmark(t)} data-testid={`music-bookmark-${t.id}`}
                      style={{ background: "none", border: "none", cursor: "pointer", color: saved ? "#1ed760" : "rgba(255,255,255,0.25)", padding: 5, display: "flex", transition: "color .15s", fontSize: 14 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                    </button>
                    {t.previewUrl ? (
                      <button onClick={() => playTrack(t)} data-testid={`music-play-${t.id}`}
                        style={{ width: 28, height: 28, borderRadius: "50%", border: "none", background: isPlaying ? "#1ed760" : "rgba(255,255,255,0.1)", color: isPlaying ? "#000" : "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s" }}>
                        {isPlaying
                          ? <svg width="8" height="10" viewBox="0 0 10 13" fill="currentColor"><rect x="0" y="0" width="3.5" height="13"/><rect x="6.5" y="0" width="3.5" height="13"/></svg>
                          : <svg width="8" height="10" viewBox="0 0 10 13" fill="currentColor"><path d="M0 0L10 6.5L0 13V0Z"/></svg>}
                      </button>
                    ) : <div style={{ width: 28 }} />}
                    <a href={t.spotifyUrl || "#"} target="_blank" rel="noopener noreferrer" title="Open in Spotify"
                      style={{ color: "rgba(255,255,255,0.2)", display: "flex", transition: "color .15s" }}
                      onMouseOver={e => (e.currentTarget as HTMLElement).style.color = "#1ed760"}
                      onMouseOut={e => (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.2)"}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
                    </a>
                  </div>
                </div>
              );
            })}

            {!loading && tracks.length > 0 && (
              <div style={{ padding: "11px 16px", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
                <a href="/spotify" style={{ fontSize: 13, fontWeight: 700, color: "#1ed760", textDecoration: "none" }}>
                  All 20 + Search →
                </a>
              </div>
            )}

            {!loading && tracks.length === 0 && (
              <div style={{ padding: "32px 20px", textAlign: "center" }}>
                <p style={{ fontSize: 14, color: "rgba(255,255,255,0.35)" }}>No chart data available. Try again shortly.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/* ────────────────────────────────────────────
   PAGE
──────────────────────────────────────────── */
function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 68;
  window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
}

export default function HomePage() {
  const [theme, setTheme] = useState<Theme>(() =>
    (localStorage.getItem("ha-theme") as Theme) || "sunny"
  );
  const [email, setEmail] = useState("");
  const [done, setDone]   = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const M = useWindowWidth() < 768;

  useEffect(() => { localStorage.setItem("ha-theme", theme); }, [theme]);
  useEffect(() => { if (!M) setMenuOpen(false); }, [M]);

  const pinged = useRef(false);
  useEffect(() => {
    if (pinged.current) return;
    pinged.current = true;
    fetch("/api/visit", { method: "POST" }).catch(() => {});
  }, []);

  const subscribe = useMutation({
    mutationFn: (e: string) => apiRequest("POST", "/api/newsletter", { email: e }),
    onSuccess: () => setDone(true),
  });

  const C  = palette[theme];
  const W: React.CSSProperties = { maxWidth: 1080, margin: "0 auto", padding: "0 32px" };
  const Rule = () => <hr style={{ border: "none", borderTop: `1px solid ${C.border}`, margin: 0 }} />;

  const SH = ({ title, sub }: { title: string; sub?: string }) => (
    <div style={{ marginBottom: 24 }}>
      {sub && (
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.2px", textTransform: "uppercase" as const, color: C.accent, margin: "0 0 6px", opacity: 0.8 }}>{sub}</p>
      )}
      <h2 style={{ fontSize: M ? 20 : 22, fontWeight: 800, letterSpacing: "-0.5px", color: C.text, margin: 0, lineHeight: 1.2 }}>{title}</h2>
    </div>
  );

  return (
    <div style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", background: C.page, color: C.text, lineHeight: 1.6, WebkitFontSmoothing: "antialiased" as const, transition: "background .25s, color .25s", minHeight: "100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet" />

      {/* ── NAV ── */}
      <header style={{ borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 200, background: C.header, backdropFilter: "blur(10px)", transition: "background .25s, border-color .25s" }}>
        <div style={{ ...W, padding: M ? "0 16px" : "0 32px", height: 54, display: "flex", alignItems: "center", gap: 12 }}>
          <a href="/" style={{ fontSize: 15, fontWeight: 900, letterSpacing: "-0.5px", color: C.text, textDecoration: "none", marginRight: "auto" }}>
            Human<span style={{ color: C.accent }}>Agency</span>
          </a>

          {/* desktop nav */}
          {!M && (
            <nav style={{ display: "flex", gap: 2 }}>
              {[["miru","Miru"],["news","News"],["watch","Briefing"],["tweets","Tweets"],["music","Music"],["ideas","Ideas"],["directory","Directory"],["experts","Experts"]].map(([id,l]) => (
                <button key={id}
                  onClick={() => scrollToSection(id)}
                  style={{ fontSize: 13, fontWeight: 500, color: C.muted, background: "transparent", border: "none", cursor: "pointer", padding: "5px 10px", borderRadius: 8, transition: "background .12s, color .12s" }}
                  onMouseOver={e => { e.currentTarget.style.background = C.section; e.currentTarget.style.color = C.text; }}
                  onMouseOut={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.muted; }}>{l}</button>
              ))}
              <a href="/books"
                style={{ fontSize: 13, fontWeight: 500, color: C.muted, textDecoration: "none", padding: "5px 10px", borderRadius: 8, transition: "background .12s, color .12s" }}
                onMouseOver={e => { (e.currentTarget as HTMLElement).style.background = C.section; (e.currentTarget as HTMLElement).style.color = C.text; }}
                onMouseOut={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = C.muted; }}>Books</a>
            </nav>
          )}

          {/* search — desktop only */}
          {!M && <AlgoliaSearch theme={theme} />}

          {/* theme toggle */}
          <div style={{ display: "flex", background: C.section, borderRadius: 50, padding: 3, border: `1px solid ${C.border}`, gap: 2 }}>
            {THEMES.map(t => (
              <button key={t.key} onClick={() => setTheme(t.key)} title={t.label} data-testid={`theme-${t.key}`}
                style={{ fontSize: 14, lineHeight: 1, padding: "5px 8px", borderRadius: 50, border: "none", cursor: "pointer", background: theme === t.key ? C.btnBg : "transparent", transition: "background .15s" }}>
                {t.icon}
              </button>
            ))}
          </div>

          {/* hamburger — mobile only */}
          {M && (
            <button onClick={() => setMenuOpen(o => !o)} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, color: C.text, fontSize: 20, lineHeight: 1 }}>
              {menuOpen ? "✕" : "☰"}
            </button>
          )}
        </div>

        {/* mobile dropdown */}
        {M && menuOpen && (
          <div style={{ borderTop: `1px solid ${C.border}`, background: C.header, padding: "8px 16px 16px" }}>
            <nav style={{ display: "flex", flexDirection: "column", gap: 2, marginBottom: 12 }}>
              {[["miru","Miru"],["news","News"],["watch","Briefing"],["tweets","Tweets"],["music","Music"],["ideas","Ideas"],["directory","Directory"],["experts","Experts"]].map(([id,l]) => (
                <button key={id}
                  onClick={() => { setMenuOpen(false); setTimeout(() => scrollToSection(id), 80); }}
                  style={{ fontSize: 15, fontWeight: 500, color: C.muted, background: "none", border: "none", cursor: "pointer", padding: "10px 8px", borderRadius: 8, textAlign: "left" as const }}>{l}</button>
              ))}
              <a href="/books" onClick={() => setMenuOpen(false)}
                style={{ fontSize: 15, fontWeight: 500, color: C.muted, textDecoration: "none", padding: "10px 8px", borderRadius: 8 }}>Books</a>
            </nav>
            <AlgoliaSearch theme={theme} />
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section data-testid="section-hero">
        <div style={{ ...W, padding: M ? "20px 16px 28px" : "28px 32px 40px" }}>
          <DailyStrip C={C} />
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase" as const, color: C.accent, marginBottom: 16, opacity: 0.75 }}>
            Human Agency + AI
          </p>
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif", fontSize: M ? "clamp(34px, 10vw, 52px)" : "clamp(42px, 6vw, 78px)", fontWeight: 800, letterSpacing: "-1px", lineHeight: 1.1, color: C.text, maxWidth: 820, margin: "0 0 20px" }}>
            All you need<br />is a curious mind.
          </h1>
          <p style={{ fontSize: M ? 15 : 18, color: C.muted, margin: 0, maxWidth: 560, lineHeight: 1.6 }}>
            If you're curious, you're already ahead. Tools, ideas and intelligence to take it further — the AI is just the engine. You're the driver.
          </p>
        </div>
        <Rule />
      </section>

      {/* ── MIRU ── */}
      <section id="miru" data-testid="section-miru">
        <div style={{ ...W, padding: M ? "32px 16px" : "40px 32px" }}>
          <div style={{ marginBottom: 28 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.2px", textTransform: "uppercase" as const, color: C.accent, marginBottom: 6, opacity: 0.8 }}>Tools</p>
            <h2 style={{ fontSize: M ? 20 : 22, fontWeight: 800, letterSpacing: "-0.5px", color: C.text, margin: 0, lineHeight: 1.2 }}>Miru — local intelligence for the UK</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: M ? "1fr" : "1fr 1fr", gap: M ? 28 : 48, alignItems: "start" }}>
            <div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" as const, color: "#10b981", marginBottom: 14 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
                Live now
              </span>
              <p style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: M ? 24 : 30, fontWeight: 800, letterSpacing: "-0.5px", lineHeight: 1.2, color: C.text, marginBottom: 12 }}>Know more.<br />Decide better.</p>
              <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.7, marginBottom: 24, maxWidth: 380 }}>
                Eight AI-powered tools that give you the kind of intelligence that used to take hours. Area reports, company research, brand analysis, fuel prices, elections data, product lookup, interesting places nearby, and your own document library — built for the UK.
              </p>
              <a href="https://miru.humanagency.co" target="_blank" rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, padding: "12px 24px", borderRadius: 50, background: C.btnBg, color: C.btnText, textDecoration: "none" }}
                data-testid="link-miru">Open Miru →</a>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { icon: "🏠", t: "Area Report",          d: "Property & local intel.",           url: "https://miru.humanagency.co/#report" },
                { icon: "💼", t: "Company Intel",       d: "Research any company.",             url: "https://miru.humanagency.co/#company" },
                { icon: "📚", t: "My Library",          d: "Docs, PDFs & chat.",                url: "https://miru.humanagency.co/#library" },
                { icon: "⛽", t: "Fuel Prices",         d: "Live UK prices near you.",          url: "https://miru.humanagency.co/#fuel" },
                { icon: "🏷️", t: "Brand Intel",         d: "Timeline, rivals & more.",          url: "https://miru.humanagency.co/#brand" },
                { icon: "📦", t: "Product Finder",      d: "Scan or search any product.",       url: "https://miru.humanagency.co/#scan" },
                { icon: "🗳️", t: "Elections",           d: "Candidates & polling station.",     url: "https://miru.humanagency.co/#elections" },
                { icon: "📍", t: "Interesting Places",  d: "Cafes, pubs, parks & more nearby.", url: "https://miru.humanagency.co/#places" },
              ].map((f, i) => (
                <a key={i} href={f.url} target="_blank" rel="noopener noreferrer"
                  style={{ background: C.section, borderRadius: 14, padding: M ? "14px 12px" : "16px 14px", textDecoration: "none", border: `1px solid ${C.border}`, transition: "border-color .12s" }}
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
      <section id="news" style={{ ...W, padding: M ? "32px 16px" : "40px 32px" }} data-testid="section-news">
        <SH title="News" />
        <NewsGrid theme={theme} mobile={M} />
      </section>
      <Rule />

      {/* ── WATCH ── */}
      <WatchSection C={C} W={W} SH={SH} M={M} />
      <Rule />

      {/* ── TWEETS ── */}
      <section id="tweets" style={{ ...W, padding: M ? "32px 16px" : "40px 32px" }} data-testid="section-tweets">
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 28 }}>
          <SH title="Latest Tweets" />
          {!M && <a href="https://x.com/mekalav" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: C.muted, textDecoration: "none", marginTop: -28 }}>@mekalav on X →</a>}
        </div>
        <TwitterFeed theme={theme} />
      </section>
      <Rule />

      {/* ── MUSIC CHARTS ── */}
      <MusicSection C={C} W={W} SH={SH} M={M} />
      <Rule />

      {/* ── IDEAS ── */}
      <IdeasSection C={C} W={W} SH={SH} M={M} />
      <Rule />

      {/* ── AI PEOPLE DIRECTORY ── */}
      <AiPeopleSection C={C} W={W} SH={SH} M={M} />
      <Rule />

      {/* ── AI EXPERTS ── */}
      <section id="experts" style={{ ...W, padding: M ? "32px 16px" : "40px 32px" }} data-testid="section-experts">
        <SH title="AI Experts" sub="People worth following" />
        {M ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {EXPERTS.map((e, i) => (
              <div key={i} style={{ background: C.section, borderRadius: 12, padding: "14px 16px", border: `1px solid ${C.border}` }} data-testid={`expert-${i}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 2 }}>
                  <p style={{ fontSize: 14, fontWeight: 700, color: C.text, margin: 0 }}>{e.name}</p>
                  <a href={`https://x.com/${e.x}`} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 12, color: C.faint, textDecoration: "none" }}>@{e.x}</a>
                </div>
                <p style={{ fontSize: 13, color: C.muted, margin: "2px 0" }}>{e.role}</p>
                <p style={{ fontSize: 12, color: C.faint, margin: 0 }}>{e.focus}</p>
              </div>
            ))}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {["Name","Role","Focus","X"].map(h => (
                  <th key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase" as const, color: C.faint, textAlign: "left" as const, paddingBottom: 10, paddingRight: 24 }}>{h}</th>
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
        )}
      </section>
      <Rule />

      {/* ── NEWSLETTER + FOOTER ── */}
      <div style={{ ...W, padding: M ? "32px 16px 40px" : "40px 32px 52px" }}>
        <div style={{ display: "flex", flexDirection: M ? "column" : "row", alignItems: M ? "flex-start" : "center", justifyContent: "space-between", gap: 20, marginBottom: 36 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-0.3px", color: C.text, marginBottom: 4 }}>The Human Agency Letter</p>
            <p style={{ fontSize: 13, color: C.muted }}>AI, startups, and better decisions. No spam.</p>
          </div>
          {done ? (
            <p style={{ fontSize: 14, fontWeight: 600, color: "#10b981" }} data-testid="text-subscribed">✓ You're subscribed!</p>
          ) : (
            <form onSubmit={e => { e.preventDefault(); if (email) subscribe.mutate(email); }} style={{ display: "flex", flexDirection: M ? "column" : "row", gap: 8, width: M ? "100%" : "auto" }} data-testid="form-newsletter">
              <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required
                data-testid="input-email"
                style={{ fontFamily: "Inter,sans-serif", fontSize: 13, padding: "9px 14px", borderRadius: 10, border: `1px solid ${C.border}`, outline: "none", width: M ? "100%" : 200, color: C.text, background: C.section, boxSizing: "border-box" as const }} />
              <button type="submit" disabled={subscribe.isPending} data-testid="button-subscribe"
                style={{ fontFamily: "Inter,sans-serif", fontSize: 13, fontWeight: 700, padding: "9px 18px", borderRadius: 10, border: "none", background: C.btnBg, color: C.btnText, cursor: "pointer" }}>
                {subscribe.isPending ? "…" : "Subscribe"}
              </button>
            </form>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 20, borderTop: `1px solid ${C.border}` }}>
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
