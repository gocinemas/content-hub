import { TopNav } from "./home";
import { ArrowRight } from "lucide-react";

export default function AIPage() {
  const tiers = [
    {
      title: "AI Primer",
      desc: "Foundation understanding of how AI works and where it fits in your business.",
      duration: "1 week",
    },
    {
      title: "AI Intermediate",
      desc: "Build your first practical AI workflows. From prototypes to initial pilots.",
      duration: "2 weeks",
    },
    {
      title: "AI Advanced",
      desc: "Complex autonomous systems, multi-agent orchestration, and reliability patterns.",
      duration: "3 weeks",
    },
    {
      title: "Development & Testing",
      desc: "Production-hardened builds with evaluation frameworks and safety measures.",
      duration: "4 weeks",
    },
    {
      title: "Use Cases & User Interviews & Synthesis",
      desc: "Discovery and synthesis of how your users interact with AI. Inform product roadmap.",
      duration: "Ongoing",
    },
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-32">
        <section className="mb-32 max-w-2xl">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/40 mb-4">Services</div>
          <h1 className="font-serif text-6xl tracking-tighter mb-8 italic">AI Consultancy</h1>
          <p className="text-xl text-muted-foreground/40 leading-relaxed font-light italic">
            From foundations to production. We build AI systems that ship, scale, and create measurable outcomes.
          </p>
        </section>

        <section className="border-t border-border/40 pt-24">
          <div className="space-y-px">
            {tiers.map((tier, idx) => (
              <div
                key={idx}
                className="group flex flex-col gap-6 py-16 border-b border-border/40 transition-colors hover:bg-muted/5 px-6 md:flex-row md:items-start md:justify-between md:px-12"
              >
                <div className="flex-1">
                  <h3 className="font-serif text-3xl tracking-tight mb-4 italic group-hover:text-primary transition-colors">
                    {tier.title}
                  </h3>
                  <p className="text-lg leading-relaxed text-muted-foreground/40 font-light">
                    {tier.desc}
                  </p>
                </div>
                <div className="flex flex-col items-start gap-8 md:items-end md:shrink-0">
                  <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/40">
                    {tier.duration}
                  </div>
                  <button className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/60 hover:text-foreground transition-colors">
                    Learn more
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