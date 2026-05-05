import { useState, useEffect, useRef } from "react";

type JargonTerm = {
  id: number;
  term: string;
  definition: string;
  category: string | null;
  aliases: string | null;
  createdAt: string;
};

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Model:     { bg: "#dbeafe", text: "#2563eb" },
  Technique: { bg: "#d1fae5", text: "#059669" },
  Company:   { bg: "#fee2e2", text: "#dc2626" },
  Framework: { bg: "#fef3c7", text: "#d97706" },
  Other:     { bg: "#f3f4f6", text: "#6b7280" },
};

function categoryStyle(cat: string | null) {
  if (!cat) return CATEGORY_COLORS["Other"];
  return CATEGORY_COLORS[cat] || CATEGORY_COLORS["Other"];
}

function matchesTerm(t: JargonTerm, q: string): boolean {
  const lower = q.toLowerCase();
  if (t.term.toLowerCase().includes(lower)) return true;
  if (t.definition.toLowerCase().includes(lower)) return true;
  if (t.aliases && t.aliases.toLowerCase().includes(lower)) return true;
  return false;
}

export default function JargonPage() {
  const [terms, setTerms] = useState<JargonTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/jargon")
      .then(r => r.json())
      .then(d => { setTerms(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = search.trim()
    ? terms.filter(t => matchesTerm(t, search.trim()))
    : terms;

  const inp: React.CSSProperties = {
    width: "100%",
    fontFamily: "Inter, sans-serif",
    fontSize: 18,
    padding: "14px 20px",
    borderRadius: 12,
    border: "1.5px solid #e5e7eb",
    outline: "none",
    color: "#111",
    background: "#fff",
    boxSizing: "border-box",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  };

  return (
    <div style={{ fontFamily: "Inter, sans-serif", minHeight: "100vh", background: "#f9f9f9", color: "#111" }}>
      {/* Nav */}
      <div style={{ background: "#fff", borderBottom: "1px solid #ebebeb", padding: "0 32px", height: 52, display: "flex", alignItems: "center", gap: 16 }}>
        <a
          href="https://humanagency.co"
          style={{ fontSize: 13, fontWeight: 600, color: "#666", textDecoration: "none" }}
        >
          ← humanagency.co
        </a>
        <div style={{ width: 1, height: 16, background: "#e5e7eb" }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: "#111" }}>AI Jargon Glossary</span>
        <div style={{ marginLeft: "auto" }}>
          <a href="/admin/jargon" style={{ fontSize: 12, color: "#aaa", textDecoration: "none" }}>Admin</a>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px 80px" }}>
        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 36, fontWeight: 900, letterSpacing: "-1px", margin: "0 0 10px" }}>
            AI Jargon
          </h1>
          <p style={{ fontSize: 16, color: "#666", margin: 0 }}>
            Plain-English definitions for AI terms — no PhD required.
          </p>
        </div>

        {/* Search */}
        <div style={{ marginBottom: 32 }}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search terms, definitions, or aliases…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={inp}
          />
        </div>

        {/* Results */}
        {loading ? (
          <p style={{ color: "#aaa", fontSize: 14 }}>Loading glossary…</p>
        ) : filtered.length === 0 && search.trim() ? (
          <div style={{ textAlign: "center", padding: "48px 0" }}>
            <p style={{ fontSize: 16, color: "#555", margin: "0 0 8px" }}>
              No match for <strong>"{search.trim()}"</strong>
            </p>
            <a
              href={`mailto:mekala@gmail.com?subject=AI Jargon suggestion: ${encodeURIComponent(search.trim())}&body=I'd like to suggest adding "${encodeURIComponent(search.trim())}" to the AI Jargon glossary.`}
              style={{ fontSize: 14, color: "#2563eb", textDecoration: "none" }}
            >
              Suggest it →
            </a>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "#aaa" }}>
            <p style={{ fontSize: 15 }}>No terms yet. Check back soon.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {filtered.map(t => {
              const catColor = categoryStyle(t.category);
              return (
                <div key={t.id} style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", padding: "20px 24px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px", lineHeight: 1.2 }}>{t.term}</span>
                    {t.category && (
                      <span style={{
                        fontSize: 11, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase",
                        padding: "3px 9px", borderRadius: 20,
                        background: catColor.bg, color: catColor.text,
                        alignSelf: "center",
                      }}>
                        {t.category}
                      </span>
                    )}
                  </div>
                  {t.aliases && (
                    <p style={{ fontSize: 12, color: "#9ca3af", margin: "0 0 8px" }}>
                      Also: {t.aliases.split(",").map(a => a.trim()).filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p style={{ fontSize: 15, color: "#374151", lineHeight: 1.65, margin: 0 }}>
                    {t.definition}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer count */}
        {!loading && terms.length > 0 && (
          <p style={{ marginTop: 32, fontSize: 12, color: "#bbb", textAlign: "center" }}>
            {terms.length} term{terms.length !== 1 ? "s" : ""} in the glossary
            {search.trim() && filtered.length !== terms.length ? ` · ${filtered.length} matched` : ""}
          </p>
        )}
      </div>
    </div>
  );
}
