import { useState, useEffect, useRef } from "react";

const APP_ID  = import.meta.env.VITE_ALGOLIA_APP_ID    || "";
const API_KEY = import.meta.env.VITE_ALGOLIA_SEARCH_KEY || "";
const INDEX   = encodeURIComponent(import.meta.env.VITE_ALGOLIA_INDEX || "Human Agency");

type Hit = {
  objectID: string;
  title?: string;
  description?: string;
  content?: string;
  url?: string;
  type?: string;
  [key: string]: unknown;
};

interface Props {
  theme: "sunny" | "dark" | "cloudy";
}

const bg:      Record<string, string> = { sunny: "#fff",     dark: "#1a1a1a", cloudy: "#f5f4f0" };
const text:    Record<string, string> = { sunny: "#111",     dark: "#f0f0f0", cloudy: "#2a2a2a" };
const muted:   Record<string, string> = { sunny: "#999",     dark: "#888",    cloudy: "#777"    };
const border:  Record<string, string> = { sunny: "#e5e5e5",  dark: "#333",    cloudy: "#ddd"    };
const surface: Record<string, string> = { sunny: "#f5f5f5",  dark: "#2a2a2a", cloudy: "#eeede8" };

export default function AlgoliaSearch({ theme }: Props) {
  const [open, setOpen]       = useState(false);
  const [query, setQuery]     = useState("");
  const [hits, setHits]       = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  // ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setOpen(o => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 60);
    else { setQuery(""); setHits([]); }
  }, [open]);

  // Debounced search via Algolia REST API
  useEffect(() => {
    clearTimeout(timerRef.current);
    if (!query.trim()) { setHits([]); return; }
    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://${APP_ID}-dsn.algolia.net/1/indexes/${INDEX}/query`,
          {
            method: "POST",
            headers: {
              "X-Algolia-Application-Id": APP_ID,
              "X-Algolia-API-Key": API_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ query, hitsPerPage: 8 }),
          }
        );
        const data = await res.json();
        setHits(data.hits || []);
      } catch {
        setHits([]);
      } finally {
        setLoading(false);
      }
    }, 280);
  }, [query]);

  const C = { bg: bg[theme], text: text[theme], muted: muted[theme], border: border[theme], surface: surface[theme] };

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        data-testid="button-search"
        style={{
          display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 500,
          color: C.muted, background: C.surface, border: `1px solid ${C.border}`,
          borderRadius: 10, padding: "6px 12px", cursor: "pointer", transition: "border-color .15s",
          fontFamily: "Inter,sans-serif",
        }}
        onMouseOver={e => (e.currentTarget.style.borderColor = C.text)}
        onMouseOut={e => (e.currentTarget.style.borderColor = C.border)}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        Search
        <span style={{ fontSize: 11, background: C.border, borderRadius: 5, padding: "1px 5px" }}>⌘K</span>
      </button>

      {/* Backdrop + modal */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)", zIndex: 999, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 100 }}
          data-testid="search-modal"
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ background: C.bg, borderRadius: 18, width: "100%", maxWidth: 580, margin: "0 16px", boxShadow: "0 24px 80px rgba(0,0,0,0.22)", overflow: "hidden" }}
          >
            {/* Input */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: `1px solid ${C.border}` }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2.5">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search Human Agency…"
                data-testid="input-search"
                style={{ flex: 1, fontSize: 16, border: "none", outline: "none", background: "transparent", color: C.text, fontFamily: "Inter,sans-serif" }}
              />
              {loading && <span style={{ fontSize: 13, color: C.muted }}>…</span>}
              <button onClick={() => setOpen(false)}
                style={{ fontSize: 12, color: C.muted, background: "none", border: `1px solid ${C.border}`, borderRadius: 6, padding: "2px 8px", cursor: "pointer", fontFamily: "Inter,sans-serif" }}>
                Esc
              </button>
            </div>

            {/* Results */}
            {hits.length > 0 && (
              <div style={{ maxHeight: 420, overflowY: "auto" }}>
                {hits.map((hit, i) => (
                  <a
                    key={hit.objectID}
                    href={typeof hit.url === "string" ? hit.url : "#"}
                    target={typeof hit.url === "string" && hit.url.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    data-testid={`search-hit-${i}`}
                    style={{ display: "flex", flexDirection: "column", gap: 4, padding: "14px 20px", textDecoration: "none", borderBottom: i < hits.length - 1 ? `1px solid ${C.border}` : "none", transition: "background .1s" }}
                    onMouseOver={e => (e.currentTarget.style.background = C.surface)}
                    onMouseOut={e => (e.currentTarget.style.background = "transparent")}
                  >
                    {hit.type && <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "#dc2626" }}>{String(hit.type)}</span>}
                    <span style={{ fontSize: 15, fontWeight: 600, color: C.text }}>{String(hit.title || hit.objectID)}</span>
                    {(hit.description || hit.content) && (
                      <span style={{ fontSize: 13, color: C.muted, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {String(hit.description || hit.content || "").slice(0, 180)}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            )}

            {query && !loading && hits.length === 0 && (
              <div style={{ padding: "28px 20px", textAlign: "center", color: C.muted, fontSize: 14 }}>
                No results for "<strong style={{ color: C.text }}>{query}</strong>"
              </div>
            )}

            {!query && (
              <div style={{ padding: "18px 20px", color: C.muted, fontSize: 13 }}>
                Type to search ideas, AI experts, news and more…
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
