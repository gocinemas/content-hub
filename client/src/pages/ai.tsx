import { TopNav } from "./home";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AIPage() {
  const tiers = [
    {
      title: "AI Primer",
      desc: "Foundation understanding of AI capabilities and strategy fit for your business.",
      timeline: "1 week",
      features: ["Landscape overview", "Opportunity audit", "Quick roadmap"],
    },
    {
      title: "AI Intermediate",
      desc: "Build your first AI workflows with hands-on prototyping and pilot programs.",
      timeline: "2-3 weeks",
      features: ["Prototype builds", "Testing framework", "Team training"],
    },
    {
      title: "AI Advanced",
      desc: "Complex multi-agent systems, autonomous workflows, and reliability patterns.",
      timeline: "3-4 weeks",
      features: ["Architecture design", "Agent orchestration", "Evaluation suite"],
    },
    {
      title: "Development & Testing",
      desc: "Production-hardened implementations with safety measures and monitoring.",
      timeline: "4+ weeks",
      features: ["Full build-out", "Safety testing", "Deployment support"],
    },
    {
      title: "User Research & Synthesis",
      desc: "Discover how users interact with AI. Inform roadmap and feature prioritization.",
      timeline: "Ongoing",
      features: ["User interviews", "Synthesis reports", "Recommendations"],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/50">
      <TopNav />
      <main className="mx-auto max-w-7xl px-6 py-24">
        <section className="mb-20" data-testid="section-intro">
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            AI Services
          </h1>
          <p className="text-lg text-muted-foreground/80 leading-relaxed max-w-2xl">
            Pick the tier that matches where you are. From foundations to production-ready systems.
          </p>
        </section>

        <section className="space-y-6" data-testid="section-services">
          {tiers.map((tier, idx) => (
            <div key={idx} className="group relative overflow-hidden rounded-xl border bg-card hover:border-blue-500/50 transition-all duration-300 p-8" data-testid={`service-${idx}`}>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition-all" />
              <div className="relative">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold mb-2 group-hover:text-blue-500 transition-colors">{tier.title}</h3>
                    <p className="text-muted-foreground">{tier.desc}</p>
                  </div>
                  <span className="text-sm font-semibold text-blue-500 whitespace-nowrap ml-4">{tier.timeline}</span>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-border/30">
                  {tier.features.map((feature, fi) => (
                    <div key={fi} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-20 p-8 sm:p-12 rounded-2xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20" data-testid="section-cta">
          <h2 className="text-3xl font-bold mb-4">Ready to start?</h2>
          <p className="text-muted-foreground/80 mb-8 max-w-xl">
            Schedule a 30-min call with us. We'll discuss your goals, timeline, and which tier is the right fit.
          </p>
          <Button size="lg" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-lg hover:shadow-blue-500/20" data-testid="button-schedule">
            Schedule Call <ArrowRight className="h-4 w-4" />
          </Button>
        </section>
      </main>
    </div>
  );
}
