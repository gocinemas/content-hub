import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";

/* ── Types ── */
type Book = {
  id: number;
  title: string;
  author: string | null;
  fileName: string;
  fileType: string;
  fileSize: number | null;
  wordCount: number | null;
  uploadedAt: string;
};

type Msg = { id: number; role: "user" | "assistant"; content: string; createdAt: string };

/* ── Palette ── */
const BG = "#0f0d0a";
const CARD = "#1a1510";
const BORDER = "rgba(255,200,100,0.1)";
const ACCENT = "#e8a838";
const MUTED = "rgba(255,230,180,0.45)";
const TEXT = "#f5ead8";
const FAINT = "rgba(255,230,180,0.2)";

/* ── Helpers ── */
function fmt(n: number | null) {
  if (!n) return "";
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k words`;
  return `${n} words`;
}
function fmtSize(b: number | null) {
  if (!b) return "";
  if (b >= 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`;
  return `${(b / 1024).toFixed(0)} KB`;
}
function coverageLabel(words: number | null) {
  if (!words) return null;
  if (words <= 60000) return { label: "Full book", color: "#4ade80" };
  if (words <= 120000) return { label: "Most of book", color: "#facc15" };
  return { label: "Large book — key passages searched", color: "#fb923c" };
}

/* ── Upload Zone ── */
function UploadZone({ onUpload, uploading }: { onUpload: (f: File) => void; uploading: boolean }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDrag(false);
    const f = e.dataTransfer.files[0];
    if (f) onUpload(f);
  }

  return (
    <div
      onClick={() => !uploading && inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={handleDrop}
      data-testid="upload-zone"
      style={{
        border: `2px dashed ${drag ? ACCENT : BORDER}`,
        borderRadius: 16, padding: "40px 24px", textAlign: "center",
        cursor: uploading ? "default" : "pointer", background: drag ? "rgba(232,168,56,0.05)" : "transparent",
        transition: "all 0.2s",
      }}
    >
      <input ref={inputRef} type="file" accept=".pdf,.epub" style={{ display: "none" }}
        onChange={e => { const f = e.target.files?.[0]; if (f) onUpload(f); e.target.value = ""; }} />
      {uploading ? (
        <>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
          <p style={{ color: ACCENT, fontWeight: 600, margin: 0 }}>Reading your book…</p>
          <p style={{ color: MUTED, fontSize: 13, marginTop: 6 }}>Extracting text, this may take a moment</p>
        </>
      ) : (
        <>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📚</div>
          <p style={{ color: TEXT, fontWeight: 700, fontSize: 16, margin: "0 0 6px" }}>Drop a book here</p>
          <p style={{ color: MUTED, fontSize: 13, margin: "0 0 16px" }}>PDF or EPUB · Up to 50 MB · DRM-free only</p>
          <span style={{ padding: "8px 20px", borderRadius: 20, background: ACCENT, color: "#0f0d0a", fontWeight: 700, fontSize: 13 }}>
            Choose file
          </span>
        </>
      )}
    </div>
  );
}

