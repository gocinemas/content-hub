import { useState } from "react";
import { TopNav } from "./home";
import { Plus, Link as LinkIcon, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ArtifactsPage() {
  const [showUpload, setShowUpload] = useState(false);
  const [links, setLinks] = useState([
    { id: 1, title: "Vercel Documentation", url: "https://vercel.com/docs", kind: "External", tag: "ops" },
    { id: 2, title: "Tailwind CSS Ref", url: "https://tailwindcss.com", kind: "External", tag: "design" },
  ]);

  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;
    
    const newLink = {
      id: Date.now(),
      title: newTitle,
      url: newUrl,
      kind: "External",
      tag: "link"
    };
    
    setLinks([newLink, ...links]);
    setNewTitle("");
    setNewUrl("");
    setShowUpload(false);
  };

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h1 className="font-serif text-4xl tracking-tight sm:text-6xl mb-4">Artifacts</h1>
            <p className="text-xl text-muted-foreground max-w-2xl">
              A library of documents, templates, and curated links.
            </p>
          </div>
          <Button onClick={() => setShowUpload(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Add Link
          </Button>
        </div>

        {showUpload && (
          <div className="mb-12 rounded-2xl border bg-muted/30 p-8 relative">
            <button 
              onClick={() => setShowUpload(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-serif text-2xl mb-6">Upload New Link</h3>
            <form onSubmit={handleAddLink} className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Title</label>
                <Input 
                  placeholder="Artifact title" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">URL</label>
                <Input 
                  placeholder="https://..." 
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                />
              </div>
              <div className="md:col-span-2">
                <Button type="submit">Save Artifact</Button>
              </div>
            </form>
          </div>
        )}

        <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2 border-t pt-12">
          {links.map((link) => (
            <div key={link.id} className="group flex items-start gap-6 border-l border-border/40 pl-6 transition-colors hover:border-primary">
              <div className="flex-1">
                <div className="flex items-center justify-between gap-4">
                  <h4 className="font-serif text-lg tracking-tight group-hover:text-primary transition-colors">
                    {link.title}
                  </h4>
                  <LinkIcon className="h-3.5 w-3.5 text-muted-foreground/20 group-hover:text-primary transition-colors" />
                </div>
                <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/50">
                  {link.kind} • {link.tag}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground/80">
                  {link.url}
                </p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}