import { TopNav } from "./home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";

export default function NewsletterPage() {
  const issues = [
    {
      week: "Week 06, 2026",
      title: "The Case for Cognitive Infrastructure",
      excerpt: "Moving beyond simple RAG toward systems that plan, execute, and verify.",
      tags: ["AI", "Architecture"],
    },
    {
      week: "Week 05, 2026",
      title: "Autonomous Research Agents",
      excerpt: "Tools that browse the web and synthesize deep-dive reports on any niche.",
      tags: ["Agents", "Automation"],
    },
    {
      week: "Week 04, 2026",
      title: "Minimalist Agency OS",
      excerpt: "A lean stack for solo founders to manage multiple high-ticket clients.",
      tags: ["Agency", "Ops"],
    },
    {
      week: "Week 03, 2026",
      title: "Reliable AI Workflows",
      excerpt: "Patterns for building systems that consistently ship and don't break.",
      tags: ["Reliability", "Design"],
    },
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-4xl px-4 py-20">
        <section className="mb-16" data-testid="section-header">
          <h1 className="font-serif text-5xl sm:text-6xl tracking-tight mb-8">Newsletter</h1>
          <p className="text-lg text-muted-foreground/60 leading-relaxed">
            Weekly field reports on AI, strategy, and engineering lessons learned.
          </p>
        </section>

        <section className="mb-16 p-8 bg-muted/50 rounded-lg border border-border/40" data-testid="section-subscribe">
          <h2 className="font-serif text-2xl tracking-tight mb-4">Join 2,000+ readers</h2>
          <p className="text-muted-foreground/60 mb-6">
            Get weekly insights directly in your inbox. No spam, just good work.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              type="email"
              placeholder="you@company.com"
              className="flex-1 h-12"
              data-testid="input-email"
            />
            <Button className="h-12" data-testid="button-subscribe">
              Subscribe
            </Button>
          </div>
        </section>

        <section data-testid="section-issues">
          <h2 className="font-serif text-2xl tracking-tight mb-8">Recent Issues</h2>
          <div className="space-y-8">
            {issues.map((issue, idx) => (
              <div key={idx} className="border-b border-border/40 pb-8 last:border-b-0">
                <p className="text-xs text-muted-foreground/40 uppercase tracking-wider mb-2">{issue.week}</p>
                <h3 className="font-serif text-2xl tracking-tight mb-3">{issue.title}</h3>
                <p className="text-muted-foreground/60 mb-4">{issue.excerpt}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    {issue.tags.map((tag) => (
                      <span key={tag} className="text-xs bg-muted/50 px-2 py-1 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button className="text-sm font-medium hover:underline text-primary">
                    Read →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
