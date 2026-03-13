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
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="pt-10 pb-12 md:pt-12 md:pb-16" data-testid="section-intro">
          <h1 className="text-5xl md:text-7xl font-serif tracking-tight mb-4">
            Capabilities.
          </h1>
          <p className="text-xl md:text-2xl text-foreground/60 max-w-3xl font-light leading-relaxed">
            Pragmatic AI services grounded in 25 years of IT delivery expertise. We help organizations move beyond the hype cycle to real business value.
          </p>
        </section>

        <section className="py-8 border-t border-border/40" data-testid="section-services">
          <div className="grid md:grid-cols-2 gap-6">
            {tiers.map((tier, idx) => (
              <div key={idx} className="p-8 rounded-[2rem] border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all group" data-testid={`service-${idx}`}>
                <div className="flex items-center justify-between mb-5">
                  <div className="h-10 w-10 rounded-full border border-foreground/15 flex items-center justify-center font-serif italic text-sm text-foreground/40">
                    {idx + 1}
                  </div>
                  <span className="text-xs font-medium text-foreground/40 uppercase tracking-widest bg-foreground/5 px-3 py-1.5 rounded-full">
                    {tier.timeline}
                  </span>
                </div>
                <h3 className="text-2xl font-serif mb-3 group-hover:text-foreground transition-colors">{tier.title}</h3>
                <p className="text-sm text-foreground/60 leading-relaxed font-light">{tier.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-16" data-testid="section-cta">
          <div className="bg-foreground text-background rounded-[3rem] p-12 md:p-16 text-center max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-serif tracking-tight mb-4">Ready to execute?</h2>
            <p className="text-lg text-background/70 mb-8 max-w-2xl mx-auto font-light leading-relaxed">
              Schedule a strategic consultation to discuss your operational challenges and map out a pragmatic AI approach.
            </p>
            <a href="/onboarding">
              <button className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-background text-foreground rounded-full hover:bg-background/90 transition-all hover:scale-105 font-medium text-sm shadow-xl" data-testid="button-schedule">
                Start Strategy Assessment <ArrowRight className="h-4 w-4" />
              </button>
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
