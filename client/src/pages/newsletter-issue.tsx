import React, { useState, useEffect } from "react";
import { useParams } from "wouter";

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
};

function fmt(d: string | null) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default function NewsletterIssuePage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const [issue, setIssue] = useState<Newsletter | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/newsletters/slug/${slug}`)
      .then(r => { if (r.status === 404) { setNotFound(true); setLoading(false); return null; } return r.json(); })
      .then(d => { if (d) { setIssue(d); setLoading(false); } });
  }, [slug]);

  return (
    <div style={{ fontFamily: "Inter,sans-serif", minHeight: "100vh", background: "#fff", color: "#111" }}>
      {/* Nav */}
      <header style={{ borderBottom: "1px solid #f0f0f0", padding: "0 40px", height: 56, display: "flex", alignItems: "center", position: "sticky", top: 0, background: "rgba(255,255,255,.95)", backdropFilter: "blur(8px)", zIndex: 10, gap: 16 }}>
        <a href="/" style={{ fontSize: 15, fontWeight: 900, letterSpacing: "-0.5px", color: "#111", textDecoration: "none" }}>
          Human<span style={{ color: "#dc2626" }}>Agency</span>
        </a>
        <span style={{ color: "#ddd" }}>›</span>
        <a href="/newsletter" style={{ fontSize: 13, color: "#777", textDecoration: "none" }}>Newsletter</a>
      </header>

      <main style={{ maxWidth: 680, margin: "0 auto", padding: "56px 24px 96px" }}>
        {loading && <p style={{ color: "#aaa", fontSize: 14 }}>Loading…</p>}

        {notFound && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <p style={{ fontSize: 24, fontWeight: 900 }}>Issue not found</p>
            <a href="/newsletter" style={{ fontSize: 14, color: "#dc2626" }}>← Back to archive</a>
          </div>
        )}

        {issue && (
          <>
            {/* Metadata */}
            <div style={{ marginBottom: 48 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" as const }}>
                {issue.issueNumber && (
                  <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "1px", color: "#dc2626", textTransform: "uppercase" as const }}>
                    Issue #{issue.issueNumber}
                  </span>
                )}
                {issue.publishedAt && (
                  <span style={{ fontSize: 12, color: "#aaa" }}>{fmt(issue.publishedAt)}</span>
                )}
                {issue.status !== "published" && (
                  <span style={{ fontSize: 10, fontWeight: 700, background: "#fef3c7", color: "#92400e", padding: "2px 8px", borderRadius: 10, textTransform: "uppercase" as const }}>Draft Preview</span>
                )}
              </div>
              <h1 style={{ fontSize: 36, fontWeight: 900, letterSpacing: "-1px", lineHeight: 1.15, margin: "0 0 12px" }} data-testid="issue-title">
                {issue.title}
              </h1>
              {issue.previewText && (
                <p style={{ fontSize: 16, color: "#666", lineHeight: 1.6, margin: 0 }}>{issue.previewText}</p>
              )}
            </div>

            {/* Content */}
            <div
              className="rich-note newsletter-content"
              data-testid="issue-content"
              dangerouslySetInnerHTML={{ __html: issue.content }}
              style={{ fontSize: 16, lineHeight: 1.75, color: "#222" }}
            />

            {/* Back + subscribe */}
            <div style={{ marginTop: 64, paddingTop: 32, borderTop: "1px solid #f0f0f0", display: "flex", flexDirection: "column" as const, gap: 12 }}>
              <a href="/newsletter" style={{ fontSize: 13, color: "#dc2626", textDecoration: "none", fontWeight: 600 }}>← All issues</a>
              <p style={{ fontSize: 13, color: "#888", margin: 0 }}>
                Like what you read? <a href="/newsletter" style={{ color: "#111", fontWeight: 700, textDecoration: "underline" }}>Subscribe to the newsletter.</a>
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
