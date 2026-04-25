import { useState, useEffect } from "react";

type AiPerson = {
  id: number;
  name: string;
  role: string;
  company: string | null;
  specialism: string | null;
  location: string | null;
  linkedin: string | null;
  twitter: string | null;
  email: string | null;
  notes: string | null;
  tags: string[] | null;
  featured: string | null;
  createdAt: string;
};

const ROLE_OPTIONS = [
  "AI Engineer", "AI Researcher", "ML Engineer", "Data Scientist",
  "Field AI Engineer", "Solutions Architect", "AI Product Manager",
  "AI Consultant", "Founder", "CTO", "Other"
];

const BLANK: Omit<AiPerson, "id" | "createdAt"> = {
  name: "", role: "AI Engineer", company: null, specialism: null,
  location: null, linkedin: null, twitter: null, email: null,
  notes: null, tags: null, featured: "no",
};

const F: React.CSSProperties = {
  fontFamily: "'Inter', sans-serif", fontSize: 13, padding: "7px 10px",
  borderRadius: 8, border: "1px solid #e5e7eb", outline: "none", color: "#111",
  background: "#fff", width: "100%", boxSizing: "border-box" as const,
};

const ROLE_COLOR: Record<string, string> = {
  "AI Engineer": "#2563eb", "ML Engineer": "#7c3aed", "AI Researcher": "#0369a1",
  "Data Scientist": "#0891b2", "Field AI Engineer": "#059669", "Solutions Architect": "#d97706",
  "AI Product Manager": "#db2777", "AI Consultant": "#64748b", "Founder": "#e63329",
  "CTO": "#111", "Other": "#888",
};

function roleBadge(role: string) {
  const color = ROLE_COLOR[role] || "#888";
  return (
    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".4px", textTransform: "uppercase" as const,
      color, background: `${color}15`, padding: "2px 7px", borderRadius: 10, whiteSpace: "nowrap" as const }}>
      {role}
    </span>
  );
}

