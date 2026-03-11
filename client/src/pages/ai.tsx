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
        <section className="py-24 md:py-32" data-testid="section-intro">
          <h1 className="text-5xl md:text-7xl font-serif tracking-tight mb-8">
            Capabilities.
          </h1>
          <p className="text-xl md:text-2xl text-foreground/60 max-w-3xl font-light leading-relaxed">
            Pragmatic AI services grounded in 25 years of IT delivery expertise. We help organizations move beyond the hype cycle to real business value.
          </p>
        </section>

        <section className="py-12 border-t border-border/40" data-testid="section-services">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12">
            {tiers.map((tier, idx) => (
              <div key={idx} className="p-10 rounded-[2rem] border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all group" data-testid={`service-${idx}`}>
                <div className="flex items-center justify-between mb-8">
                  <div className="h-12 w-12 rounded-full border border-foreground/20 flex items-center justify-center font-serif italic text-lg text-foreground/60">
                    {idx + 1}
                  </div>
                  <span className="text-xs font-medium text-foreground/40 uppercase tracking-widest bg-foreground/5 px-4 py-2 rounded-full">
                    {tier.timeline}
                  </span>
                </div>
                <h3 className="text-3xl font-serif mb-4 group-hover:text-foreground transition-colors">{tier.title}</h3>
                <p className="text-base text-foreground/60 leading-relaxed font-light">{tier.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-32" data-testid="section-cta">
          <div className="bg-foreground text-background rounded-[3rem] p-16 text-center max-w-4xl mx-auto shadow-2xl shadow-foreground/5">
            <h2 className="text-4xl md:text-6xl font-serif tracking-tight mb-8">Ready to execute?</h2>
            <p className="text-xl text-background/70 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
              Schedule a strategic consultation to discuss your operational challenges and map out a pragmatic AI approach.
            </p>
            <button onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })} className="inline-flex items-center justify-center gap-2 px-10 py-5 bg-background text-foreground rounded-full hover:bg-background/90 transition-all hover:scale-105 font-medium text-base shadow-xl" data-testid="button-schedule">
              Book Consultation <ArrowRight className="h-5 w-5" />
            </button>
          </div>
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
