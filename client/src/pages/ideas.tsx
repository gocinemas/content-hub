import { TopNav } from "./home";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

type Artifact = {
  id: string;
  title: string;
  kind: "course" | "article" | "usecase" | "template";
  note: string;
  tag: string;
};

const artifacts: Artifact[] = [
  { id: "a1", title: "AI Basics for SMB Leaders", kind: "course", note: "A 4-part primer on understanding what AI can and cannot do for your business.", tag: "primer" },
  { id: "a2", title: "Customer Support Triage", kind: "usecase", note: "How to route and draft responses using LLMs safely.", tag: "support" },
  { id: "a3", title: "IT Service Management AI Playbook", kind: "article", note: "Applying 25 years of ITIL experience to AI deployment.", tag: "strategy" },
  { id: "a4", title: "Use Case Discovery Workshop", kind: "template", note: "The exact framework we use to identify high-ROI opportunities.", tag: "consulting" },
  { id: "a5", title: "Invoice Processing Automation", kind: "usecase", note: "Extracting structured data from PDFs reliably.", tag: "finance" },
  { id: "a6", title: "Testing & Validation Protocol", kind: "article", note: "Why enterprise IT testing standards are critical for AI agents.", tag: "engineering" },
];

export default function IdeasPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedKind, setSelectedKind] = useState<string | null>(null);

  const tags = Array.from(new Set(artifacts.map((a) => a.tag)));
  const kinds = Array.from(new Set(artifacts.map((a) => a.kind)));

  const filtered = useMemo(() => {
    return artifacts.filter((a) => {
      const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.note.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = selectedTag ? a.tag === selectedTag : true;
      const matchesKind = selectedKind ? a.kind === selectedKind : true;
      return matchesSearch && matchesTag && matchesKind;
    });
  }, [searchQuery, selectedTag, selectedKind]);

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-16 md:py-24" data-testid="section-header">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Knowledge Hub
          </h1>
          <p className="text-base text-foreground/70 max-w-2xl">
            Our central repository of AI courses, use cases, articles, and templates.
          </p>
        </section>

        <section className="py-8 border-t border-b border-border/40 mb-8" data-testid="search-section">
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <Input placeholder="Search hub..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-10 rounded-full border-foreground/20 bg-background placeholder:text-foreground/40 text-sm max-w-xl" data-testid="input-search" />
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center" data-testid="filters-kind">
              <span className="text-xs text-foreground/50 mr-2 uppercase tracking-widest">Type:</span>
              <button
                onClick={() => setSelectedKind(null)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selectedKind === null ? "bg-foreground text-background" : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
                }`}
              >
                All
              </button>
              {kinds.map((kind) => (
                <button
                  key={kind}
                  onClick={() => setSelectedKind(selectedKind === kind ? null : kind)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    selectedKind === kind ? "bg-foreground text-background" : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 items-center" data-testid="tags">
              <span className="text-xs text-foreground/50 mr-2 uppercase tracking-widest">Topic:</span>
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    selectedTag === tag
                      ? "bg-foreground text-background"
                      : "text-foreground/60 hover:text-foreground border border-foreground/20"
                  }`}
                  data-testid={`tag-${tag}`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="space-y-0" data-testid="artifacts">
          {filtered.length > 0 ? (
            filtered.map((artifact) => (
              <div key={artifact.id} className="border-b border-border/40 py-8 hover:bg-foreground/2 transition-colors px-8 -mx-8" data-testid={`artifact-${artifact.id}`}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2 py-1 bg-foreground/10 text-foreground rounded text-[10px] uppercase tracking-widest font-medium">{artifact.kind}</span>
                  <h3 className="text-lg font-medium">{artifact.title}</h3>
                </div>
                <p className="text-sm text-foreground/70 max-w-2xl">{artifact.note}</p>
              </div>
            ))
          ) : (
            <div className="text-center py-16">
              <p className="text-foreground/40 text-sm">No resources match your search.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
