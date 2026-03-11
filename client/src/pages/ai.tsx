import { TopNav } from "./home";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AIPage() {
  const tiers = [
    {
      title: "AI Primer",
      desc: "Foundation. Learn how AI works and where it fits in your business.",
      timeline: "1 week",
    },
    {
      title: "AI Intermediate",
      desc: "Build your first AI workflows. From prototypes to initial pilots.",
      timeline: "2 weeks",
    },
    {
      title: "AI Advanced",
      desc: "Complex autonomous systems, multi-agent orchestration, reliability patterns.",
      timeline: "3 weeks",
    },
    {
      title: "Development & Testing",
      desc: "Production-hardened builds with evaluation frameworks and safety measures.",
      timeline: "4 weeks",
    },
    {
      title: "Use Cases & User Interviews",
      desc: "Discovery and synthesis of how users interact with AI. Inform your roadmap.",
      timeline: "Ongoing",
    },
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-4xl px-4 py-20">
        <section className="mb-16" data-testid="section-intro">
          <h1 className="font-serif text-5xl sm:text-6xl tracking-tight mb-8">AI Services</h1>
          <p className="text-lg text-muted-foreground/60 leading-relaxed max-w-2xl">
            Tiered consulting from foundations to production. Pick the level that matches where you are.
          </p>
        </section>

        <section className="space-y-6" data-testid="section-services">
          {tiers.map((tier, idx) => (
            <div
              key={idx}
              className="border border-border/40 rounded-lg p-6 hover:bg-muted/5 transition-colors"
              data-testid={`service-${idx}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-serif text-2xl tracking-tight mb-2">{tier.title}</h3>
                  <p className="text-muted-foreground/60">{tier.desc}</p>
                </div>
                <div className="text-sm font-medium text-muted-foreground/60 shrink-0">
                  {tier.timeline}
                </div>
              </div>
              <button className="text-sm font-medium hover:underline text-primary" data-testid={`btn-${idx}`}>
                Learn more →
              </button>
            </div>
          ))}
        </section>

        <section className="mt-16 p-8 bg-muted/50 rounded-lg border border-border/40" data-testid="section-cta">
          <h2 className="font-serif text-2xl tracking-tight mb-4">Ready to start?</h2>
          <p className="text-muted-foreground/60 mb-6">
            Schedule a call to discuss your AI strategy and which tier is right for your team.
          </p>
          <Button size="lg" data-testid="button-schedule">
            Schedule Call <ArrowRight className="h-4 w-4" />
          </Button>
        </section>
      </main>
    </div>
  );
}