/* ── Book Card ── */
function BookCard({ book, onOpen, onDelete }: { book: Book; onOpen: () => void; onDelete: () => void }) {
  const cov = coverageLabel(book.wordCount);
  const [confirming, setConfirming] = useState(false);

  return (
    <div data-testid={`card-book-${book.id}`}
      style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden", transition: "border-color 0.2s", position: "relative" }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(232,168,56,0.3)")}
      onMouseLeave={e => (e.currentTarget.style.borderColor = BORDER)}
    >
      {/* Cover placeholder */}
      <div onClick={onOpen} style={{ cursor: "pointer", background: `linear-gradient(135deg, #2a1f0e 0%, #1a1510 100%)`, padding: "28px 20px 20px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 120 }}>
        <div style={{ fontSize: 48, opacity: 0.7 }}>{book.fileType === "epub" ? "📖" : "📄"}</div>
      </div>

      <div style={{ padding: "14px 16px 16px" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 3, lineHeight: 1.3,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as any, overflow: "hidden" }}>
          {book.title}
        </div>
        {book.author && <div style={{ fontSize: 12, color: MUTED, marginBottom: 8 }}>{book.author}</div>}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase", color: ACCENT, background: "rgba(232,168,56,0.1)", padding: "2px 8px", borderRadius: 20 }}>
            {book.fileType.toUpperCase()}
          </span>
          {book.wordCount && <span style={{ fontSize: 10, color: MUTED }}>{fmt(book.wordCount)}</span>}
          {book.fileSize && <span style={{ fontSize: 10, color: FAINT }}>{fmtSize(book.fileSize)}</span>}
        </div>

        {cov && (
          <div style={{ fontSize: 10, color: cov.color, marginBottom: 12, display: "flex", alignItems: "center", gap: 4 }}>
            <span>●</span> {cov.label}
          </div>
        )}

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onOpen} data-testid={`button-open-book-${book.id}`}
            style={{ flex: 1, padding: "8px 0", borderRadius: 8, background: ACCENT, color: "#0f0d0a", border: "none", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
            Chat →
          </button>
          {confirming ? (
            <button onClick={() => { onDelete(); setConfirming(false); }}
              style={{ padding: "8px 12px", borderRadius: 8, background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              Confirm
            </button>
          ) : (
            <button onClick={() => setConfirming(true)} data-testid={`button-delete-book-${book.id}`}
              style={{ padding: "8px 12px", borderRadius: 8, background: "transparent", color: MUTED, border: `1px solid ${BORDER}`, fontSize: 12, cursor: "pointer" }}>
              🗑
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Chat Message ── */
function ChatBubble({ msg }: { msg: Msg | { role: "assistant"; content: string; streaming?: boolean } }) {
  const isUser = msg.role === "user";
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: 16 }}>
      {!isUser && (
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(232,168,56,0.15)", border: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, marginRight: 10, marginTop: 2 }}>
          📚
        </div>
      )}
      <div style={{
        maxWidth: "75%", padding: "12px 16px", borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        background: isUser ? ACCENT : CARD,
        color: isUser ? "#0f0d0a" : TEXT,
        border: isUser ? "none" : `1px solid ${BORDER}`,
        fontSize: 14, lineHeight: 1.65, whiteSpace: "pre-wrap",
      }}>
        {msg.content}
        {"streaming" in msg && msg.streaming && (
          <span style={{ display: "inline-block", width: 8, height: 14, background: ACCENT, borderRadius: 2, marginLeft: 3, animation: "blink 0.8s infinite" }} />
        )}
      </div>
    </div>
  );
}

/* ── Chat View ── */
function ChatView({ book, onBack }: { book: Book; onBack: () => void }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const cov = coverageLabel(book.wordCount);

  useEffect(() => {
    fetch(`/api/books/${book.id}/messages`)
      .then(r => r.json())
      .then(d => { setMessages(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [book.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamText]);

  async function send() {
    const q = input.trim();
    if (!q || streaming) return;
    setInput("");
    setStreaming(true);
    setStreamText("");

    const userMsg: Msg = { id: Date.now(), role: "user", content: q, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);

    try {
      const resp = await fetch(`/api/books/${book.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });

      if (!resp.ok) {
        const err = await resp.json();
        setMessages(prev => [...prev, { id: Date.now(), role: "assistant", content: `Error: ${err.error}`, createdAt: new Date().toISOString() }]);
        setStreaming(false);
        return;
      }

      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value).split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") break;
          try {
            const { text } = JSON.parse(data);
            full += text;
            setStreamText(full);
          } catch {}
        }
      }

      setMessages(prev => [...prev, { id: Date.now(), role: "assistant", content: full, createdAt: new Date().toISOString() }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { id: Date.now(), role: "assistant", content: "Something went wrong. Please try again.", createdAt: new Date().toISOString() }]);
    } finally {
      setStreaming(false);
      setStreamText("");
      inputRef.current?.focus();
    }
  }

  async function clearChat() {
    setClearing(true);
    await fetch(`/api/books/${book.id}/messages`, { method: "DELETE" });
    setMessages([]);
    setClearing(false);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  }

  const SUGGESTED = [
    "What is this book mainly about?",
    "Summarise the key ideas",
    "What are the most important lessons?",
    "Give me 5 memorable quotes",
    "What does the author say about success?",
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: BG }}>
      {/* Header */}
      <div style={{ borderBottom: `1px solid ${BORDER}`, padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, background: "#120f0c", flexShrink: 0 }}>
        <button onClick={onBack} data-testid="button-back-to-library"
          style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 20, padding: 4, lineHeight: 1 }}>
          ←
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {book.title}
          </div>
          {book.author && <div style={{ fontSize: 12, color: MUTED }}>{book.author}</div>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          {cov && (
            <span style={{ fontSize: 10, color: cov.color, background: `${cov.color}18`, padding: "3px 8px", borderRadius: 20, fontWeight: 600 }}>
              {cov.label}
            </span>
          )}
          {messages.length > 0 && (
            <button onClick={clearChat} disabled={clearing} data-testid="button-clear-chat"
              style={{ background: "none", border: `1px solid ${BORDER}`, borderRadius: 8, color: MUTED, cursor: "pointer", fontSize: 11, padding: "4px 10px" }}>
              {clearing ? "…" : "Clear"}
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 20px" }}>
        {loading ? (
          <div style={{ textAlign: "center", color: MUTED, paddingTop: 60 }}>Loading…</div>
        ) : messages.length === 0 && !streaming ? (
          <div style={{ maxWidth: 520, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
              <h2 style={{ color: TEXT, fontWeight: 700, fontSize: 18, margin: "0 0 8px" }}>Your book is ready</h2>
              <p style={{ color: MUTED, fontSize: 14, margin: 0 }}>
                {fmt(book.wordCount) ? `${fmt(book.wordCount)} loaded. ` : ""}Ask anything about <em style={{ color: TEXT }}>{book.title}</em>.
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {SUGGESTED.map(q => (
                <button key={q} onClick={() => { setInput(q); inputRef.current?.focus(); }}
                  data-testid={`button-suggest-${q.slice(0, 20)}`}
                  style={{ padding: "10px 16px", borderRadius: 10, background: CARD, border: `1px solid ${BORDER}`, color: TEXT, fontSize: 13, textAlign: "left", cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(232,168,56,0.3)"; e.currentTarget.style.background = "#241c11"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.background = CARD; }}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map(m => <ChatBubble key={m.id} msg={m} />)}
            {streaming && streamText && <ChatBubble msg={{ role: "assistant", content: streamText, streaming: true }} />}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ borderTop: `1px solid ${BORDER}`, padding: "12px 16px", background: "#120f0c", flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", maxWidth: 800, margin: "0 auto" }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask anything about this book…"
            disabled={streaming}
            data-testid="input-chat-message"
            rows={1}
            style={{
              flex: 1, padding: "11px 14px", borderRadius: 12, background: CARD,
              border: `1px solid ${BORDER}`, color: TEXT, fontSize: 14, resize: "none",
              outline: "none", fontFamily: "inherit", lineHeight: 1.5,
              maxHeight: 120, overflowY: "auto",
            }}
          />
          <button onClick={send} disabled={!input.trim() || streaming} data-testid="button-send-message"
            style={{
              padding: "11px 18px", borderRadius: 12, background: input.trim() && !streaming ? ACCENT : "rgba(232,168,56,0.2)",
              border: "none", color: input.trim() && !streaming ? "#0f0d0a" : "rgba(232,168,56,0.4)",
              fontWeight: 700, fontSize: 14, cursor: input.trim() && !streaming ? "pointer" : "default", transition: "all 0.15s",
              flexShrink: 0,
            }}>
            {streaming ? "…" : "Send"}
          </button>
        </div>
        <p style={{ fontSize: 11, color: FAINT, textAlign: "center", margin: "8px 0 0" }}>
          Enter to send · Shift+Enter for new line
        </p>
      </div>

      <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
    </div>
  );
}

/* ── Main Page ── */
export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAuthor, setEditAuthor] = useState("");

  const load = useCallback(() => {
    fetch("/api/books").then(r => r.json()).then(d => { setBooks(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleUpload(file: File) {
    setError("");
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const r = await fetch("/api/books/upload", { method: "POST", body: fd });
      const data = await r.json();
      if (!r.ok) { setError(data.error || "Upload failed"); }
      else { setBooks(prev => [data, ...prev]); }
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function deleteBook(id: number) {
    await fetch(`/api/books/${id}`, { method: "DELETE" });
    setBooks(prev => prev.filter(b => b.id !== id));
  }

  if (activeBook) return <ChatView book={activeBook} onBack={() => setActiveBook(null)} />;

  return (
    <div style={{ minHeight: "100vh", background: BG, color: TEXT, fontFamily: "inherit" }}>
      {/* Nav */}
      <div style={{ borderBottom: `1px solid ${BORDER}`, padding: "12px 20px", display: "flex", alignItems: "center", gap: 16, background: "#120f0c", position: "sticky", top: 0, zIndex: 50 }}>
        <Link href="/" style={{ color: MUTED, textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
          ← Human Agency
        </Link>
        <div style={{ width: 1, height: 16, background: BORDER }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>📚</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: TEXT }}>Talk to your books</span>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 20px" }}>
        {/* Hero */}
        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: ACCENT, marginBottom: 10, opacity: 0.8 }}>
            Reading / AI
          </p>
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(28px, 5vw, 44px)", fontWeight: 800, color: TEXT, margin: "0 0 12px", lineHeight: 1.15 }}>
            Your library,<br />as a conversation.
          </h1>
          <p style={{ color: MUTED, fontSize: 16, maxWidth: 480, lineHeight: 1.6, margin: 0 }}>
            Upload a PDF or EPUB, then ask questions, get summaries, find passages — no more hunting through chapters.
          </p>
        </div>

        {/* Upload */}
        <div style={{ marginBottom: 40 }}>
          <UploadZone onUpload={handleUpload} uploading={uploading} />
          {error && (
            <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: 13 }}>
              {error}
            </div>
          )}
        </div>

        {/* Library */}
        {loading ? (
          <div style={{ textAlign: "center", color: MUTED, padding: "40px 0" }}>Loading library…</div>
        ) : books.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: MUTED }}>
            <p style={{ fontSize: 15 }}>No books yet. Upload your first one above.</p>
            <p style={{ fontSize: 13, marginTop: 8, color: FAINT }}>
              Works with DRM-free PDFs and EPUBs. Kindle highlights? Export as PDF first.
            </p>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: TEXT, margin: 0 }}>Your library ({books.length})</h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
              {books.map(b => (
                <BookCard key={b.id} book={b} onOpen={() => setActiveBook(b)} onDelete={() => deleteBook(b.id)} />
              ))}
            </div>
          </>
        )}

        {/* Info */}
        <div style={{ marginTop: 60, padding: "24px", borderRadius: 14, background: CARD, border: `1px solid ${BORDER}` }}>
          <h3 style={{ color: TEXT, fontSize: 14, fontWeight: 700, margin: "0 0 12px" }}>How it works</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 20 }}>
            {[
              ["📤", "Upload", "Drop any DRM-free PDF or EPUB — up to 50 MB"],
              ["🔍", "Smart search", "Relevant passages from your book are found for each question"],
              ["💬", "Conversation", "Ask questions, get summaries, explore ideas — like talking to the author"],
            ].map(([icon, title, desc]) => (
              <div key={title as string}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>{title}</div>
                <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.5 }}>{desc}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, padding: "10px 14px", borderRadius: 10, background: "rgba(232,168,56,0.06)", border: `1px solid ${BORDER}` }}>
            <p style={{ margin: 0, fontSize: 12, color: MUTED }}>
              <strong style={{ color: ACCENT }}>Kindle books:</strong> Most Kindle books are DRM-protected. To use them here, remove DRM first (legal in the UK for personal use) or export your Kindle highlights/notes as a PDF from your account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
