import React, { useState, useEffect } from "react";

type WatchItem = {
  id: number;
  title: string;
  author: string | null;
  desc: string | null;
  url: string;
  videoId: string | null;
  tag: string | null;
  note: string | null;
  sortOrder: number | null;
  createdAt: string;
};

const TAG_OPTIONS = ["YouTube", "Talk", "Podcast", "Article", "Blog", "Tool"];
const isYouTube = (tag: string) => tag === "YouTube" || tag === "Talk";
function itemLabel(tag: string) {
  if (tag === "Podcast") return "episode";
  if (tag === "Article" || tag === "Blog") return "article";
  if (tag === "Tool") return "tool";
  return "video";
}
function actionLabel(tag: string) {
  if (tag === "Podcast") return "Listen";
  if (tag === "Article" || tag === "Blog") return "Read";
  return "Watch";
}

function extractVideoId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) return u.searchParams.get("v");
    if (u.hostname === "youtu.be") return u.pathname.slice(1).split("?")[0];
  } catch {}
  return null;
}

const BLANK = {
  title: "",
  author: "",
  desc: "",
  url: "",
  videoId: "",
  tag: "YouTube",
  note: "",
  sortOrder: 0,
};

export default function AdminWatchPage() {
  const [items, setItems] = useState<WatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<number | "new" | null>(null);
  const [draft, setDraft] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [reordering, setReordering] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [backfilling, setBackfilling] = useState(false);

  function flash(text: string, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3200);
  }

  async function fetchOembed(videoId: string): Promise<{ title: string; author: string; desc: string } | null> {
    try {
      const r = await fetch(`/api/watch-items/oembed?videoId=${encodeURIComponent(videoId)}`);
      if (!r.ok) return null;
      return await r.json();
    } catch { return null; }
  }

  async function backfillAuthors() {
    const missing = items.filter(i => i.videoId && !i.author);
    if (!missing.length) { flash("All videos already have an author"); return; }
    setBackfilling(true);
    let updated = 0;
    for (const item of missing) {
      const meta = await fetchOembed(item.videoId!);
      if (meta?.author) {
        await fetch(`/api/watch-items/${item.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ author: meta.author }),
        });
        updated++;
      }
    }
    setBackfilling(false);
    flash(`Updated ${updated} of ${missing.length} video${missing.length > 1 ? "s" : ""}`);
    load();
  }

  async function load() {
    setLoading(true);
    const r = await fetch(`/api/watch-items?t=${Date.now()}`, { cache: "no-store" });
    const data = await r.json();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function startNew() {
    setEditId("new");
    setDraft({ ...BLANK });
  }

  function startEdit(item: WatchItem) {
    setEditId(item.id);
    setDraft({
      title: item.title,
      author: item.author || "",
      desc: item.desc || "",
      url: item.url,
      videoId: item.videoId || "",
      tag: item.tag || "YouTube",
      note: item.note || "",
      sortOrder: item.sortOrder ?? 0,
    });
  }

  async function handleUrlChange(url: string) {
    const vid = extractVideoId(url);
    setDraft(d => ({
      ...d,
      url,
      videoId: vid || d.videoId,
      tag: vid ? "YouTube" : d.tag,
    }));
    if (vid) {
      setFetchingMeta(true);
      const meta = await fetchOembed(vid);
      if (meta) {
        setDraft(d => ({
          ...d,
          title: d.title || meta.title,
          author: d.author || meta.author,
          desc: d.desc || meta.desc || "",
        }));
      }
      setFetchingMeta(false);
    }
  }

  async function save() {
    if (!draft.title.trim()) { flash("Title is required", false); return; }
    if (!draft.url.trim()) { flash("URL is required", false); return; }
    setSaving(true);
    try {
      const body = {
        ...draft,
        title: draft.title.trim(),
        author: draft.author?.trim() || null,
        desc: draft.desc?.trim() || null,
        videoId: draft.videoId || null,
        note: draft.note?.trim() || null,
        sortOrder: Number(draft.sortOrder) || 0,
      };
      const url = editId === "new" ? "/api/watch-items" : `/api/watch-items/${editId}`;
      const method = editId === "new" ? "POST" : "PUT";
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error((await r.json()).message || "Failed");
      flash(editId === "new" ? "Video added!" : "Saved");
      setEditId(null);
      load();
    } catch (e: any) {
      flash(e.message, false);
    } finally {
      setSaving(false);
    }
  }

  async function del(id: number) {
    if (!confirm("Delete this item?")) return;
    setDeleting(id);
    await fetch(`/api/watch-items/${id}`, { method: "DELETE" });
    flash("Deleted");
    setDeleting(null);
    load();
  }

  async function dropReorder(fromIdx: number, toIdx: number) {
    if (fromIdx === toIdx) return;
    setReordering(true);
    const newItems = [...items];
    const [moved] = newItems.splice(fromIdx, 1);
    newItems.splice(toIdx, 0, moved);
    // Reassign sortOrders 1..n based on new positions
    const withOrder = newItems.map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    setItems(withOrder);
    try {
      await Promise.all(
        withOrder.map(item =>
          fetch(`/api/watch-items/${item.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sortOrder: item.sortOrder }),
          })
        )
      );
      await load();
    } catch {
      flash("Failed to reorder", false);
      await load();
    } finally {
      setReordering(false);
    }
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    setReordering(true);
    const a = items[i];
    const b = items[j];
    const sortA = a.sortOrder ?? i;
    const sortB = b.sortOrder ?? j;
    // Optimistic update
    setItems(prev => prev.map((item, idx) => {
      if (idx === i) return { ...item, sortOrder: sortB };
      if (idx === j) return { ...item, sortOrder: sortA };
      return item;
    }));
    try {
      const [r1, r2] = await Promise.all([
        fetch(`/api/watch-items/${a.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sortOrder: sortB }) }),
        fetch(`/api/watch-items/${b.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sortOrder: sortA }) }),
      ]);
      if (!r1.ok || !r2.ok) throw new Error("Save failed");
      await load();
    } catch {
      flash("Failed to reorder", false);
      await load();
    } finally {
      setReordering(false);
    }
  }

  const inp: React.CSSProperties = {
    width: "100%", fontFamily: "Inter,sans-serif", fontSize: 13,
    padding: "8px 11px", borderRadius: 8, border: "1px solid #d1d5db",
    outline: "none", color: "#111", background: "#fff", boxSizing: "border-box",
  };

  const label: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 4 };

  return (
    <div style={{ fontFamily: "Inter,sans-serif", minHeight: "100vh", background: "#f9f9f9", color: "#111" }}>
      <header style={{ background: "#fff", borderBottom: "1px solid #ebebeb", padding: "0 32px", height: 54, display: "flex", alignItems: "center", gap: 16 }}>
        <a href="/" style={{ fontSize: 14, fontWeight: 900, letterSpacing: "-0.5px", color: "#111", textDecoration: "none" }}>
          Human<span style={{ color: "#dc2626" }}>Agency</span>
        </a>
        <span style={{ color: "#ddd" }}>›</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#444" }}>Watch Admin</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
          <a href="/#watch" style={{ fontSize: 12, color: "#666", textDecoration: "none" }}>← View on site</a>
          <button onClick={startNew} data-testid="button-add-video"
            style={{ fontSize: 13, fontWeight: 700, padding: "7px 16px", borderRadius: 8, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
            + Add Item
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "32px 24px" }}>
        {msg && (
          <div style={{ marginBottom: 20, padding: "10px 16px", borderRadius: 10, background: msg.ok ? "#d1fae5" : "#fee2e2", color: msg.ok ? "#065f46" : "#991b1b", fontSize: 13, fontWeight: 600 }}>
            {msg.text}
          </div>
        )}

        {/* ── Form ── */}
        {editId !== null && (
          <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", padding: 24, marginBottom: 28 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 20px" }}>
              {editId === "new" ? `Add New ${draft.tag || "Item"}` : `Edit ${draft.tag || "Item"}`}
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={label}>URL *</label>
                <input style={inp}
                  placeholder={isYouTube(draft.tag) ? "https://www.youtube.com/watch?v=..." : "https://…"}
                  value={draft.url} onChange={e => handleUrlChange(e.target.value)} data-testid="input-url" />
                <p style={{ fontSize: 11, color: fetchingMeta ? "#6366f1" : "#888", marginTop: 4 }}>
                  {fetchingMeta ? "⏳ Fetching title, channel and description…" : isYouTube(draft.tag) ? "Paste a YouTube URL — title, channel and description are auto-filled." : "Paste the link to the article, episode, or post."}
                </p>
              </div>

              <div>
                <label style={label}>Type</label>
                <select style={inp} value={draft.tag} onChange={e => setDraft(d => ({ ...d, tag: e.target.value, videoId: isYouTube(e.target.value) ? d.videoId : "" }))} data-testid="select-tag">
                  {TAG_OPTIONS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label style={label}>Title *</label>
                <input style={{ ...inp, background: fetchingMeta ? "#f5f5ff" : undefined }}
                  placeholder={isYouTube(draft.tag) ? "Auto-filled from YouTube" : "Title of the article / episode"}
                  value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} data-testid="input-title" />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label style={label}>Author / Publisher</label>
                <input style={{ ...inp, background: fetchingMeta ? "#f5f5ff" : undefined }}
                  placeholder={isYouTube(draft.tag) ? "Auto-filled from YouTube" : "e.g. The Economist, Lenny's Podcast"}
                  value={draft.author} onChange={e => setDraft(d => ({ ...d, author: e.target.value }))} data-testid="input-author" />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label style={label}>Short description</label>
                <input style={{ ...inp, background: fetchingMeta ? "#f5f5ff" : undefined }}
                  placeholder={isYouTube(draft.tag) ? "Auto-filled from YouTube" : "One-line description…"}
                  value={draft.desc}
                  onChange={e => setDraft(d => ({ ...d, desc: e.target.value }))} data-testid="input-desc" />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label style={label}>Your commentary (shown to visitors)</label>
                <textarea style={{ ...inp, minHeight: 80, resize: "vertical" }}
                  placeholder={`Write something about this ${itemLabel(draft.tag)} — why it's worth your time, what you took from it…`}
                  value={draft.note} onChange={e => setDraft(d => ({ ...d, note: e.target.value }))} data-testid="input-note" />
              </div>

              {isYouTube(draft.tag) && (
                <div>
                  <label style={label}>Video ID (auto-filled from URL)</label>
                  <input style={{ ...inp, background: "#f9f9f9", color: "#888" }} placeholder="e.g. dQw4w9WgXcQ"
                    value={draft.videoId} onChange={e => setDraft(d => ({ ...d, videoId: e.target.value }))} data-testid="input-video-id" />
                </div>
              )}

              <div>
                <label style={label}>Sort order (lower = first)</label>
                <input type="number" style={inp} value={draft.sortOrder}
                  onChange={e => setDraft(d => ({ ...d, sortOrder: parseInt(e.target.value) || 0 }))} data-testid="input-sort" />
              </div>
            </div>

            {/* Preview thumbnail */}
            {draft.videoId && isYouTube(draft.tag) && (
              <div style={{ marginBottom: 16 }}>
                <label style={label}>Preview</label>
                <img src={`https://img.youtube.com/vi/${draft.videoId}/hqdefault.jpg`} alt="thumb"
                  style={{ width: 200, borderRadius: 8, display: "block", border: "1px solid #e5e7eb" }} />
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={save} disabled={saving} data-testid="button-save"
                style={{ fontSize: 13, fontWeight: 700, padding: "9px 20px", borderRadius: 9, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}>
                {saving ? "Saving…" : editId === "new" ? `Add ${draft.tag || "Item"}` : "Save Changes"}
              </button>
              <button onClick={() => setEditId(null)} data-testid="button-cancel"
                style={{ fontSize: 13, fontWeight: 600, padding: "9px 16px", borderRadius: 9, border: "1px solid #d1d5db", background: "#fff", color: "#555", cursor: "pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* ── List ── */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h2 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>Watch List ({items.length})</h2>
            {items.some(i => i.videoId && !i.author) && (
              <button onClick={backfillAuthors} disabled={backfilling} data-testid="button-fetch-authors"
                style={{ fontSize: 12, fontWeight: 600, padding: "6px 14px", borderRadius: 7, border: "1px solid #d1d5db", background: backfilling ? "#f3f4f6" : "#fff", color: "#555", cursor: backfilling ? "default" : "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                {backfilling ? "Fetching…" : `✨ Fetch missing authors (${items.filter(i => i.videoId && !i.author).length})`}
              </button>
            )}
          </div>

          {loading ? (
            <p style={{ padding: 24, fontSize: 13, color: "#888" }}>Loading…</p>
          ) : items.length === 0 ? (
            <div style={{ padding: "40px 24px", textAlign: "center" }}>
              <p style={{ fontSize: 32, margin: "0 0 8px" }}>▶️</p>
              <p style={{ fontSize: 15, fontWeight: 700, margin: "0 0 6px" }}>No videos yet</p>
              <p style={{ fontSize: 13, color: "#888", margin: "0 0 16px" }}>Add your first video using the button above.</p>
            </div>
          ) : (
            <div>
              {items.map((item, i) => {
                const thumb = item.videoId ? `https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg` : null;
                return (
                  <div key={item.id} data-testid={`watch-item-${item.id}`}
                    draggable
                    onDragStart={() => setDragIdx(i)}
                    onDragOver={e => { e.preventDefault(); setDragOverIdx(i); }}
                    onDragLeave={() => setDragOverIdx(null)}
                    onDrop={e => { e.preventDefault(); if (dragIdx !== null) dropReorder(dragIdx, i); setDragIdx(null); setDragOverIdx(null); }}
                    onDragEnd={() => { setDragIdx(null); setDragOverIdx(null); }}
                    style={{ display: "flex", gap: 16, padding: "16px 20px", borderBottom: i < items.length - 1 ? "1px solid #f3f4f6" : "none", alignItems: "flex-start", cursor: "grab", background: dragOverIdx === i ? "#f0f9ff" : dragIdx === i ? "#f9fafb" : "#fff", borderLeft: dragOverIdx === i ? "3px solid #3b82f6" : "3px solid transparent", transition: "background .1s, border-color .1s" }}>
                    {thumb && (
                      <img src={thumb} alt={item.title}
                        style={{ width: 120, flexShrink: 0, borderRadius: 8, objectFit: "cover", aspectRatio: "16/9", border: "1px solid #e5e7eb" }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".5px", textTransform: "uppercase", padding: "2px 7px", borderRadius: 10, background: "#fee2e2", color: "#dc2626" }}>{item.tag}</span>
                        <span style={{ fontSize: 11, color: "#aaa" }}>Order: {item.sortOrder ?? 0}</span>
                      </div>
                      <p style={{ fontSize: 14, fontWeight: 700, margin: "0 0 3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</p>
                      {item.author && <p style={{ fontSize: 11, fontWeight: 600, color: "#4b5563", margin: "0 0 3px" }}>by {item.author}</p>}
                      {item.desc && <p style={{ fontSize: 12, color: "#777", margin: "0 0 4px" }}>{item.desc}</p>}
                      {item.note && (
                        <p style={{ fontSize: 12, color: "#555", fontStyle: "italic", margin: "0 0 4px", background: "#f9f9f9", padding: "6px 10px", borderRadius: 7, borderLeft: "3px solid #d1d5db", whiteSpace: "pre-wrap" }}>
                          {item.note}
                        </p>
                      )}
                      <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: "#888", textDecoration: "none" }}>{item.url.slice(0, 60)}{item.url.length > 60 ? "…" : ""}</a>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
                      {/* Reorder arrows */}
                      <div style={{ display: "flex", gap: 4 }}>
                        <button onClick={() => move(i, -1)} disabled={i === 0 || reordering} data-testid={`button-up-${item.id}`}
                          title="Move up"
                          style={{ fontSize: 14, padding: "4px 9px", borderRadius: 7, border: "1px solid #d1d5db", background: i === 0 ? "#f9f9f9" : "#fff", color: i === 0 ? "#ccc" : "#555", cursor: i === 0 ? "default" : "pointer", lineHeight: 1 }}>↑</button>
                        <button onClick={() => move(i, 1)} disabled={i === items.length - 1 || reordering} data-testid={`button-down-${item.id}`}
                          title="Move down"
                          style={{ fontSize: 14, padding: "4px 9px", borderRadius: 7, border: "1px solid #d1d5db", background: i === items.length - 1 ? "#f9f9f9" : "#fff", color: i === items.length - 1 ? "#ccc" : "#555", cursor: i === items.length - 1 ? "default" : "pointer", lineHeight: 1 }}>↓</button>
                      </div>
                      <button onClick={() => startEdit(item)} data-testid={`button-edit-${item.id}`}
                        style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer" }}>Edit</button>
                      <button onClick={() => del(item.id)} disabled={deleting === item.id} data-testid={`button-delete-${item.id}`}
                        style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 7, border: "1px solid #fca5a5", background: "#fff", color: "#dc2626", cursor: "pointer" }}>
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
