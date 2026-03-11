import { TopNav } from "./home";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AIPage() {
  const tiers = [
    {
      title: "AI Primer",
      desc: "Foundation understanding of AI capabilities and strategy fit for your business.",
      timeline: "1 week",
    },
    {
      title: "AI Intermediate",
      desc: "Build your first AI workflows with hands-on prototyping and pilot programs.",
      timeline: "2–3 weeks",
    },
    {
      title: "AI Advanced",
      desc: "Complex multi-agent systems, autonomous workflows, and reliability patterns.",
      timeline: "3–4 weeks",
    },
    {
      title: "Development & Testing",
      desc: "Production-hardened implementations with safety measures and monitoring.",
      timeline: "4+ weeks",
    },
    {
      title: "User Research & Synthesis",
      desc: "Discover how users interact with AI. Inform roadmap and feature prioritization.",
      timeline: "Ongoing",
    },
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-32 md:py-48" data-testid="section-intro">
          <h1 className="text-6xl md:text-7xl font-light tracking-tight leading-tight mb-8">
            AI Services
          </h1>
          <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl">
            Pick the tier that matches where you are. From foundations to production-ready systems.
          </p>
        </section>

        <section className="space-y-0 border-t border-border/40" data-testid="section-services">
          {tiers.map((tier, idx) => (
            <div key={idx} className="border-b border-border/40 py-12 hover:bg-foreground/2 transition-colors px-8 -mx-8" data-testid={`service-${idx}`}>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
                <div className="flex-1">
                  <h3 className="text-2xl font-light tracking-tight mb-3">{tier.title}</h3>
                  <p className="text-lg text-foreground/60 max-w-2xl">{tier.desc}</p>
                </div>
                <span className="text-sm text-foreground/40 font-light whitespace-nowrap">{tier.timeline}</span>
              </div>
            </div>
          ))}
        </section>

        <section className="py-32 border-t border-border/40" data-testid="section-cta">
          <h2 className="text-4xl font-light tracking-tight mb-6">Ready to start?</h2>
          <p className="text-lg text-foreground/60 mb-12 max-w-xl">
            Schedule a call with us. We'll discuss your goals, timeline, and which tier is the right fit.
          </p>
          <Button size="lg" className="h-12 px-8 rounded-full bg-foreground text-background hover:bg-foreground/90 font-light" data-testid="button-schedule">
            Schedule Call <ArrowRight className="h-4 w-4" />
          </Button>
        </section>
      </main>
    </div>
  );
}