export default function AdminAiPeoplePage() {
  const [people, setPeople]   = useState<AiPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState<number | "new" | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [editId, setEditId]   = useState<number | "new" | null>(null);
  const [draft, setDraft]     = useState<typeof BLANK>({ ...BLANK });
  const [search, setSearch]   = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [msg, setMsg]         = useState<{ text: string; ok: boolean } | null>(null);

  function flash(text: string, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3500);
  }

  async function load() {
    setLoading(true);
    const r = await fetch("/api/ai-people");
    setPeople(await r.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function startEdit(p: AiPerson) {
    setEditId(p.id);
    setDraft({ name: p.name, role: p.role, company: p.company, specialism: p.specialism,
      location: p.location, linkedin: p.linkedin, twitter: p.twitter, email: p.email,
      notes: p.notes, tags: p.tags, featured: p.featured });
  }

  function startNew() { setEditId("new"); setDraft({ ...BLANK }); }
  function cancelEdit() { setEditId(null); }

  function setField(field: string, val: string | null) {
    setDraft(d => ({ ...d, [field]: val }));
  }

  async function save(id: number | "new") {
    if (!draft.name.trim()) { flash("Name is required", false); return; }
    if (!draft.role.trim()) { flash("Role is required", false); return; }
    setSaving(id);
    try {
      const body = { ...draft, name: draft.name.trim(),
        tags: draft.tags && draft.tags.length ? draft.tags : null };
      const url = id === "new" ? "/api/ai-people" : `/api/ai-people/${id}`;
      const r = await fetch(url, { method: id === "new" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error((await r.json()).message || "Failed");
      flash(id === "new" ? "Person added!" : "Saved");
      setEditId(null);
      load();
    } catch (e: any) {
      flash(e.message, false);
    } finally { setSaving(null); }
  }

  async function deletePerson(id: number, name: string) {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setDeleting(id);
    try {
      const r = await fetch(`/api/ai-people/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error("Failed");
      flash("Deleted");
      setPeople(p => p.filter(x => x.id !== id));
    } catch (e: any) {
      flash(e.message, false);
    } finally { setDeleting(null); }
  }

  const roles = ["All", ...Array.from(new Set(people.map(p => p.role)))].sort();

  const visible = people.filter(p => {
    if (roleFilter !== "All" && p.role !== roleFilter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) &&
        !(p.company || "").toLowerCase().includes(search.toLowerCase()) &&
        !(p.specialism || "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const FormRow = ({ label, field, placeholder, type = "text" }: { label: string; field: string; placeholder?: string; type?: string }) => (
    <div style={{ display: "flex", flexDirection: "column" as const, gap: 3 }}>
      <label style={{ fontSize: 11, fontWeight: 600, color: "#888", letterSpacing: ".3px" }}>{label}</label>
      <input type={type} value={(draft as any)[field] || ""}
        onChange={e => setField(field, e.target.value || null)}
        placeholder={placeholder}
        style={F} />
    </div>
  );

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 24px", fontFamily: "'Inter', sans-serif", color: "#111" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <a href="/" style={{ fontSize: 12, color: "#888", textDecoration: "none", display: "block", marginBottom: 6 }}>← Home</a>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, letterSpacing: "-0.5px" }}>AI People Directory</h1>
          <p style={{ fontSize: 13, color: "#666", margin: "4px 0 0" }}>{people.length} people in the database</p>
        </div>
        {editId !== "new" && (
          <button onClick={startNew} data-testid="button-new-person"
            style={{ fontSize: 13, fontWeight: 700, padding: "9px 18px", borderRadius: 8, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
            + Add person
          </button>
        )}
      </div>

      {/* Flash */}
      {msg && (
        <div style={{ background: msg.ok ? "#ecfdf5" : "#fef2f2", border: `1px solid ${msg.ok ? "#6ee7b7" : "#fca5a5"}`,
          borderRadius: 8, padding: "10px 16px", marginBottom: 16, fontSize: 13, color: msg.ok ? "#065f46" : "#991b1b" }}>
          {msg.text}
        </div>
      )}

      {/* New person form */}
      {editId === "new" && (
        <div style={{ background: "#f9fafb", border: "2px solid #111", borderRadius: 12, padding: "20px", marginBottom: 24 }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: ".5px", color: "#888", margin: "0 0 16px" }}>New Person</p>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 10, marginBottom: 10 }}>
            <FormRow label="Name *" field="name" placeholder="e.g. Jane Smith" />
            <div style={{ display: "flex", flexDirection: "column" as const, gap: 3 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#888", letterSpacing: ".3px" }}>Role *</label>
              <select value={draft.role} onChange={e => setField("role", e.target.value)}
                style={{ ...F, color: ROLE_COLOR[draft.role] || "#111", fontWeight: 600 }}>
                {ROLE_OPTIONS.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <FormRow label="Company" field="company" placeholder="e.g. OpenAI" />
            <FormRow label="Location" field="location" placeholder="e.g. London, UK" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 10 }}>
            <FormRow label="Specialism" field="specialism" placeholder="e.g. LLMs, RAG, Agents" />
            <FormRow label="LinkedIn URL" field="linkedin" placeholder="https://linkedin.com/in/..." />
            <FormRow label="Twitter / X handle" field="twitter" placeholder="@username" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
            <FormRow label="Email" field="email" type="email" placeholder="optional" />
            <FormRow label="Tags (comma-separated)" field="tags" placeholder="e.g. RAG, agents, startups" />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: "#888", letterSpacing: ".3px", display: "block", marginBottom: 3 }}>Notes</label>
            <textarea value={draft.notes || ""} onChange={e => setField("notes", e.target.value || null)}
              placeholder="Anything useful to know about this person…"
              style={{ ...F, height: 64, resize: "vertical" as const }} />
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => save("new")} disabled={saving === "new"} data-testid="button-save-new-person"
              style={{ fontSize: 13, fontWeight: 700, padding: "8px 18px", borderRadius: 8, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
              {saving === "new" ? "Saving…" : "Save person"}
            </button>
            <button onClick={cancelEdit}
              style={{ fontSize: 13, padding: "8px 14px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", color: "#555" }}>
              Cancel
            </button>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#555", marginLeft: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={draft.featured === "yes"} onChange={e => setField("featured", e.target.checked ? "yes" : "no")} style={{ accentColor: "#111" }} />
              Feature on homepage
            </label>
          </div>
        </div>
      )}

      {/* Filter / search */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" as const, alignItems: "center" }}>
        <input placeholder="Search name, company, specialism…" value={search} onChange={e => setSearch(e.target.value)}
          style={{ ...F, width: 260 }} data-testid="input-search" />
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          style={{ ...F, width: "auto" }}>
          {roles.map(r => <option key={r}>{r}</option>)}
        </select>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "#888" }}>{visible.length} shown</span>
      </div>

      {/* Table */}
      {loading ? (
        <p style={{ color: "#888", fontSize: 13 }}>Loading…</p>
      ) : visible.length === 0 ? (
        <p style={{ color: "#888", fontSize: 13 }}>No people found. Add someone above.</p>
      ) : (
        <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                {["Role", "Name", "Company", "Specialism", "Location", "Links", "Actions"].map(h => (
                  <th key={h} style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".6px", textTransform: "uppercase" as const,
                    color: "#888", textAlign: "left" as const, padding: "10px 12px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((person, i) => (
                editId === person.id ? (
                  <tr key={person.id} style={{ background: "#fffbeb", borderBottom: "1px solid #e5e7eb" }}>
                    <td colSpan={7} style={{ padding: "16px 12px" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 8, marginBottom: 8 }}>
                        <input value={draft.name} onChange={e => setField("name", e.target.value)} style={F} placeholder="Name *" data-testid={`input-edit-name-${person.id}`} />
                        <select value={draft.role} onChange={e => setField("role", e.target.value)}
                          style={{ ...F, color: ROLE_COLOR[draft.role] || "#111", fontWeight: 600 }}>
                          {ROLE_OPTIONS.map(r => <option key={r}>{r}</option>)}
                        </select>
                        <input value={draft.company || ""} onChange={e => setField("company", e.target.value || null)} style={F} placeholder="Company" />
                        <input value={draft.location || ""} onChange={e => setField("location", e.target.value || null)} style={F} placeholder="Location" />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 8 }}>
                        <input value={draft.specialism || ""} onChange={e => setField("specialism", e.target.value || null)} style={F} placeholder="Specialism" />
                        <input value={draft.linkedin || ""} onChange={e => setField("linkedin", e.target.value || null)} style={F} placeholder="LinkedIn URL" />
                        <input value={draft.twitter || ""} onChange={e => setField("twitter", e.target.value || null)} style={F} placeholder="Twitter @handle" />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                        <input value={draft.email || ""} onChange={e => setField("email", e.target.value || null)} style={F} placeholder="Email (optional)" type="email" />
                        <input value={Array.isArray(draft.tags) ? draft.tags.join(", ") : (draft.tags || "")} onChange={e => setField("tags", e.target.value ? e.target.value.split(",").map(t => t.trim()).filter(Boolean) as any : null)} style={F} placeholder="Tags (comma-separated)" />
                      </div>
                      <textarea value={draft.notes || ""} onChange={e => setField("notes", e.target.value || null)}
                        style={{ ...F, height: 52, resize: "vertical" as const, marginBottom: 8 }} placeholder="Notes" />
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <button onClick={() => save(person.id)} disabled={saving === person.id}
                          style={{ fontSize: 12, fontWeight: 700, padding: "6px 14px", borderRadius: 6, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
                          {saving === person.id ? "Saving…" : "Save"}
                        </button>
                        <button onClick={cancelEdit} style={{ fontSize: 12, padding: "6px 12px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", color: "#555" }}>Cancel</button>
                        <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#555", marginLeft: 8, cursor: "pointer" }}>
                          <input type="checkbox" checked={draft.featured === "yes"} onChange={e => setField("featured", e.target.checked ? "yes" : "no")} style={{ accentColor: "#111" }} />
                          Featured
                        </label>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={person.id} data-testid={`person-row-${person.id}`}
                    style={{ borderBottom: i < visible.length - 1 ? "1px solid #f3f4f6" : "none" }}
                    onMouseOver={e => (e.currentTarget.style.background = "#f9fafb")}
                    onMouseOut={e => (e.currentTarget.style.background = "")}>
                    <td style={{ padding: "11px 12px" }}>{roleBadge(person.role)}</td>
                    <td style={{ padding: "11px 12px" }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: "#111", margin: 0 }}>{person.name}</p>
                      {person.featured === "yes" && <span style={{ fontSize: 10, color: "#f59e0b", fontWeight: 700 }}>★ Featured</span>}
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <span style={{ fontSize: 13, color: "#555" }}>{person.company || <span style={{ color: "#bbb" }}>—</span>}</span>
                    </td>
                    <td style={{ padding: "11px 12px", maxWidth: 180 }}>
                      <span style={{ fontSize: 12, color: "#777", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const, display: "block" }}>{person.specialism || <span style={{ color: "#bbb" }}>—</span>}</span>
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <span style={{ fontSize: 12, color: "#888" }}>{person.location || <span style={{ color: "#bbb" }}>—</span>}</span>
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        {person.linkedin && (
                          <a href={person.linkedin} target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 11, fontWeight: 600, color: "#0369a1", textDecoration: "none", background: "#e0f2fe", borderRadius: 6, padding: "2px 7px" }}>in</a>
                        )}
                        {person.twitter && (
                          <a href={`https://x.com/${person.twitter.replace("@","")}`} target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 11, fontWeight: 600, color: "#555", textDecoration: "none", background: "#f3f4f6", borderRadius: 6, padding: "2px 7px" }}>𝕏</a>
                        )}
                        {person.email && (
                          <a href={`mailto:${person.email}`}
                            style={{ fontSize: 11, fontWeight: 600, color: "#059669", textDecoration: "none", background: "#d1fae5", borderRadius: 6, padding: "2px 7px" }}>✉</a>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: "11px 12px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => startEdit(person)} data-testid={`button-edit-person-${person.id}`}
                          style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", color: "#555", fontWeight: 500 }}>Edit</button>
                        <button onClick={() => deletePerson(person.id, person.name)} disabled={deleting === person.id}
                          data-testid={`button-delete-person-${person.id}`}
                          style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", color: "#ef4444", fontWeight: 500 }}>
                          {deleting === person.id ? "…" : "Delete"}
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
