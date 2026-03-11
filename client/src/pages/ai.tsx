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
        <section className="py-16 md:py-24" data-testid="section-intro">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
            AI Services
          </h1>
          <p className="text-base text-foreground/70 max-w-2xl">
            Choose the tier that matches where you are—from foundations to production.
          </p>
        </section>

        <section className="space-y-0 border-t border-border/40" data-testid="section-services">
          {tiers.map((tier, idx) => (
            <div key={idx} className="border-b border-border/40 py-8 hover:bg-foreground/2 transition-colors px-8 -mx-8" data-testid={`service-${idx}`}>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="flex-1">
                  <h3 className="text-lg font-medium mb-2">{tier.title}</h3>
                  <p className="text-sm text-foreground/70 max-w-2xl">{tier.desc}</p>
                </div>
                <span className="text-xs text-foreground/50 whitespace-nowrap">{tier.timeline}</span>
              </div>
            </div>
          ))}
        </section>

        <section className="py-16 border-t border-border/40" data-testid="section-cta">
          <h2 className="text-2xl font-medium mb-4">Ready to start?</h2>
          <p className="text-sm text-foreground/70 mb-8 max-w-xl">
            Schedule a call to discuss your goals and find the right tier.
          </p>
          <button onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })} className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-colors font-medium text-sm" data-testid="button-schedule">
            Schedule Call <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      </main>

      {/* Floating CTA */}
      <div className="fixed bottom-8 right-8 z-40 flex flex-col gap-2">
        <button
          onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-all shadow-lg hover:shadow-xl font-medium text-sm"
          data-testid="button-floating-contact"
        >
          Get Started
        </button>
      </div>
    </div>
  );
}
