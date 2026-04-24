import React, { useEffect, useState } from "react";

type Visitor = {
  id: number;
  ip: string;
  country: string | null;
  countryCode: string | null;
  city: string | null;
  lat: string | null;
  lng: string | null;
  visitedAt: string | null;
};

function lngLatToXY(lat: number, lng: number, w: number, h: number) {
  const x = ((lng + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return { x, y };
}

function flag(code: string) {
  return code
    .toUpperCase()
    .split("")
    .map(c => String.fromCodePoint(0x1f1e6 - 65 + c.charCodeAt(0)))
    .join("");
}

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/visitors")
      .then(r => r.json())
      .then(d => { setVisitors(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const mapped = visitors.filter(v => v.lat && v.lng);
  const byCountry: Record<string, { country: string; code: string; count: number }> = {};
  visitors.forEach(v => {
    const k = v.countryCode || "?";
    if (!byCountry[k]) byCountry[k] = { country: v.country || "Unknown", code: k, count: 0 };
    byCountry[k].count++;
  });
  const countries = Object.values(byCountry).sort((a, b) => b.count - a.count);

  const MAP_W = 960;
  const MAP_H = 480;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#e2e8f0", fontFamily: "Inter, sans-serif", padding: "40px 32px" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        <div style={{ marginBottom: 32 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: "#475569", margin: "0 0 8px" }}>Admin · Experimental</p>
          <h1 style={{ fontSize: 28, fontWeight: 900, letterSpacing: "-1px", margin: "0 0 6px", color: "#f1f5f9" }}>Visitor Map</h1>
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
            {loading ? "Loading…" : `${visitors.length} visit${visitors.length !== 1 ? "s" : ""} logged · ${countries.length} countr${countries.length !== 1 ? "ies" : "y"}`}
          </p>
        </div>

        {/* MAP */}
        <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: "1px solid #1e293b", marginBottom: 32, background: "#0f172a" }}>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/World_map_-_low_resolution.svg/1280px-World_map_-_low_resolution.svg.png"
            alt="World map"
            style={{ width: "100%", display: "block", opacity: 0.35, filter: "grayscale(1)" }}
          />
          <div style={{ position: "absolute", inset: 0 }}>
            {mapped.map(v => {
              const lat = parseFloat(v.lat!);
              const lng = parseFloat(v.lng!);
              const { x, y } = lngLatToXY(lat, lng, 100, 100);
              return (
                <div
                  key={v.id}
                  title={`${v.city || ""}${v.city && v.country ? ", " : ""}${v.country || ""}`}
                  style={{
                    position: "absolute",
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: "translate(-50%, -50%)",
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "#e63329",
                    boxShadow: "0 0 0 3px rgba(230,51,41,0.25), 0 0 12px rgba(230,51,41,0.5)",
                    cursor: "pointer",
                    transition: "transform .15s",
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* COUNTRY TABLE */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10, marginBottom: 40 }}>
          {countries.map(c => (
            <div key={c.code} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 22 }}>{c.code !== "?" ? flag(c.code) : "🌐"}</span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", margin: 0 }}>{c.country}</p>
                <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>{c.count} visit{c.count !== 1 ? "s" : ""}</p>
              </div>
            </div>
          ))}
        </div>

        {/* RECENT TABLE */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "#475569", marginBottom: 12 }}>Recent Visits</p>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #1e293b" }}>
                {["When", "City", "Country", "Lat", "Lng"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: "#475569", fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visitors.slice(0, 50).map(v => (
                <tr key={v.id} style={{ borderBottom: "1px solid #0f172a" }}>
                  <td style={{ padding: "8px 12px", color: "#94a3b8" }}>
                    {v.visitedAt ? new Date(v.visitedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                  <td style={{ padding: "8px 12px", color: "#e2e8f0" }}>{v.city || "—"}</td>
                  <td style={{ padding: "8px 12px", color: "#e2e8f0" }}>
                    {v.countryCode ? `${flag(v.countryCode)} ` : ""}{v.country || "—"}
                  </td>
                  <td style={{ padding: "8px 12px", color: "#64748b", fontFamily: "monospace" }}>{v.lat || "—"}</td>
                  <td style={{ padding: "8px 12px", color: "#64748b", fontFamily: "monospace" }}>{v.lng || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visitors.length === 0 && !loading && (
            <p style={{ color: "#475569", fontSize: 14, padding: "24px 12px" }}>No visits recorded yet. They'll appear here once real visitors hit the live site.</p>
          )}
        </div>

        <div style={{ marginTop: 32, paddingTop: 20, borderTop: "1px solid #1e293b" }}>
          <a href="/" style={{ fontSize: 13, color: "#475569", textDecoration: "none" }}>← Back to site</a>
        </div>
      </div>
    </div>
  );
}
