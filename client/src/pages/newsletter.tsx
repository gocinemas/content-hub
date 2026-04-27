import React, { useState, useEffect } from "react";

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

function fmt(d: string | null) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function SubscribeForm({ accentColor = "#111" }: { accentColor?: string }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setState("loading");
    try {
      const r = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: name || undefined }),
      });
      if (r.status === 409) { setErrMsg("You're already subscribed!"); setState("error"); return; }
      if (!r.ok) throw new Error("Failed");
      setState("done");
    } catch {
      setErrMsg("Something went wrong — try again.");
      setState("error");
    }
  }

  if (state === "done") return (
    <p style={{ fontSize: 15, fontWeight: 700, color: "#059669" }} data-testid="text-subscribed">
      You're in. Welcome to the list.
    </p>
  );

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 400 }}>
      <input type="text" placeholder="Your name (optional)" value={name} onChange={e => setName(e.target.value)}
        style={{ padding: "11px 14px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 14, outline: "none" }} data-testid="input-name" />
      <div style={{ display: "flex", gap: 8 }}>
        <input type="email" required placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)}
          style={{ flex: 1, padding: "11px 14px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 14, outline: "none" }} data-testid="input-email" />
        <button type="submit" disabled={state === "loading"}
          style={{ padding: "11px 20px", borderRadius: 10, background: accentColor, color: "#fff", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", whiteSpace: "nowrap" as const }}
          data-testid="button-subscribe">
          {state === "loading" ? "…" : "Subscribe"}
        </button>
      </div>
      {state === "error" && <p style={{ fontSize: 12, color: "#dc2626", margin: 0 }}>{errMsg}</p>}
      <p style={{ fontSize: 11, color: "#aaa", margin: 0 }}>No spam. Unsubscribe any time.</p>
    </form>
  );
}

export default function NewsletterPage() {
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/newsletters?published=true")
      .then(r => r.json())
      .then(d => { setNewsletters(Array.isArray(d) ? d : []); setLoading(false); });
  }, []);

  return (
    <div style={{ fontFamily: "Inter,sans-serif", minHeight: "100vh", background: "#fff", color: "#111" }}>
      {/* Nav */}
      <header style={{ borderBottom: "1px solid #f0f0f0", padding: "0 40px", height: 56, display: "flex", alignItems: "center", position: "sticky", top: 0, background: "rgba(255,255,255,.95)", backdropFilter: "blur(8px)", zIndex: 10 }}>
        <a href="/" style={{ fontSize: 15, fontWeight: 900, letterSpacing: "-0.5px", color: "#111", textDecoration: "none" }}>
          Human<span style={{ color: "#dc2626" }}>Agency</span>
        </a>
        <nav style={{ marginLeft: 32, display: "flex", gap: 4 }}>
          {[["/#miru","Miru"],["/#news","News"],["/#watch","Briefing"],["/#tweets","Tweets"],["/#ideas","Ideas"]].map(([href,label]) => (
            <a key={href} href={href} style={{ fontSize: 13, fontWeight: 500, color: "#777", textDecoration: "none", padding: "5px 10px", borderRadius: 8 }}
              onMouseOver={e => (e.currentTarget.style.color = "#111")}
              onMouseOut={e => (e.currentTarget.style.color = "#777")}>{label}</a>
          ))}
        </nav>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <a href="/admin/newsletter" style={{ fontSize: 12, color: "#aaa", textDecoration: "none" }}>Admin →</a>
        </div>
      </header>

      <main style={{ maxWidth: 720, margin: "0 auto", padding: "64px 24px" }}>
        {/* Hero */}
        <div style={{ marginBottom: 64 }}>
          <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: "1.5px", textTransform: "uppercase", color: "#dc2626", marginBottom: 12 }}>Newsletter</p>
          <h1 style={{ fontSize: 48, fontWeight: 900, letterSpacing: "-1.5px", lineHeight: 1.1, margin: "0 0 20px" }}>
            Human Agency<br />Weekly
          </h1>
          <p style={{ fontSize: 18, color: "#555", lineHeight: 1.65, margin: "0 0 36px", maxWidth: 520 }}>
            The tools, ideas and intelligence helping humans stay ahead. Straight to your inbox.
          </p>
          <SubscribeForm accentColor="#111" />
        </div>

        {/* Archive */}
        <div style={{ borderTop: "1px solid #f0f0f0", paddingTop: 48 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 24 }}>Archive</h2>

          {loading && <p style={{ color: "#aaa", fontSize: 14 }}>Loading…</p>}

          {!loading && newsletters.length === 0 && (
            <p style={{ color: "#aaa", fontSize: 14 }}>No issues published yet — check back soon.</p>
          )}

          {!loading && newsletters.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {newsletters.map(nl => (
                <a key={nl.id} href={`/newsletter/${nl.slug}`}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0", borderBottom: "1px solid #f0f0f0", textDecoration: "none", color: "inherit", gap: 16 }}
                  data-testid={`issue-${nl.id}`}
                  onMouseOver={e => { e.currentTarget.style.opacity = ".7"; }}
                  onMouseOut={e => { e.currentTarget.style.opacity = "1"; }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                    {nl.issueNumber && (
                      <span style={{ fontSize: 11, fontWeight: 800, color: "#aaa", flexShrink: 0, width: 32 }}>#{nl.issueNumber}</span>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 15, fontWeight: 700, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nl.title}</p>
                      {nl.previewText && (
                        <p style={{ fontSize: 13, color: "#888", margin: "2px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nl.previewText}</p>
                      )}
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: "#aaa", flexShrink: 0 }}>{fmt(nl.publishedAt)}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
