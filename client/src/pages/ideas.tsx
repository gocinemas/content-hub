import { TopNav } from "./home";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

type Artifact = {
  id: string;
  title: string;
  kind: "doc" | "repo" | "template" | "tool";
  note: string;
  tag: string;
};

const artifacts: Artifact[] = [
  { id: "a1", title: "Discovery Call Script", kind: "doc", note: "Lightweight script to keep calls crisp and outcome-driven.", tag: "agency" },
  { id: "a2", title: "AI Workflow Canvas", kind: "template", note: "Map processes, identify bottlenecks, choose automation points.", tag: "ops" },
  { id: "a3", title: "Case Study Template", kind: "doc", note: "Format: problem → approach → impact. Makes results clear.", tag: "writing" },
  { id: "a4", title: "Prompt Library (v1)", kind: "tool", note: "Reusable prompts for research, drafting, and analysis.", tag: "ai" },
];

export default function IdeasPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const tags = Array.from(new Set(artifacts.map((a) => a.tag)));

  const filtered = useMemo(() => {
    return artifacts.filter((a) => {
      const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.note.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = selectedTag ? a.tag === selectedTag : true;
      return matchesSearch && matchesTag;
    });
  }, [searchQuery, selectedTag]);

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-16 md:py-24" data-testid="section-header">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Resources
          </h1>
          <p className="text-base text-foreground/70 max-w-2xl">
            Free templates and scripts from our projects.
          </p>
        </section>

        <section className="py-8 border-t border-b border-border/40 mb-8" data-testid="search-section">
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-10 rounded-full border-foreground/20 bg-background placeholder:text-foreground/40 text-sm" data-testid="input-search" />
          </div>

          <div className="flex flex-wrap gap-2" data-testid="tags">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`px-3 py-2 rounded-full text-xs font-medium transition-colors ${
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
        </section>

        <div className="space-y-0" data-testid="artifacts">
          {filtered.length > 0 ? (
            filtered.map((artifact) => (
              <div key={artifact.id} className="border-b border-border/40 py-8 hover:bg-foreground/2 transition-colors px-8 -mx-8" data-testid={`artifact-${artifact.id}`}>
                <h3 className="text-lg font-medium mb-2">{artifact.title}</h3>
                <p className="text-sm text-foreground/70 max-w-2xl mb-3">{artifact.note}</p>
                <span className="text-xs text-foreground/50 uppercase tracking-widest">{artifact.kind}</span>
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
