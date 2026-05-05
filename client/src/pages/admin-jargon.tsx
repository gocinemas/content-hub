import React, { useState, useEffect, useRef } from "react";

type JargonTerm = {
  id: number;
  term: string;
  definition: string;
  category: string | null;
  aliases: string | null;
  createdAt: string;
};

const CATEGORIES = ["Model", "Technique", "Company", "Framework", "Other"];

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

const BLANK = { term: "", definition: "", category: "", aliases: "" };

export default function AdminJargonPage() {
  const [items, setItems] = useState<JargonTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<number | "new" | null>(null);
  const [draft, setDraft] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  function flash(text: string, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3200);
  }

  async function load() {
    setLoading(true);
    const r = await fetch("/api/jargon");
    const data = await r.json();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function scrollToForm() {
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function startNew() {
    setEditId("new");
    setDraft({ ...BLANK });
    scrollToForm();
  }

  function startEdit(item: JargonTerm) {
    setEditId(item.id);
    setDraft({
      term: item.term,
      definition: item.definition,
      category: item.category || "",
      aliases: item.aliases || "",
    });
    scrollToForm();
  }

  async function save() {
    if (!draft.term.trim()) { flash("Term is required", false); return; }
    if (!draft.definition.trim()) { flash("Definition is required", false); return; }
    setSaving(true);
    try {
      const body = {
        term: draft.term.trim(),
        definition: draft.definition.trim(),
        category: draft.category || null,
        aliases: draft.aliases?.trim() || null,
      };
      const url = editId === "new" ? "/api/jargon" : `/api/jargon/${editId}`;
      const method = editId === "new" ? "POST" : "PUT";
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error((await r.json()).message || "Failed");
      flash(editId === "new" ? "Term added!" : "Saved");
      setEditId(null);
      load();
    } catch (e: any) {
      flash(e.message, false);
    } finally {
      setSaving(false);
    }
  }

  async function del(id: number) {
    if (!confirm("Delete this term?")) return;
    setDeleting(id);
    await fetch(`/api/jargon/${id}`, { method: "DELETE" });
    flash("Deleted");
    setDeleting(null);
    load();
  }

  const inp: React.CSSProperties = {
    width: "100%", fontFamily: "Inter, sans-serif", fontSize: 13,
    padding: "8px 11px", borderRadius: 8, border: "1px solid #d1d5db",
    outline: "none", color: "#111", background: "#fff", boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4,
  };

  return (
    <div style={{ fontFamily: "Inter, sans-serif", minHeight: "100vh", background: "#f9f9f9", color: "#111" }}>
      <header style={{ background: "#fff", borderBottom: "1px solid #ebebeb", padding: "0 32px", height: 54, display: "flex", alignItems: "center", gap: 16 }}>
        <a href="/" style={{ fontSize: 14, fontWeight: 900, letterSpacing: "-0.5px", color: "#111", textDecoration: "none" }}>
          Human<span style={{ color: "#dc2626" }}>Agency</span>
        </a>
        <span style={{ color: "#ddd" }}>›</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#444" }}>Jargon Admin</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
          <a href="/jargon" style={{ fontSize: 12, color: "#666", textDecoration: "none" }}>← View Jargon</a>
          <button
            onClick={startNew}
            style={{ fontSize: 13, fontWeight: 700, padding: "7px 16px", borderRadius: 8, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}
          >
            + Add Term
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "32px 24px" }}>
        {msg && (
          <div style={{ marginBottom: 20, padding: "10px 16px", borderRadius: 10, background: msg.ok ? "#d1fae5" : "#fee2e2", color: msg.ok ? "#065f46" : "#991b1b", fontSize: 13, fontWeight: 600 }}>
            {msg.text}
          </div>
        )}

        {/* Form */}
        {editId !== null && (
          <div ref={formRef} style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", padding: 24, marginBottom: 28 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 20px" }}>
              {editId === "new" ? "Add Term" : "Edit Term"}
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              {/* Term */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={labelStyle}>Term *</label>
                <input
                  style={inp}
                  placeholder="e.g. Transformer, RAG, Claude"
                  value={draft.term}
                  onChange={e => setDraft(d => ({ ...d, term: e.target.value }))}
                />
              </div>

              {/* Definition */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={labelStyle}>Definition *</label>
                <textarea
                  style={{ ...inp, minHeight: 90, resize: "vertical" as const }}
                  placeholder="Plain-English explanation of what this term means…"
                  value={draft.definition}
                  onChange={e => setDraft(d => ({ ...d, definition: e.target.value }))}
                />
              </div>

              {/* Category */}
              <div>
                <label style={labelStyle}>Category</label>
                <select
                  style={{ ...inp }}
                  value={draft.category}
                  onChange={e => setDraft(d => ({ ...d, category: e.target.value }))}
                >
                  <option value="">— none —</option>
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Aliases */}
              <div>
                <label style={labelStyle}>Aliases <span style={{ fontWeight: 400, color: "#999" }}>(comma-separated, optional)</span></label>
                <input
                  style={inp}
                  placeholder="e.g. GPT-4, o1, Orion"
                  value={draft.aliases}
                  onChange={e => setDraft(d => ({ ...d, aliases: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={save}
                disabled={saving}
                style={{ fontSize: 13, fontWeight: 700, padding: "9px 20px", borderRadius: 9, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}
              >
                {saving ? "Saving…" : editId === "new" ? "Add Term" : "Save Changes"}
              </button>
              <button
                onClick={() => setEditId(null)}
                style={{ fontSize: 13, fontWeight: 600, padding: "9px 16px", borderRadius: 9, border: "1px solid #d1d5db", background: "#fff", color: "#555", cursor: "pointer" }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* List */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h2 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>
              Glossary ({items.length} term{items.length !== 1 ? "s" : ""})
            </h2>
          </div>

          {loading ? (
            <p style={{ padding: 24, fontSize: 13, color: "#888" }}>Loading…</p>
          ) : items.length === 0 ? (
            <div style={{ padding: "40px 24px", textAlign: "center" }}>
              <p style={{ fontSize: 32, margin: "0 0 8px" }}>📖</p>
              <p style={{ fontSize: 15, fontWeight: 700, margin: "0 0 6px" }}>No terms yet</p>
              <p style={{ fontSize: 13, color: "#888" }}>Add your first term using the button above.</p>
            </div>
          ) : (
            <div>
              {items.map((item, i) => {
                const catColor = categoryStyle(item.category);
                return (
                  <div
                    key={item.id}
                    style={{
                      display: "flex", gap: 16, padding: "14px 20px",
                      borderBottom: i < items.length - 1 ? "1px solid #f3f4f6" : "none",
                      alignItems: "flex-start",
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 14, fontWeight: 700 }}>{item.term}</span>
                        {item.category && (
                          <span style={{
                            fontSize: 10, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase",
                            padding: "2px 7px", borderRadius: 10,
                            background: catColor.bg, color: catColor.text,
                          }}>
                            {item.category}
                          </span>
                        )}
                      </div>
                      {item.aliases && (
                        <p style={{ fontSize: 11, color: "#9ca3af", margin: "0 0 4px" }}>
                          Aliases: {item.aliases}
                        </p>
                      )}
                      <p style={{ fontSize: 13, color: "#555", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.definition.slice(0, 140)}{item.definition.length > 140 ? "…" : ""}
                      </p>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                      <button
                        onClick={() => startEdit(item)}
                        style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer" }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => del(item.id)}
                        disabled={deleting === item.id}
                        style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fff", color: "#dc2626", cursor: "pointer" }}
                      >
                        {deleting === item.id ? "…" : "Delete"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
