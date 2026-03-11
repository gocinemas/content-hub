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
  {
    id: "a1",
    title: "Discovery Call Script",
    kind: "doc",
    note: "Lightweight script to keep calls crisp and outcome-driven.",
    tag: "agency",
  },
  {
    id: "a2",
    title: "AI Workflow Canvas",
    kind: "template",
    note: "Map processes, identify bottlenecks, choose automation points.",
    tag: "ops",
  },
  {
    id: "a3",
    title: "Case Study Template",
    kind: "doc",
    note: "Format: problem → approach → impact. Makes results clear.",
    tag: "writing",
  },
  {
    id: "a4",
    title: "Prompt Library (v1)",
    kind: "tool",
    note: "Reusable prompts for research, drafting, and analysis.",
    tag: "ai",
  },
];

export default function IdeasPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const tags = Array.from(new Set(artifacts.map((a) => a.tag)));

  const filtered = useMemo(() => {
    return artifacts.filter((a) => {
      const matchesSearch =
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.note.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = selectedTag ? a.tag === selectedTag : true;
      return matchesSearch && matchesTag;
    });
  }, [searchQuery, selectedTag]);

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-4xl px-4 py-20">
        <section className="mb-12" data-testid="section-header">
          <h1 className="font-serif text-5xl sm:text-6xl tracking-tight mb-8">Ideas & Artifacts</h1>
          <p className="text-lg text-muted-foreground/60 leading-relaxed">
            Templates, scripts, and resources from our projects. All open-source.
          </p>
        </section>

        <div className="mb-12" data-testid="search-section">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/40" />
            <Input
              placeholder="Search templates, tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 rounded-lg"
              data-testid="input-search"
            />
          </div>

          <div className="flex flex-wrap gap-2" data-testid="tags">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  selectedTag === tag
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 hover:bg-muted/70"
                }`}
                data-testid={`tag-${tag}`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6" data-testid="artifacts">
          {filtered.length > 0 ? (
            filtered.map((artifact) => (
              <div
                key={artifact.id}
                className="border border-border/40 rounded-lg p-6 hover:bg-muted/5 transition-colors"
                data-testid={`artifact-${artifact.id}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-serif text-xl tracking-tight mb-2">{artifact.title}</h3>
                    <p className="text-muted-foreground/60 text-sm mb-3">{artifact.note}</p>
                    <span className="text-xs bg-muted/50 px-2 py-1 rounded inline-block">{artifact.kind}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground/60">No artifacts match your search.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
