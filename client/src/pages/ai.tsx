import { TopNav } from "./home";
import { ArrowRight } from "lucide-react";

export default function AIPage() {
  const tiers = [
    {
      title: "AI Basics & Primer",
      desc: "Foundational education on AI capabilities, designed specifically to bring SMB leadership up to speed.",
      timeline: "1 week",
    },
    {
      title: "User Research & Synthesis",
      desc: "Deep dive into your current operations to discover exactly how your team works and where AI can actually help.",
      timeline: "2 weeks",
    },
    {
      title: "Use Case Discovery",
      desc: "Mapping out high-ROI AI opportunities in your business and building a pragmatic roadmap.",
      timeline: "2 weeks",
    },
    {
      title: "Project & Program Management",
      desc: "Bringing 25 years of IT delivery experience to manage your AI transformation safely and predictably.",
      timeline: "Ongoing",
    },
    {
      title: "AI Development",
      desc: "Custom building the tools, workflows, and integrations defined in the roadmap.",
      timeline: "4-8 weeks",
    },
    {
      title: "Testing & Validation",
      desc: "Rigorous enterprise-grade testing of AI systems to ensure they are reliable, secure, and production-ready.",
      timeline: "Ongoing",
    },
  ];

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-16 md:py-24" data-testid="section-intro">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Services for SMBs
          </h1>
          <p className="text-base text-foreground/70 max-w-2xl">
            Pragmatic AI services grounded in 25 years of IT delivery expertise. We help small and medium businesses adopt AI safely.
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
          <h2 className="text-2xl font-medium mb-4">Ready to transform your business?</h2>
          <p className="text-sm text-foreground/70 mb-8 max-w-xl">
            Schedule a call to discuss your goals and how our IT wisdom can guide your AI journey.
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
