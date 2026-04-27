import React, { useState, useEffect, useRef } from "react";
import RichTextEditor from "../components/RichTextEditor";

type Newsletter = {
  id: number;
  title: string;
  slug: string;
  subject: string;
  previewText: string | null;
  content: string;
  status: string | null;
  issueNumber: number | null;
  publishedAt: string | null;
  createdAt: string;
};

type Subscriber = {
  id: number;
  email: string;
  name: string | null;
  createdAt: string;
};

const inp: React.CSSProperties = {
  width: "100%", fontFamily: "Inter,sans-serif", fontSize: 13,
  padding: "8px 11px", borderRadius: 8, border: "1px solid #d1d5db",
  outline: "none", color: "#111", background: "#fff", boxSizing: "border-box",
};
const label: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 };
const btn = (primary = false): React.CSSProperties => ({
  padding: primary ? "9px 20px" : "7px 14px",
  borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer",
  border: primary ? "none" : "1px solid #d1d5db",
  background: primary ? "#111" : "#fff", color: primary ? "#fff" : "#555",
});

const BLANK: Omit<Newsletter, "id" | "createdAt" | "publishedAt"> = {
  title: "", slug: "", subject: "", previewText: "", content: "", status: "draft", issueNumber: null,
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function fmt(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminNewsletterPage() {
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"issues" | "subscribers">("issues");
  const [editId, setEditId] = useState<number | "new" | null>(null);
  const [draft, setDraft] = useState<any>({ ...BLANK });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  function flash(text: string, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3000);
  }

  async function load() {
    setLoading(true);
    const [nl, sub] = await Promise.all([
      fetch("/api/newsletters").then(r => r.json()),
      fetch("/api/subscribers").then(r => r.json()),
    ]);
    setNewsletters(Array.isArray(nl) ? nl : []);
    setSubscribers(Array.isArray(sub) ? sub : []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function scrollToForm() {
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function startNew() {
    setDraft({ ...BLANK });
    setEditId("new");
    scrollToForm();
  }

  function startEdit(nl: Newsletter) {
    setDraft({
      title: nl.title, slug: nl.slug, subject: nl.subject,
      previewText: nl.previewText || "", content: nl.content,
      status: nl.status || "draft", issueNumber: nl.issueNumber,
    });
    setEditId(nl.id);
    scrollToForm();
  }

  async function save(publish = false) {
    setSaving(true);
    try {
      const body = { ...draft };
      if (publish) body.status = "published";
      if (!body.slug && body.title) body.slug = slugify(body.title);
      const url = editId === "new" ? "/api/newsletters" : `/api/newsletters/${editId}`;
      const method = editId === "new" ? "POST" : "PUT";
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error((await r.json()).message || "Failed");
      flash(publish ? "Published!" : editId === "new" ? "Draft saved!" : "Saved");
      setEditId(null);
      load();
    } catch (e: any) {
      flash(e.message, false);
    } finally {
      setSaving(false);
    }
  }

  async function unpublish(id: number) {
    await fetch(`/api/newsletters/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "draft" }) });
    load();
  }

  async function del(id: number) {
    if (!confirm("Delete this issue?")) return;
    setDeleting(id);
    await fetch(`/api/newsletters/${id}`, { method: "DELETE" });
    setDeleting(null);
    load();
  }

  async function removeSub(id: number) {
    if (!confirm("Remove this subscriber?")) return;
    await fetch(`/api/subscribers/${id}`, { method: "DELETE" });
    load();
  }

  const published = newsletters.filter(n => n.status === "published");
  const drafts = newsletters.filter(n => n.status !== "published");

  return (
    <div style={{ fontFamily: "Inter,sans-serif", minHeight: "100vh", background: "#f9f9f9", color: "#111" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid #ebebeb", padding: "0 32px", height: 54, display: "flex", alignItems: "center", gap: 16 }}>
        <a href="/" style={{ fontSize: 14, fontWeight: 900, letterSpacing: "-0.5px", color: "#111", textDecoration: "none" }}>
          Human<span style={{ color: "#dc2626" }}>Agency</span>
        </a>
        <span style={{ color: "#ddd" }}>›</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#444" }}>Newsletter Admin</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
          <a href="/newsletter" style={{ fontSize: 12, color: "#666", textDecoration: "none" }}>← View archive</a>
          <button onClick={startNew} style={btn(true)} data-testid="button-new-issue">+ New Issue</button>
        </div>
      </header>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
        {msg && (
          <div style={{ marginBottom: 20, padding: "10px 16px", borderRadius: 10, background: msg.ok ? "#d1fae5" : "#fee2e2", color: msg.ok ? "#065f46" : "#991b1b", fontSize: 13, fontWeight: 600 }}>
            {msg.text}
          </div>
        )}

        {/* ── Editor Form ── */}
        {editId !== null && (
          <div ref={formRef} style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", padding: 28, marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>{editId === "new" ? "New Issue" : "Edit Issue"}</h2>
              <div style={{ display: "flex", gap: 8 }}>
                {draft.status === "published" && editId !== "new" && (
                  <span style={{ fontSize: 11, fontWeight: 700, background: "#d1fae5", color: "#065f46", padding: "3px 10px", borderRadius: 20 }}>PUBLISHED</span>
                )}
                {draft.status !== "published" && (
                  <span style={{ fontSize: 11, fontWeight: 700, background: "#f3f4f6", color: "#555", padding: "3px 10px", borderRadius: 20 }}>DRAFT</span>
                )}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {/* Issue number */}
              <div>
                <label style={label}>Issue #</label>
                <input style={inp} type="number" placeholder="e.g. 1" value={draft.issueNumber ?? ""} onChange={e => setDraft((d: any) => ({ ...d, issueNumber: e.target.value ? parseInt(e.target.value) : null }))} data-testid="input-issue-number" />
              </div>

              {/* Title */}
              <div>
                <label style={label}>Issue Title *</label>
                <input style={inp} placeholder="e.g. The AI shift nobody's talking about" value={draft.title}
                  onChange={e => {
                    const title = e.target.value;
                    setDraft((d: any) => ({ ...d, title, slug: d.slug || slugify(title) }));
                  }} data-testid="input-title" />
              </div>

              {/* Subject line */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={label}>Email Subject Line *</label>
                <input style={inp} placeholder="e.g. Issue #1 · The AI shift nobody's talking about" value={draft.subject}
                  onChange={e => setDraft((d: any) => ({ ...d, subject: e.target.value }))} data-testid="input-subject" />
              </div>

              {/* Preview text */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={label}>Preview / Intro text</label>
                <input style={inp} placeholder="One line that appears below the subject in inboxes" value={draft.previewText ?? ""}
                  onChange={e => setDraft((d: any) => ({ ...d, previewText: e.target.value }))} data-testid="input-preview" />
              </div>

              {/* Slug */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={label}>URL slug (auto-generated)</label>
                <input style={{ ...inp, background: "#fafafa", color: "#888" }} value={draft.slug}
                  onChange={e => setDraft((d: any) => ({ ...d, slug: slugify(e.target.value) }))} data-testid="input-slug" />
              </div>

              {/* Content */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={label}>Content *</label>
                <RichTextEditor
                  key={String(editId)}
                  value={draft.content}
                  onChange={html => setDraft((d: any) => ({ ...d, content: html }))}
                  placeholder="Write your newsletter content here…"
                  minHeight={320}
                />
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 20, paddingTop: 20, borderTop: "1px solid #f3f4f6" }}>
              <button onClick={() => save(false)} disabled={saving} style={btn(false)} data-testid="button-save-draft">
                {saving ? "Saving…" : "Save Draft"}
              </button>
              {draft.status !== "published" && (
                <button onClick={() => save(true)} disabled={saving} data-testid="button-publish"
                  style={{ ...btn(true), background: "#059669" }}>
                  {saving ? "Publishing…" : "Publish Issue"}
                </button>
              )}
              <button onClick={() => setEditId(null)} style={{ ...btn(), marginLeft: "auto" }} data-testid="button-cancel">Cancel</button>
            </div>
          </div>
        )}

        {/* ── Tabs ── */}
        <div style={{ display: "flex", gap: 0, marginBottom: 20, background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", overflow: "hidden", width: "fit-content" }}>
          {(["issues", "subscribers"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer", border: "none", background: tab === t ? "#111" : "transparent", color: tab === t ? "#fff" : "#555", transition: "all .15s" }}>
              {t === "issues" ? `Issues (${newsletters.length})` : `Subscribers (${subscribers.length})`}
            </button>
          ))}
        </div>

        {/* ── Issues tab ── */}
        {tab === "issues" && (
          <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", overflow: "hidden" }}>
            {loading ? (
              <p style={{ padding: 24, color: "#888", fontSize: 13 }}>Loading…</p>
            ) : newsletters.length === 0 ? (
              <div style={{ padding: 48, textAlign: "center" }}>
                <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>No issues yet</p>
                <p style={{ fontSize: 13, color: "#888", marginBottom: 20 }}>Click "+ New Issue" to write your first newsletter.</p>
                <button onClick={startNew} style={btn(true)}>+ New Issue</button>
              </div>
            ) : (
              <>
                {published.length > 0 && (
                  <div>
                    <div style={{ padding: "12px 20px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>
                      <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".8px", textTransform: "uppercase", color: "#059669" }}>Published ({published.length})</span>
                    </div>
                    {published.map(nl => <IssueRow key={nl.id} nl={nl} onEdit={startEdit} onDelete={del} onUnpublish={unpublish} deleting={deleting} />)}
                  </div>
                )}
                {drafts.length > 0 && (
                  <div>
                    <div style={{ padding: "12px 20px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6", borderTop: published.length > 0 ? "1px solid #e5e7eb" : "none" }}>
                      <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".8px", textTransform: "uppercase", color: "#888" }}>Drafts ({drafts.length})</span>
                    </div>
                    {drafts.map(nl => <IssueRow key={nl.id} nl={nl} onEdit={startEdit} onDelete={del} onUnpublish={unpublish} deleting={deleting} />)}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Subscribers tab ── */}
        {tab === "subscribers" && (
          <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", overflow: "hidden" }}>
            {loading ? (
              <p style={{ padding: 24, color: "#888", fontSize: 13 }}>Loading…</p>
            ) : subscribers.length === 0 ? (
              <p style={{ padding: 48, textAlign: "center", color: "#888", fontSize: 13 }}>No subscribers yet. Share the archive page to grow your list.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>
                    {["Email", "Subscribed", ""].map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 11, fontWeight: 700, letterSpacing: ".6px", textTransform: "uppercase", color: "#888" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map(s => (
                    <tr key={s.id} style={{ borderBottom: "1px solid #f9f9f9" }}>
                      <td style={{ padding: "12px 16px", fontSize: 13 }}>{s.email}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: "#888" }}>{fmt(s.createdAt)}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <button onClick={() => removeSub(s.id)} data-testid={`button-remove-sub-${s.id}`}
                          style={{ fontSize: 11, color: "#dc2626", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function IssueRow({ nl, onEdit, onDelete, onUnpublish, deleting }: {
  nl: Newsletter;
  onEdit: (nl: Newsletter) => void;
  onDelete: (id: number) => void;
  onUnpublish: (id: number) => void;
  deleting: number | null;
}) {
  const isPublished = nl.status === "published";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", borderBottom: "1px solid #f9f9f9" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
          {nl.issueNumber && <span style={{ fontSize: 11, fontWeight: 700, color: "#888" }}>#{nl.issueNumber}</span>}
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".6px", textTransform: "uppercase" as const, padding: "2px 8px", borderRadius: 10,
            background: isPublished ? "#d1fae5" : "#f3f4f6", color: isPublished ? "#065f46" : "#888" }}>
            {isPublished ? "Published" : "Draft"}
          </span>
          {nl.publishedAt && <span style={{ fontSize: 11, color: "#aaa" }}>{new Date(nl.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>}
        </div>
        <p style={{ fontSize: 14, fontWeight: 700, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nl.title}</p>
        <p style={{ fontSize: 12, color: "#888", margin: "2px 0 0" }}>{nl.subject}</p>
      </div>
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
        {isPublished && (
          <a href={`/newsletter/${nl.slug}`} target="_blank" rel="noopener noreferrer"
            style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: "1px solid #d1d5db", background: "#fff", color: "#555", textDecoration: "none" }}>
            View ↗
          </a>
        )}
        <button onClick={() => onEdit(nl)} data-testid={`button-edit-${nl.id}`}
          style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer" }}>Edit</button>
        {isPublished && (
          <button onClick={() => onUnpublish(nl.id)} data-testid={`button-unpublish-${nl.id}`}
            style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fff", color: "#dc2626", cursor: "pointer" }}>Unpublish</button>
        )}
        <button onClick={() => onDelete(nl.id)} disabled={deleting === nl.id} data-testid={`button-delete-${nl.id}`}
          style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fff", color: "#dc2626", cursor: "pointer" }}>
          {deleting === nl.id ? "…" : "Delete"}
        </button>
      </div>
    </div>
  );
}
