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
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-24 md:py-32" data-testid="section-header">
          <h1 className="text-5xl md:text-7xl font-serif tracking-tight mb-8">
            Knowledge Hub.
          </h1>
          <p className="text-xl md:text-2xl text-foreground/60 max-w-3xl font-light leading-relaxed">
            Our central repository of AI courses, enterprise use cases, articles, and implementation templates.
          </p>
        </section>

        <section className="py-12 border-t border-border/40 mb-8" data-testid="search-section">
          <div className="relative mb-8">
            <Search className="absolute left-6 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/40" />
            <Input placeholder="Search the hub..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-14 h-16 rounded-full border-border/40 bg-foreground/[0.02] focus:bg-background placeholder:text-foreground/40 text-lg max-w-2xl shadow-sm transition-colors" data-testid="input-search" />
          </div>

          <div className="space-y-6 bg-foreground/[0.01] p-8 rounded-[2rem] border border-border/40">
            <div className="flex flex-wrap gap-3 items-center" data-testid="filters-kind">
              <span className="text-xs text-foreground/40 mr-4 uppercase tracking-widest font-medium w-16">Format</span>
              <button
                onClick={() => setSelectedKind(null)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  selectedKind === null ? "bg-foreground text-background shadow-md" : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
                }`}
              >
                All
              </button>
              {kinds.map((kind) => (
                <button
                  key={kind}
                  onClick={() => setSelectedKind(selectedKind === kind ? null : kind)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                    selectedKind === kind ? "bg-foreground text-background shadow-md" : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 items-center" data-testid="tags">
              <span className="text-xs text-foreground/40 mr-4 uppercase tracking-widest font-medium w-16">Topic</span>
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                    selectedTag === tag
                      ? "bg-foreground text-background shadow-md"
                      : "border border-border/60 text-foreground/60 hover:text-foreground hover:border-foreground/40"
                  }`}
                  data-testid={`tag-${tag}`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-8 pb-32" data-testid="artifacts">
          {filtered.length > 0 ? (
            filtered.map((artifact) => (
              <div key={artifact.id} className="p-10 rounded-[2rem] border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all group" data-testid={`artifact-${artifact.id}`}>
                <div className="flex items-center gap-3 mb-6">
                  <span className="px-4 py-1.5 bg-foreground/5 text-foreground rounded-full text-xs uppercase tracking-widest font-medium border border-border/40">{artifact.kind}</span>
                </div>
                <h3 className="text-2xl font-serif mb-4 group-hover:text-foreground transition-colors">{artifact.title}</h3>
                <p className="text-base text-foreground/60 leading-relaxed font-light">{artifact.note}</p>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-32 bg-foreground/[0.01] rounded-[3rem] border border-border/40">
              <p className="text-foreground/40 text-lg">No resources match your specific filters.</p>
              <button onClick={() => { setSelectedKind(null); setSelectedTag(null); setSearchQuery(""); }} className="mt-4 text-sm font-medium hover:underline">Clear filters</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
