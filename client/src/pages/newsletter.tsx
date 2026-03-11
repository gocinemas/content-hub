import { TopNav } from "./home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";

export default function NewsletterPage() {
  const issues = [
    {
      week: "February 2026",
      title: "Why AI Fails in SMBs (And How to Fix It)",
      excerpt: "Moving beyond hype-driven prototypes to systems with actual error handling and fallbacks.",
    },
    {
      week: "January 2026",
      title: "ITIL Principles for AI Agents",
      excerpt: "How 25 years of IT service management apply directly to managing autonomous workflows.",
    },
    {
      week: "January 2026",
      title: "The pragmatic guide to RAG",
      excerpt: "Skip the complex multi-agent architectures. Here is what actually works for small teams.",
    },
    {
      week: "December 2025",
      title: "Evaluating AI Vendors",
      excerpt: "An IT veteran's checklist for separating real enterprise capability from vaporware.",
    },
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-16 md:py-24" data-testid="section-header">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Articles
          </h1>
          <p className="text-base text-foreground/70 max-w-2xl">
            Deep dives into AI strategy, implementation, and IT service management.
          </p>
        </section>

        <section className="py-16 border-t border-border/40" data-testid="section-subscribe">
          <h2 className="text-2xl font-medium mb-3">Join our readers</h2>
          <p className="text-sm text-foreground/70 mb-6 max-w-xl">
            Get weekly field reports in your inbox. No spam, just good work.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 max-w-sm">
            <Input type="email" placeholder="you@company.com" className="h-10 rounded-full border-foreground/20 bg-background placeholder:text-foreground/40 text-sm flex-1" data-testid="input-email" />
            <Button className="h-10 px-6 rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium text-sm" data-testid="button-subscribe">
              Subscribe
            </Button>
          </div>
        </section>

        <section className="py-16 border-t border-border/40" data-testid="section-issues">
          <h2 className="text-2xl font-medium mb-8">Recent Issues</h2>
          <div className="space-y-0">
            {issues.map((issue, idx) => (
              <div key={idx} className="border-b border-border/40 py-8 hover:bg-foreground/2 transition-colors px-8 -mx-8" data-testid={`issue-${idx}`}>
                <p className="text-xs text-foreground/50 uppercase tracking-widest mb-2">{issue.week}</p>
                <h3 className="text-lg font-medium mb-2">{issue.title}</h3>
                <p className="text-sm text-foreground/70 max-w-2xl mb-4">{issue.excerpt}</p>
                <button className="inline-flex items-center gap-2 text-xs font-medium text-foreground/70 hover:text-foreground transition-colors">
                  Read <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Floating CTA */}
      <div className="fixed bottom-8 right-8 z-40 flex flex-col gap-2">
        <button
          onClick={() => document.querySelector('input[type="email"]')?.focus()}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-all shadow-lg hover:shadow-xl font-medium text-sm"
          data-testid="button-floating-subscribe"
        >
          Subscribe
        </button>
      </div>
    </div>
  );
}
