import { useState } from "react";

type ParsedIdea = {
  title: string;
  description: string;
  area: string;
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

function parseKeepFile(json: KeepNote): ParsedIdea | null {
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
  const area = json.labels?.[0]?.name || "";
  return {
    title: title || description.split("\n")[0].slice(0, 80),
    description: title ? description : description.split("\n").slice(1).join("\n").trim(),
    area,
    status: "Exploring",
  };
}

export default function ImportIdeasPage() {
  const [parsed, setParsed] = useState<ParsedIdea[]>([]);
  const [editing, setEditing] = useState<ParsedIdea[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number } | null>(null);
  const [error, setError] = useState("");

  function handleFiles(files: FileList | null) {
    if (!files) return;
    setResult(null);
    setError("");
    const readers: Promise<ParsedIdea | null>[] = [];
    Array.from(files).forEach(file => {
      readers.push(
        new Promise(resolve => {
          const reader = new FileReader();
          reader.onload = e => {
            try {
              const json: KeepNote = JSON.parse(e.target?.result as string);
              resolve(parseKeepFile(json));
            } catch {
              resolve(null);
            }
          };
          reader.readAsText(file);
        })
      );
    });
    Promise.all(readers).then(results => {
      const valid = results.filter(Boolean) as ParsedIdea[];
      setParsed(valid);
      setEditing(valid.map(i => ({ ...i })));
    });
  }

  function update(i: number, field: keyof ParsedIdea, value: string) {
    setEditing(prev => prev.map((idea, idx) => idx === i ? { ...idea, [field]: value } : idea));
  }

  function remove(i: number) {
    setEditing(prev => prev.filter((_, idx) => idx !== i));
  }

  async function doImport() {
    setImporting(true);
    setError("");
    try {
      const res = await fetch("/api/ideas/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setResult({ imported: data.imported });
      setParsed([]);
      setEditing([]);
    } catch (e: any) {
      setError(e.message || "Import failed");
    } finally {
      setImporting(false);
    }
  }

  const statusOptions = ["Exploring", "Building", "Soon", "Done", "Shelved"];

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "48px 24px", fontFamily: "'Inter', sans-serif" }}>
      <a href="/" style={{ fontSize: 13, color: "#888", textDecoration: "none" }}>← Back to home</a>

      <h1 style={{ fontSize: 28, fontWeight: 800, marginTop: 24, marginBottom: 8, letterSpacing: "-0.5px" }}>
        Import from Google Keep
      </h1>
      <p style={{ fontSize: 15, color: "#666", marginBottom: 32, lineHeight: 1.6 }}>
        Export your Keep notes via{" "}
        <a href="https://takeout.google.com" target="_blank" rel="noopener noreferrer" style={{ color: "#e63329" }}>
          Google Takeout
        </a>
        , select only <strong>Keep</strong>, then unzip and upload the <code>.json</code> files from the{" "}
        <code>Takeout/Keep/</code> folder here.
      </p>

      <div
        style={{
          border: "2px dashed #ddd",
          borderRadius: 12,
          padding: "40px 24px",
          textAlign: "center",
          marginBottom: 32,
          background: "#fafafa",
          cursor: "pointer",
        }}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        data-testid="drop-zone"
      >
        <p style={{ fontSize: 15, color: "#444", marginBottom: 12 }}>
          Drop your Keep <code>.json</code> files here
        </p>
        <label style={{ display: "inline-block", background: "#e63329", color: "#fff", padding: "9px 20px", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
          Choose files
          <input
            type="file"
            accept=".json"
            multiple
            style={{ display: "none" }}
            onChange={e => handleFiles(e.target.files)}
            data-testid="input-files"
          />
        </label>
      </div>

      {result && (
        <div style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", borderRadius: 10, padding: "14px 20px", marginBottom: 24, fontSize: 15, color: "#065f46" }}>
          ✓ Imported <strong>{result.imported}</strong> idea{result.imported !== 1 ? "s" : ""} successfully.{" "}
          <a href="/#ideas" style={{ color: "#065f46", fontWeight: 600 }}>View on homepage →</a>
        </div>
      )}

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "14px 20px", marginBottom: 24, fontSize: 15, color: "#991b1b" }}>
          {error}
        </div>
      )}

      {editing.length > 0 && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <p style={{ fontSize: 14, color: "#555" }}>
              <strong>{editing.length}</strong> note{editing.length !== 1 ? "s" : ""} ready to import. Review and edit before importing.
            </p>
            <button
              onClick={doImport}
              disabled={importing}
              data-testid="button-import"
              style={{
                background: importing ? "#ccc" : "#e63329",
                color: "#fff",
                border: "none",
                padding: "10px 24px",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 700,
                cursor: importing ? "not-allowed" : "pointer",
              }}
            >
              {importing ? "Importing…" : `Import ${editing.length} idea${editing.length !== 1 ? "s" : ""}`}
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {editing.map((idea, i) => (
              <div key={i} data-testid={`idea-row-${i}`} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: "16px", background: "#fff" }}>
                <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
                  <input
                    value={idea.title}
                    onChange={e => update(i, "title", e.target.value)}
                    placeholder="Title"
                    data-testid={`input-title-${i}`}
                    style={{ flex: 3, padding: "7px 10px", borderRadius: 6, border: "1px solid #ddd", fontSize: 14, fontWeight: 600 }}
                  />
                  <input
                    value={idea.area}
                    onChange={e => update(i, "area", e.target.value)}
                    placeholder="Area (e.g. AI / Health)"
                    data-testid={`input-area-${i}`}
                    style={{ flex: 1, padding: "7px 10px", borderRadius: 6, border: "1px solid #ddd", fontSize: 13 }}
                  />
                  <select
                    value={idea.status}
                    onChange={e => update(i, "status", e.target.value)}
                    data-testid={`select-status-${i}`}
                    style={{ padding: "7px 10px", borderRadius: 6, border: "1px solid #ddd", fontSize: 13 }}
                  >
                    {statusOptions.map(s => <option key={s}>{s}</option>)}
                  </select>
                  <button
                    onClick={() => remove(i)}
                    data-testid={`button-remove-${i}`}
                    style={{ background: "none", border: "none", fontSize: 18, color: "#ccc", cursor: "pointer", padding: "0 4px" }}
                    title="Remove"
                  >×</button>
                </div>
                {idea.description && (
                  <textarea
                    value={idea.description}
                    onChange={e => update(i, "description", e.target.value)}
                    rows={2}
                    placeholder="Description"
                    data-testid={`input-description-${i}`}
                    style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: "1px solid #ddd", fontSize: 13, color: "#555", resize: "vertical", boxSizing: "border-box" }}
                  />
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, textAlign: "right" }}>
            <button
              onClick={doImport}
              disabled={importing}
              style={{
                background: importing ? "#ccc" : "#e63329",
                color: "#fff",
                border: "none",
                padding: "12px 28px",
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 700,
                cursor: importing ? "not-allowed" : "pointer",
              }}
            >
              {importing ? "Importing…" : `Import ${editing.length} idea${editing.length !== 1 ? "s" : ""}`}
            </button>
          </div>
        </>
      )}

      {parsed.length === 0 && editing.length === 0 && !result && (
        <div style={{ marginTop: 32, padding: "24px", background: "#f9fafb", borderRadius: 10 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: "#888", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>How to export from Google Keep</p>
          <ol style={{ fontSize: 14, color: "#555", lineHeight: 2, paddingLeft: 20, margin: 0 }}>
            <li>Go to <a href="https://takeout.google.com" target="_blank" rel="noopener noreferrer" style={{ color: "#e63329" }}>takeout.google.com</a></li>
            <li>Click <strong>Deselect all</strong>, then tick <strong>Keep</strong> only</li>
            <li>Click <strong>Next step</strong> → <strong>Create export</strong></li>
            <li>Download the zip, unzip it, and open the <code>Takeout/Keep/</code> folder</li>
            <li>Select all the <code>.json</code> files and drop them above</li>
          </ol>
        </div>
      )}
    </div>
  );
}
