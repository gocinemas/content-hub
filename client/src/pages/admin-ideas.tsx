import { useState, useEffect } from "react";

type Idea = {
  id: number;
  title: string;
  description: string | null;
  area: string | null;
  type: string | null;
  status: string | null;
  source: string | null;
  createdAt: string;
};

const TYPE_OPTIONS  = ["Idea", "Podcast", "Article", "Note"];
const STATUS_OPTIONS = ["Exploring", "Building", "Soon", "Done", "Shelved"];

const TYPE_COLOR: Record<string, string> = {
  Idea: "#e63329", Podcast: "#7c3aed", Article: "#0369a1", Note: "#888",
};
const STATUS_DOT: Record<string, string> = {
  Building: "#10b981", Soon: "#f59e0b", Done: "#3b82f6", Shelved: "#94a3b8", Exploring: "#94a3b8",
};

const BLANK: Omit<Idea, "id" | "createdAt" | "source"> = {
  title: "", description: null, area: null, type: "Idea", status: "Exploring",
};

export default function AdminIdeasPage() {
  const [ideas, setIdeas]     = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState<number | "new" | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [editId, setEditId]   = useState<number | "new" | null>(null);
  const [draft, setDraft]     = useState<typeof BLANK>(BLANK);
  const [filter, setFilter]   = useState("All");
  const [search, setSearch]   = useState("");
  const [msg, setMsg]         = useState<{ text: string; ok: boolean } | null>(null);

  function flash(text: string, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3000);
  }

  async function load() {
    setLoading(true);
    const r = await fetch("/api/ideas");
    const data = await r.json();
    setIdeas(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function startEdit(idea: Idea) {
    setEditId(idea.id);
    setDraft({ title: idea.title, description: idea.description, area: idea.area, type: idea.type || "Idea", status: idea.status || "Exploring" });
  }

  function startNew() {
    setEditId("new");
    setDraft({ ...BLANK });
  }

  function cancelEdit() { setEditId(null); }

  async function saveEdit(id: number | "new") {
    if (!draft.title.trim()) { flash("Title is required", false); return; }
    setSaving(id);
    try {
      const body = { ...draft, title: draft.title.trim() };
      const url  = id === "new" ? "/api/ideas" : `/api/ideas/${id}`;
      const r    = await fetch(url, { method: id === "new" ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error((await r.json()).message || "Failed");
      flash(id === "new" ? "Idea added!" : "Saved");
      setEditId(null);
      load();
    } catch (e: any) {
      flash(e.message, false);
    } finally {
      setSaving(null);
    }
  }

  async function deleteIdea(id: number) {
    setDeleting(id);
    try {
      const r = await fetch(`/api/ideas/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error("Failed");
      flash("Deleted");
      setIdeas(p => p.filter(i => i.id !== id));
    } catch (e: any) {
      flash(e.message, false);
    } finally {
      setDeleting(null);
    }
  }

  const visible = ideas.filter(i => {
    if (filter !== "All" && (i.type || "Idea") !== filter) return false;
    if (search && !i.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const F: React.CSSProperties = {
    fontFamily: "'Inter', sans-serif", fontSize: 13, padding: "7px 10px",
    borderRadius: 8, border: "1px solid #e5e7eb", outline: "none", color: "#111",
    background: "#fff", width: "100%", boxSizing: "border-box" as const,
  };

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px", fontFamily: "'Inter', sans-serif", color: "#111" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <a href="/" style={{ fontSize: 12, color: "#888", textDecoration: "none", display: "block", marginBottom: 6 }}>← Home</a>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, letterSpacing: "-0.5px" }}>Ideas Database</h1>
          <p style={{ fontSize: 13, color: "#666", margin: "4px 0 0" }}>{ideas.length} entries</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <a href="/admin/import-ideas" style={{ fontSize: 13, fontWeight: 600, padding: "9px 16px", borderRadius: 8, border: "1px solid #e5e7eb", textDecoration: "none", color: "#555" }}>
            Import from Keep
          </a>
          {editId !== "new" && (
            <button onClick={startNew} data-testid="button-new-idea" style={{ fontSize: 13, fontWeight: 700, padding: "9px 18px", borderRadius: 8, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
              + New idea
            </button>
          )}
        </div>
      </div>

      {msg && (
        <div style={{ background: msg.ok ? "#ecfdf5" : "#fef2f2", border: `1px solid ${msg.ok ? "#6ee7b7" : "#fca5a5"}`, borderRadius: 8, padding: "10px 16px", marginBottom: 16, fontSize: 13, color: msg.ok ? "#065f46" : "#991b1b" }}>
          {msg.text}
        </div>
      )}

      {/* NEW IDEA FORM */}
      {editId === "new" && (
        <div style={{ background: "#f9fafb", border: "2px solid #111", borderRadius: 12, padding: "20px", marginBottom: 20 }}>
          <p style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: ".5px", color: "#888", marginBottom: 14 }}>New Idea</p>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 8, marginBottom: 10 }}>
            <input placeholder="Title *" value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} style={F} data-testid="input-new-title" />
            <input placeholder="Area" value={draft.area || ""} onChange={e => setDraft(d => ({ ...d, area: e.target.value || null }))} style={F} />
            <select value={draft.type || "Idea"} onChange={e => setDraft(d => ({ ...d, type: e.target.value }))} style={{ ...F, color: TYPE_COLOR[draft.type || "Idea"] || "#111", fontWeight: 600 }}>
              {TYPE_OPTIONS.map(t => <option key={t}>{t}</option>)}
            </select>
            <select value={draft.status || "Exploring"} onChange={e => setDraft(d => ({ ...d, status: e.target.value }))} style={F}>
              {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <textarea placeholder="Description (optional)" value={draft.description || ""} onChange={e => setDraft(d => ({ ...d, description: e.target.value || null }))} style={{ ...F, height: 72, resize: "vertical" as const, marginBottom: 10 }} />
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => saveEdit("new")} disabled={saving === "new"} data-testid="button-save-new"
              style={{ fontSize: 13, fontWeight: 700, padding: "8px 18px", borderRadius: 8, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
              {saving === "new" ? "Saving…" : "Save idea"}
            </button>
            <button onClick={cancelEdit} style={{ fontSize: 13, padding: "8px 14px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", color: "#555" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* FILTER / SEARCH BAR */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" as const, alignItems: "center" }}>
        <input placeholder="Search titles…" value={search} onChange={e => setSearch(e.target.value)}
          style={{ ...F, width: 200 }} data-testid="input-search" />
        {["All", ...TYPE_OPTIONS].map(t => (
          <button key={t} onClick={() => setFilter(t)} style={{
            padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            border: `1.5px solid ${filter === t ? (TYPE_COLOR[t] || "#111") : "#e5e7eb"}`,
            background: filter === t ? (TYPE_COLOR[t] || "#111") : "#fff",
            color: filter === t ? "#fff" : "#555",
          }}>{t}</button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 12, color: "#888" }}>{visible.length} shown</span>
      </div>

      {/* TABLE */}
      {loading ? (
        <p style={{ color: "#888", fontSize: 13 }}>Loading…</p>
      ) : visible.length === 0 ? (
        <p style={{ color: "#888", fontSize: 13 }}>No ideas found.</p>
      ) : (
        <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                {["Type","Title","Area","Status","Actions"].map(h => (
                  <th key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".6px", textTransform: "uppercase" as const, color: "#888", textAlign: "left" as const, padding: "10px 12px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((idea, i) => (
                editId === idea.id ? (
                  <tr key={idea.id} style={{ background: "#fffbeb", borderBottom: "1px solid #e5e7eb" }}>
                    <td colSpan={5} style={{ padding: "14px 12px" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 8, marginBottom: 8 }}>
                        <input value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} style={F} data-testid={`input-edit-title-${idea.id}`} />
                        <input placeholder="Area" value={draft.area || ""} onChange={e => setDraft(d => ({ ...d, area: e.target.value || null }))} style={F} />
                        <select value={draft.type || "Idea"} onChange={e => setDraft(d => ({ ...d, type: e.target.value }))} style={{ ...F, color: TYPE_COLOR[draft.type || "Idea"] || "#111", fontWeight: 600 }}>
                          {TYPE_OPTIONS.map(t => <option key={t}>{t}</option>)}
                        </select>
                        <select value={draft.status || "Exploring"} onChange={e => setDraft(d => ({ ...d, status: e.target.value }))} style={F}>
                          {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                        </select>
                      </div>
                      <textarea placeholder="Description" value={draft.description || ""} onChange={e => setDraft(d => ({ ...d, description: e.target.value || null }))} style={{ ...F, height: 60, resize: "vertical" as const, marginBottom: 8 }} />
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => saveEdit(idea.id)} disabled={saving === idea.id}
                          style={{ fontSize: 12, fontWeight: 700, padding: "6px 14px", borderRadius: 6, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
                          {saving === idea.id ? "Saving…" : "Save"}
                        </button>
                        <button onClick={cancelEdit} style={{ fontSize: 12, padding: "6px 12px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", color: "#555" }}>Cancel</button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={idea.id} data-testid={`idea-row-${idea.id}`} style={{ borderBottom: i < visible.length - 1 ? "1px solid #f3f4f6" : "none", transition: "background .1s" }}
                    onMouseOver={e => (e.currentTarget.style.background = "#f9fafb")}
                    onMouseOut={e => (e.currentTarget.style.background = "")}>
                    <td style={{ padding: "11px 12px" }}>
                      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".4px", textTransform: "uppercase" as const, color: TYPE_COLOR[idea.type || "Idea"] || "#888", background: `${TYPE_COLOR[idea.type || "Idea"] || "#888"}15`, padding: "2px 7px", borderRadius: 10 }}>
                        {idea.type || "Idea"}
                      </span>
                    </td>
                    <td style={{ padding: "11px 12px", maxWidth: 320 }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: "#111", margin: 0 }}>{idea.title}</p>
                      {idea.description && <p style={{ fontSize: 12, color: "#888", margin: "2px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const, maxWidth: 300 }}>{idea.description}</p>}
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <span style={{ fontSize: 12, color: "#666" }}>{idea.area || <span style={{ color: "#bbb" }}>—</span>}</span>
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 500, color: "#555" }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_DOT[idea.status || "Exploring"], display: "inline-block" }} />
                        {idea.status || "Exploring"}
                      </span>
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => startEdit(idea)} data-testid={`button-edit-${idea.id}`}
                          style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", color: "#555", fontWeight: 500 }}>
                          Edit
                        </button>
                        <button onClick={() => { if (window.confirm(`Delete "${idea.title}"?`)) deleteIdea(idea.id); }} disabled={deleting === idea.id}
                          data-testid={`button-delete-${idea.id}`}
                          style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", color: "#ef4444", fontWeight: 500 }}>
                          {deleting === idea.id ? "…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
