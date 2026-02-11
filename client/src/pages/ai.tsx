import { TopNav } from "./home";
import { ArrowRight, Zap } from "lucide-react";

export default function AIPage() {
  const services = [
    {
      title: "AI Strategy Sprint",
      desc: "A 2-week intensive to map your AI opportunities and build a roadmap.",
      features: ["Workflow Audit", "Model Selection", "MVP Architecture"]
    },
    {
      title: "Custom Agent Build",
      desc: "Production-ready autonomous agents for research, sales, or ops.",
      features: ["Tool Use", "Memory Systems", "Human-in-loop"]
    }
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-32">
        {/* AI Primer Section */}
        <section className="mb-48 max-w-2xl">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary/40 mb-4">Foundation</div>
          <h1 className="font-serif text-6xl tracking-tighter mb-8 italic">AI Primer</h1>
          <p className="text-xl text-muted-foreground/40 leading-relaxed font-light italic mb-12">
            AI is no longer about "chat." It's about building cognitive infrastructure. 
            We focus on reliability, agency, and verifiable outcomes.
          </p>
          <div className="grid gap-12">
            <div className="border-l border-primary/20 pl-10 py-2">
              <h3 className="font-serif text-3xl mb-4 tracking-tight italic">Retrieval vs. Reasoning</h3>
              <p className="text-muted-foreground/40 text-base leading-relaxed font-light">
                Most teams stop at RAG. We build for reasoning—allowing models to plan, execute, and verify their own work.
              </p>
            </div>
            <div className="border-l border-primary/20 pl-10 py-2">
              <h3 className="font-serif text-3xl mb-4 tracking-tight italic">Autonomous Workflows</h3>
              <p className="text-muted-foreground/40 text-base leading-relaxed font-light">
                We design systems that don't just wait for prompts, but proactively monitor and respond to business events.
              </p>
            </div>
          </div>
        </section>

        {/* AI Services Section */}
        <section>
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/20 mb-4">Offerings</div>
          <h2 className="font-serif text-6xl tracking-tighter mb-24 italic">AI Services</h2>
          <div className="grid gap-32 lg:grid-cols-2">
            {services.map((s, i) => (
              <div key={i} className="group border-l border-border/20 pl-10 transition-colors hover:border-primary/40">
                <h3 className="font-serif text-4xl tracking-tight mb-8 italic">{s.title}</h3>
                <p className="text-xl leading-relaxed text-muted-foreground/40 font-light mb-12 italic">
                  {s.desc}
                </p>
                <ul className="space-y-6 mb-16">
                  {s.features.map((f, fi) => (
                    <li key={fi} className="flex items-center gap-6 text-base text-muted-foreground/60 font-light">
                      <Zap className="h-4 w-4 text-primary/20" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/80">
                  Book Sprint
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}