import { useState, useEffect, useRef } from "react";
import { algoliasearch } from "algoliasearch";

const APP_ID    = import.meta.env.VITE_ALGOLIA_APP_ID    || "";
const API_KEY   = import.meta.env.VITE_ALGOLIA_SEARCH_KEY || "";
const INDEX     = import.meta.env.VITE_ALGOLIA_INDEX      || "Human Agency";

const client = algoliasearch(APP_ID, API_KEY);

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

const bg: Record<string, string> = {
  sunny:  "#fff",
  dark:   "#1a1a1a",
  cloudy: "#f5f5f0",
};
const text: Record<string, string> = {
  sunny:  "#111",
  dark:   "#f0f0f0",
  cloudy: "#2a2a2a",
};
const muted: Record<string, string> = {
  sunny:  "#999",
  dark:   "#888",
  cloudy: "#777",
};
const border: Record<string, string> = {
  sunny:  "#e5e5e5",
  dark:   "#333",
  cloudy: "#ddd",
};
const inputBg: Record<string, string> = {
  sunny:  "#f5f5f5",
  dark:   "#2a2a2a",
  cloudy: "#eeede8",
};

export default function AlgoliaSearch({ theme }: Props) {
  const [open, setOpen]       = useState(false);
  const [query, setQuery]     = useState("");
  const [hits, setHits]       = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setOpen(o => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!query.trim()) { setHits([]); return; }
    setLoading(true);
    client.searchSingleIndex({ indexName: INDEX, searchParams: { query, hitsPerPage: 8 } })
      .then(res => setHits(res.hits as Hit[]))
      .catch(() => setHits([]))
      .finally(() => setLoading(false));
  }, [query]);

  const c = { bg: bg[theme], text: text[theme], muted: muted[theme], border: border[theme], inputBg: inputBg[theme] };

  return (
    <>
      {/* Search trigger button */}
      <button
        onClick={() => setOpen(true)}
        data-testid="button-search"
        style={{
          display: "flex", alignItems: "center", gap: 8,
          fontSize: 13, fontWeight: 500, color: c.muted,
          background: c.inputBg, border: `1px solid ${c.border}`,
          borderRadius: 10, padding: "6px 12px", cursor: "pointer",
          transition: "all .15s",
        }}
        onMouseOver={e => (e.currentTarget.style.borderColor = c.text)}
        onMouseOut={e => (e.currentTarget.style.borderColor = c.border)}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        Search
        <span style={{ fontSize: 11, background: c.border, borderRadius: 5, padding: "1px 6px", color: c.muted }}>⌘K</span>
      </button>

      {/* Modal */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)", zIndex: 999, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 120 }}
          data-testid="search-modal">
          <div
            onClick={e => e.stopPropagation()}
            style={{ background: c.bg, borderRadius: 18, width: "100%", maxWidth: 580, boxShadow: "0 24px 80px rgba(0,0,0,0.2)", overflow: "hidden", margin: "0 16px" }}>
            {/* Input row */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: `1px solid ${c.border}` }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c.muted} strokeWidth="2.5">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search Human Agency…"
                data-testid="input-search"
                style={{ flex: 1, fontSize: 16, border: "none", outline: "none", background: "transparent", color: c.text, fontFamily: "Inter, sans-serif" }}
              />
              {loading && <span style={{ fontSize: 12, color: c.muted }}>…</span>}
              <button onClick={() => setOpen(false)} style={{ fontSize: 13, color: c.muted, background: "none", border: "none", cursor: "pointer" }}>Esc</button>
            </div>

            {/* Results */}
            {hits.length > 0 && (
              <div style={{ maxHeight: 420, overflowY: "auto" }}>
                {hits.map((hit, i) => (
                  <a
                    key={hit.objectID}
                    href={hit.url || "#"}
                    target={hit.url?.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    data-testid={`search-hit-${i}`}
                    style={{ display: "flex", flexDirection: "column", gap: 4, padding: "14px 20px", textDecoration: "none", borderBottom: i < hits.length - 1 ? `1px solid ${c.border}` : "none" }}
                    onMouseOver={e => (e.currentTarget.style.background = c.inputBg)}
                    onMouseOut={e => (e.currentTarget.style.background = "transparent")}
                  >
                    {hit.type && <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "#dc2626" }}>{hit.type}</span>}
                    <span style={{ fontSize: 15, fontWeight: 600, color: c.text }}>{hit.title || hit.objectID}</span>
                    {(hit.description || hit.content) && (
                      <span style={{ fontSize: 13, color: c.muted, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {String(hit.description || hit.content || "").slice(0, 160)}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            )}

            {query && !loading && hits.length === 0 && (
              <div style={{ padding: "32px 20px", textAlign: "center", color: c.muted, fontSize: 14 }}>
                No results for "<strong>{query}</strong>"
              </div>
            )}

            {!query && (
              <div style={{ padding: "20px", color: c.muted, fontSize: 13 }}>
                Type to search across ideas, news, AI experts and more…
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
