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
    },
    {
      week: "Week 05, 2026",
      title: "Autonomous Research Agents",
      excerpt: "Tools that browse the web and synthesize deep-dive reports on any niche.",
    },
    {
      week: "Week 04, 2026",
      title: "Minimalist Agency OS",
      excerpt: "A lean stack for solo founders to manage multiple high-ticket clients.",
    },
    {
      week: "Week 03, 2026",
      title: "Reliable AI Workflows",
      excerpt: "Patterns for building systems that consistently ship and don't break.",
    },
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-32 md:py-48" data-testid="section-header">
          <h1 className="text-6xl md:text-7xl font-light tracking-tight leading-tight mb-8">
            Newsletter
          </h1>
          <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl">
            Weekly field reports on AI, strategy, and engineering lessons learned.
          </p>
        </section>

        <section className="py-32 border-t border-border/40" data-testid="section-subscribe">
          <h2 className="text-4xl font-light tracking-tight mb-4">Join 2,000+ readers</h2>
          <p className="text-lg text-foreground/60 mb-12 max-w-xl">
            Get weekly insights directly in your inbox. No spam, just good work.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md">
            <Input type="email" placeholder="you@company.com" className="h-12 rounded-full border-foreground/20 bg-background placeholder:text-foreground/40 font-light flex-1" data-testid="input-email" />
            <Button className="h-12 px-8 rounded-full bg-foreground text-background hover:bg-foreground/90 font-light" data-testid="button-subscribe">
              Subscribe
            </Button>
          </div>
        </section>

        <section className="py-32 border-t border-border/40" data-testid="section-issues">
          <h2 className="text-4xl font-light tracking-tight mb-16">Recent Issues</h2>
          <div className="space-y-0">
            {issues.map((issue, idx) => (
              <div key={idx} className="border-b border-border/40 py-12 hover:bg-foreground/2 transition-colors px-8 -mx-8" data-testid={`issue-${idx}`}>
                <p className="text-xs text-foreground/40 uppercase tracking-widest mb-3">{issue.week}</p>
                <h3 className="text-3xl font-light tracking-tight mb-4">{issue.title}</h3>
                <p className="text-lg text-foreground/60 max-w-2xl mb-6">{issue.excerpt}</p>
                <button className="inline-flex items-center gap-2 text-sm text-foreground/60 hover:text-foreground transition-colors font-light">
                  Read <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
