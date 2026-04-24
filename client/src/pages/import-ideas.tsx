import { useState } from "react";

type RawNote = {
  title: string;
  description: string;
  labels: string[];
  status: string;
};

type KeepNote = {
  title?: string;
  textContent?: string;
  listContent?: { text: string; isChecked: boolean }[];
  labels?: { name: string }[];
  isTrashed?: boolean;
  isArchived?: boolean;
};

function parseRaw(json: KeepNote): RawNote | null {
  if (json.isTrashed || json.isArchived) return null;
  const title = json.title?.trim() || "";
  const textContent = json.textContent?.trim() || "";
  const listText = (json.listContent || [])
    .filter(i => !i.isChecked)
    .map(i => i.text)
    .join("\n")
    .trim();
  const description = textContent || listText;
  if (!title && !description) return null;
  return {
    title: title || description.split("\n")[0].slice(0, 80),
    description: title ? description : description.split("\n").slice(1).join("\n").trim(),
    labels: (json.labels || []).map(l => l.name),
    status: "Exploring",
  };
}

const statusOptions = ["Exploring", "Building", "Soon", "Done", "Shelved"];

export default function ImportIdeasPage() {
  const [allNotes, setAllNotes] = useState<RawNote[]>([]);
  const [selectedLabel, setSelectedLabel] = useState<string>("__all__");
  const [editing, setEditing] = useState<(RawNote & { area: string; selected: boolean })[]>([]);
  const [step, setStep] = useState<"upload" | "filter" | "review">("upload");
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number } | null>(null);
  const [error, setError] = useState("");

  const allLabels = Array.from(new Set(allNotes.flatMap(n => n.labels))).sort();

  function handleFiles(files: FileList | null) {
    if (!files) return;
    setResult(null);
    setError("");
    const readers = Array.from(files).map(file =>
      new Promise<RawNote | null>(resolve => {
        const reader = new FileReader();
        reader.onload = e => {
          try {
            resolve(parseRaw(JSON.parse(e.target?.result as string)));
          } catch { resolve(null); }
        };
        reader.readAsText(file);
      })
    );
    Promise.all(readers).then(results => {
      const valid = results.filter(Boolean) as RawNote[];
      setAllNotes(valid);
      setSelectedLabel("__all__");
      setStep("filter");
    });
  }

  function applyFilter() {
    const filtered = selectedLabel === "__all__"
      ? allNotes
      : allNotes.filter(n => n.labels.includes(selectedLabel));
    setEditing(filtered.map(n => ({ ...n, area: n.labels[0] || "", selected: true })));
    setStep("review");
  }

  function update(i: number, field: string, value: string | boolean) {
    setEditing(prev => prev.map((n, idx) => idx === i ? { ...n, [field]: value } : n));
  }

  function toggleAll(val: boolean) {
    setEditing(prev => prev.map(n => ({ ...n, selected: val })));
  }

  const toImport = editing.filter(n => n.selected);

  async function doImport() {
    setImporting(true);
    setError("");
    try {
      const res = await fetch("/api/ideas/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toImport.map(n => ({
          title: n.title,
          description: n.description,
          area: n.area,
          status: n.status,
        }))),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setResult({ imported: data.imported });
      setStep("upload");
      setAllNotes([]);
      setEditing([]);
    } catch (e: any) {
      setError(e.message || "Import failed");
    } finally {
      setImporting(false);
    }
  }

  const pill = (label: string, active: boolean, onClick: () => void) => (
    <button
      key={label}
      onClick={onClick}
      style={{
        padding: "6px 14px",
        borderRadius: 20,
        border: `1.5px solid ${active ? "#e63329" : "#e5e7eb"}`,
        background: active ? "#e63329" : "#fff",
        color: active ? "#fff" : "#444",
        fontSize: 13,
        fontWeight: active ? 700 : 400,
        cursor: "pointer",
        whiteSpace: "nowrap" as const,
      }}
    >
      {label === "__all__" ? `All notes (${allNotes.length})` : `${label} (${allNotes.filter(n => n.labels.includes(label)).length})`}
    </button>
  );

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "48px 24px", fontFamily: "'Inter', sans-serif" }}>
      <a href="/" style={{ fontSize: 13, color: "#888", textDecoration: "none" }}>← Back to home</a>

      <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 20, marginBottom: 6, letterSpacing: "-0.5px" }}>
        Import from Google Keep
      </h1>

      {result && (
        <div style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", borderRadius: 10, padding: "14px 20px", marginBottom: 20, fontSize: 15, color: "#065f46" }}>
          ✓ Imported <strong>{result.imported}</strong> idea{result.imported !== 1 ? "s" : ""}. <a href="/#ideas" style={{ color: "#065f46", fontWeight: 600 }}>View on homepage →</a>
        </div>
      )}
      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "14px 20px", marginBottom: 20, fontSize: 14, color: "#991b1b" }}>{error}</div>
      )}

      {/* STEP 1 — Upload */}
      {step === "upload" && (
        <>
          <p style={{ fontSize: 14, color: "#666", marginBottom: 28, lineHeight: 1.6 }}>
            Unzip your <a href="https://takeout.google.com" target="_blank" rel="noopener noreferrer" style={{ color: "#e63329" }}>Google Takeout</a> export, open <code>Takeout/Keep/</code>, and upload all the <code>.json</code> files below.
          </p>
          <div
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
            style={{ border: "2px dashed #ddd", borderRadius: 12, padding: "48px 24px", textAlign: "center" as const, background: "#fafafa", cursor: "pointer" }}
            data-testid="drop-zone"
          >
            <p style={{ fontSize: 15, color: "#555", marginBottom: 14 }}>Drop all <code>.json</code> files from <code>Takeout/Keep/</code> here</p>
            <label style={{ background: "#e63329", color: "#fff", padding: "10px 22px", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "inline-block" }}>
              Choose files
              <input type="file" accept=".json" multiple style={{ display: "none" }} onChange={e => handleFiles(e.target.files)} data-testid="input-files" />
            </label>
          </div>
        </>
      )}

      {/* STEP 2 — Filter by label */}
      {step === "filter" && (
        <>
          <p style={{ fontSize: 14, color: "#555", marginBottom: 20 }}>
            Found <strong>{allNotes.length}</strong> notes. Pick a label to filter — or import all.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8, marginBottom: 28 }}>
            {pill("__all__", selectedLabel === "__all__", () => setSelectedLabel("__all__"))}
            {allLabels.map(label => pill(label, selectedLabel === label, () => setSelectedLabel(label)))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={applyFilter}
              style={{ background: "#e63329", color: "#fff", border: "none", padding: "10px 24px", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer" }}
              data-testid="button-apply-filter"
            >
              {selectedLabel === "__all__"
                ? `Review all ${allNotes.length} notes →`
                : `Review ${allNotes.filter(n => n.labels.includes(selectedLabel)).length} notes →`}
            </button>
            <button onClick={() => { setStep("upload"); setAllNotes([]); }} style={{ background: "none", border: "1px solid #ddd", padding: "10px 18px", borderRadius: 8, fontSize: 14, color: "#666", cursor: "pointer" }}>
              Start over
            </button>
          </div>
        </>
      )}

      {/* STEP 3 — Review & import */}
      {step === "review" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap" as const, gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <p style={{ fontSize: 14, color: "#555", margin: 0 }}>
                <strong>{toImport.length}</strong> of {editing.length} selected
              </p>
              <button onClick={() => toggleAll(true)} style={{ fontSize: 12, color: "#e63329", background: "none", border: "none", cursor: "pointer" }}>Select all</button>
              <button onClick={() => toggleAll(false)} style={{ fontSize: 12, color: "#888", background: "none", border: "none", cursor: "pointer" }}>Deselect all</button>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep("filter")} style={{ background: "none", border: "1px solid #ddd", padding: "9px 16px", borderRadius: 8, fontSize: 13, color: "#666", cursor: "pointer" }}>
                ← Back
              </button>
              <button
                onClick={doImport}
                disabled={importing || toImport.length === 0}
                data-testid="button-import"
                style={{ background: toImport.length === 0 ? "#ccc" : "#e63329", color: "#fff", border: "none", padding: "9px 22px", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: toImport.length === 0 ? "not-allowed" : "pointer" }}
              >
                {importing ? "Importing…" : `Import ${toImport.length}`}
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" as const, gap: 8 }}>
            {editing.map((note, i) => (
              <div key={i} data-testid={`idea-row-${i}`} style={{ border: `1.5px solid ${note.selected ? "#e63329" : "#e5e7eb"}`, borderRadius: 10, padding: "14px 16px", background: note.selected ? "#fff" : "#f9fafb", opacity: note.selected ? 1 : 0.5 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <input
                    type="checkbox"
                    checked={note.selected}
                    onChange={e => update(i, "selected", e.target.checked)}
                    style={{ marginTop: 3, accentColor: "#e63329", flexShrink: 0 }}
                    data-testid={`check-${i}`}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 8, marginBottom: note.description ? 6 : 0, flexWrap: "wrap" as const }}>
                      <input
                        value={note.title}
                        onChange={e => update(i, "title", e.target.value)}
                        placeholder="Title"
                        data-testid={`input-title-${i}`}
                        style={{ flex: "2 1 160px", padding: "5px 9px", borderRadius: 6, border: "1px solid #ddd", fontSize: 13, fontWeight: 600 }}
                      />
                      <input
                        value={note.area}
                        onChange={e => update(i, "area", e.target.value)}
                        placeholder="Area"
                        data-testid={`input-area-${i}`}
                        style={{ flex: "1 1 100px", padding: "5px 9px", borderRadius: 6, border: "1px solid #ddd", fontSize: 12 }}
                      />
                      <select
                        value={note.status}
                        onChange={e => update(i, "status", e.target.value)}
                        data-testid={`select-status-${i}`}
                        style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #ddd", fontSize: 12 }}
                      >
                        {statusOptions.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    {note.description && (
                      <p style={{ fontSize: 12, color: "#777", margin: 0, lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>
                        {note.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, textAlign: "right" as const }}>
            <button
              onClick={doImport}
              disabled={importing || toImport.length === 0}
              style={{ background: toImport.length === 0 ? "#ccc" : "#e63329", color: "#fff", border: "none", padding: "12px 28px", borderRadius: 8, fontSize: 15, fontWeight: 700, cursor: toImport.length === 0 ? "not-allowed" : "pointer" }}
            >
              {importing ? "Importing…" : `Import ${toImport.length} idea${toImport.length !== 1 ? "s" : ""}`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
