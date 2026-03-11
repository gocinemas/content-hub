import { useState, useMemo } from "react";
import { TopNav } from "./home";
import { Search, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type Artifact = {
  id: string;
  title: string;
  kind: "doc" | "repo" | "template" | "deck" | "tool";
  href: string;
  note: string;
  tag: string;
};

const artifacts: Artifact[] = [
  {
    id: "a1",
    title: "Discovery Call Script",
    kind: "doc",
    href: "#",
    note: "A lightweight script that keeps calls crisp and outcome-driven.",
    tag: "agency",
  },
  {
    id: "a2",
    title: "AI Workflow Canvas",
    kind: "template",
    href: "#",
    note: "Map a process, identify bottlenecks, and choose automation points.",
    tag: "ops",
  },
  {
    id: "a3",
    title: "Case Study Outline",
    kind: "deck",
    href: "#",
    note: "A format that makes results legible (problem → approach → impact).",
    tag: "writing",
  },
  {
    id: "a4",
    title: "Prompt Library (v1)",
    kind: "tool",
    href: "#",
    note: "Reusable prompts for research, drafting, and analysis.",
    tag: "ai",
  },
  {
    id: "l1",
    title: "Vercel Deployment Guide",
    kind: "doc",
    href: "https://vercel.com/docs",
    note: "Official documentation for deploying modern web apps.",
    tag: "dev",
  },
  {
    id: "l2",
    title: "Tailwind CSS Ref",
    kind: "doc",
    href: "https://tailwindcss.com/docs",
    note: "The complete guide to utility-first CSS.",
    tag: "design",
  },
  {
    id: "l3",
    title: "Lucide Icon Library",
    kind: "tool",
    href: "https://lucide.dev/icons",
    note: "Searchable vector icons for clean UI design.",
    tag: "design",
  },
];

export default function IdeasPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const tags = Array.from(new Set(artifacts.map(a => a.tag)));

  const filtered = useMemo(() => {
    return artifacts.filter(a => {
      const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           a.note.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = selectedTag ? a.tag === selectedTag : true;
      return matchesSearch && matchesTag;
    });
  }, [searchQuery, selectedTag]);

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-32">
        <section className="mb-16 max-w-2xl">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/40 mb-4">Database</div>
          <h1 className="font-serif text-6xl tracking-tighter mb-8 italic">Ideas & Artifacts</h1>
          <p className="text-xl text-muted-foreground/40 leading-relaxed font-light italic">
            Templates, scripts, guides, and resources from our projects. Open-source where possible.
          </p>
        </section>

        <div className="border-t border-border/40 pt-12 mb-12">
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/40" />
            <Input
              placeholder="Search ideas, tools, templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base rounded-none border-b border-border/40 bg-transparent focus:border-primary"
              data-testid="input-search-ideas"
            />
          </div>

          <div className="flex flex-wrap gap-3 mb-12">
            {tags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`px-4 py-2 rounded-full text-sm transition-colors border ${
                  selectedTag === tag
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent text-muted-foreground border-border/40 hover:border-primary/40"
                }`}
                data-testid={`filter-tag-${tag}`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-px border-t border-border/40">
          {filtered.length > 0 ? (
            filtered.map((artifact) => (
              <div
                key={artifact.id}
                className="group flex flex-col gap-6 py-12 border-b border-border/40 transition-colors hover:bg-muted/5 px-6 md:flex-row md:items-start md:justify-between md:px-12"
                data-testid={`artifact-${artifact.id}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <h3 className="font-serif text-3xl tracking-tight italic group-hover:text-primary transition-colors">
                      {artifact.title}
                    </h3>
                    <Badge variant="outline" className="text-[10px]" data-testid={`kind-${artifact.id}`}>
                      {artifact.kind}
                    </Badge>
                  </div>
                  <p className="text-lg leading-relaxed text-muted-foreground/40 font-light max-w-2xl">
                    {artifact.note}
                  </p>
                </div>
                <div className="flex flex-col items-start gap-4 md:items-end md:shrink-0">
                  <a
                    href={artifact.href}
                    target={artifact.href.startsWith("http") ? "_blank" : undefined}
                    rel={artifact.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/60 hover:text-foreground transition-colors flex items-center gap-2"
                    data-testid={`link-artifact-${artifact.id}`}
                  >
                    Access <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="py-24 text-center">
              <p className="text-muted-foreground/40 text-lg">No ideas match your search.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
