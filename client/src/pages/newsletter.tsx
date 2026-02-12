import { TopNav } from "./home";

export default function NewsletterPage() {
  const currentIssue = {
    week: "Week 06, 2026",
    title: "The Case for Cognitive Infrastructure",
    blurb: "Moving beyond simple RAG toward systems that plan, execute, and verify.",
    tags: ["AI", "Architecture", "Future"]
  };

  const archives = [
    { week: "Week 05, 2026", title: "Autonomous Research Agents", tags: ["Agents", "Automation"] },
    { week: "Week 04, 2026", title: "Minimalist Agency OS", tags: ["Agency", "Ops"] },
    { week: "Week 03, 2026", title: "Reliable AI Workflows", tags: ["Reliability", "Workflow"] },
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-32">
        {/* Latest Issue Section */}
        <section className="mb-48">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary/40 mb-4">Latest Report</div>
          <h1 className="font-serif text-6xl tracking-tighter mb-8 italic">{currentIssue.title}</h1>
          <div className="flex items-center gap-6 mb-12">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/30">{currentIssue.week}</span>
            <div className="flex gap-4">
              {currentIssue.tags.map(t => (
                <span key={t} className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground/10">{t}</span>
              ))}
            </div>
          </div>
          <p className="text-2xl text-muted-foreground/40 max-w-3xl mb-16 leading-relaxed font-light italic">
            {currentIssue.blurb}
          </p>
          <div className="flex items-center gap-12">
            <button className="underline-fx text-xs font-medium uppercase tracking-[0.3em] text-foreground/80">Read Full Issue</button>
            <button className="text-[10px] font-medium uppercase tracking-[0.3em] text-muted-foreground/20 hover:text-foreground transition-colors">Chat with Context</button>
          </div>
        </section>

        {/* Subscribe Section */}
        <div className="flex flex-col gap-10 sm:flex-row sm:items-center sm:justify-between border-y border-border/40 py-16 mb-48">
          <div>
            <h3 className="font-serif text-3xl mb-4 italic tracking-tight">Join the field reports</h3>
            <p className="text-muted-foreground/40 font-light italic">Weekly insights on AI, strategy, and engineering.</p>
          </div>
          <div className="flex w-full sm:w-auto gap-6">
            <input
              type="email"
              placeholder="email@example.com"
              className="h-12 w-full sm:w-80 rounded-none border-b border-border/40 bg-transparent px-0 text-base outline-none transition-colors focus:border-primary placeholder:text-muted-foreground/20"
            />
            <button className="underline-fx text-xs font-medium uppercase tracking-[0.3em] text-foreground/80">Subscribe</button>
          </div>
        </div>

        {/* Archives Section */}
        <section>
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/20 mb-12">Browse Archives</div>
          <div className="space-y-px border-t border-border/40">
            {archives.map((it, idx) => (
              <div
                key={idx}
                className="group flex flex-col gap-6 py-12 transition-colors hover:bg-muted/10 md:flex-row md:items-start md:gap-32 md:px-12 border-b border-border/40"
              >
                <div className="shrink-0 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/20 md:w-40 md:pt-2">
                  {it.week}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline gap-6">
                    <h3 className="font-serif text-2xl group-hover:text-primary transition-colors italic">
                      {it.title}
                    </h3>
                    <div className="flex gap-4">
                      {it.tags.map((t) => (
                        <span key={t} className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground/10">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-8">
                    <button className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/60 hover:text-foreground transition-colors">
                      View Archive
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