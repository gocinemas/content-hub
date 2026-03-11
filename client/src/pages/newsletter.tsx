import { TopNav } from "./home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, ChevronRight } from "lucide-react";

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
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/50">
      <TopNav />
      <main className="mx-auto max-w-7xl px-6 py-24">
        <section className="mb-16" data-testid="section-header">
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Newsletter
          </h1>
          <p className="text-lg text-muted-foreground/80 leading-relaxed max-w-2xl">
            Weekly field reports on AI, strategy, and engineering lessons learned.
          </p>
        </section>

        <section className="mb-20 p-8 sm:p-12 rounded-2xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20" data-testid="section-subscribe">
          <h2 className="text-2xl font-bold mb-4">Join 2,000+ readers</h2>
          <p className="text-muted-foreground/80 mb-6 max-w-xl">
            Get weekly insights directly in your inbox. No spam, just good work.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md">
            <Input type="email" placeholder="you@company.com" className="h-12 rounded-lg flex-1" data-testid="input-email" />
            <Button className="h-12 px-8 bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-lg hover:shadow-blue-500/20" data-testid="button-subscribe">
              Subscribe
            </Button>
          </div>
        </section>

        <section data-testid="section-issues">
          <h2 className="text-3xl font-bold mb-12">Recent Issues</h2>
          <div className="space-y-6">
            {issues.map((issue, idx) => (
              <div key={idx} className="group relative overflow-hidden rounded-xl border bg-card hover:border-blue-500/50 transition-all duration-300 p-6 sm:p-8" data-testid={`issue-${idx}`}>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition-all" />
                <div className="relative">
                  <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider mb-2">{issue.week}</p>
                  <h3 className="text-2xl font-bold mb-3 group-hover:text-blue-500 transition-colors">{issue.title}</h3>
                  <p className="text-muted-foreground/80 mb-6">{issue.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      {issue.tags.map((tag) => (
                        <span key={tag} className="text-xs font-medium px-3 py-1 rounded-full bg-muted/50 text-muted-foreground/80">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button className="inline-flex items-center gap-1 text-sm font-semibold text-blue-500 group-hover:text-blue-600 transition-colors">
                      Read <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
