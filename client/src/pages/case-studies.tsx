import { TopNav } from "./home";
import { useState, useMemo } from "react";

type CaseStudy = {
  id: string;
  title: string;
  sector: string;
  summary: string;
  outcomes: string[];
  year: string;
};

const caseStudies: CaseStudy[] = [
  {
    id: "cs1",
    title: "Support Triage Copilot for Mid-Market SaaS",
    sector: "Technology",
    summary: "Applied ITIL incident management principles to AI routing, reducing first-response time while maintaining strict compliance guardrails.",
    outcomes: ["31% faster response", "Zero compliance breaches", "Seamless handoffs"],
    year: "2025",
  },
  {
    id: "cs2",
    title: "Legacy System to AI-Powered Knowledge Base",
    sector: "Professional Services",
    summary: "Migrated a 10-year-old SharePoint wiki into an intelligent retrieval system. Used traditional change management to ensure 100% user adoption.",
    outcomes: ["2.3x faster discovery", "100% adoption rate", "Legacy sunsetted"],
    year: "2024",
  },
  {
    id: "cs3",
    title: "Invoice Processing Automation",
    sector: "Finance",
    summary: "Replaced fragile RPA bots with a resilient AI-vision workflow, built with enterprise-grade error handling and human-in-the-loop fallback.",
    outcomes: ["60% time saved", "99.9% accuracy", "Predictable maintenance"],
    year: "2025",
  },
];

export default function CaseStudiesPage() {
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const sectors = Array.from(new Set(caseStudies.map((cs) => cs.sector)));

  const filtered = useMemo(() => {
    return selectedSector ? caseStudies.filter((cs) => cs.sector === selectedSector) : caseStudies;
  }, [selectedSector]);

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-24 md:py-32" data-testid="section-header">
          <h1 className="text-5xl md:text-7xl font-light tracking-tight mb-8">
            Case Studies.
          </h1>
          <p className="text-xl md:text-2xl text-foreground/60 max-w-3xl font-light leading-relaxed">
            Real enterprise projects. Measurable business impact. Built for absolute reliability.
          </p>
        </section>

        <div className="flex flex-wrap gap-3 py-10 border-t border-border/40" data-testid="filters">
          <span className="text-xs text-foreground/40 uppercase tracking-widest font-medium self-center mr-4">Filter By Sector</span>
          <button
            onClick={() => setSelectedSector(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedSector === null
                ? "bg-foreground text-background shadow-md"
                : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
            }`}
            data-testid="filter-all"
          >
            All Sectors
          </button>
          {sectors.map((sector) => (
            <button
              key={sector}
              onClick={() => setSelectedSector(selectedSector === sector ? null : sector)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedSector === sector
                  ? "bg-foreground text-background shadow-md"
                  : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
              }`}
              data-testid={`filter-${sector.toLowerCase()}`}
            >
              {sector}
            </button>
          ))}
        </div>

        <div className="grid gap-12 pb-32" data-testid="studies">
          {filtered.map((cs) => (
            <div key={cs.id} className="p-12 rounded-[3rem] border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all group" data-testid={`case-${cs.id}`}>
              <div className="flex flex-col md:flex-row gap-12">
                <div className="md:w-1/3 space-y-6">
                  <span className="inline-block px-4 py-2 bg-foreground/5 rounded-full text-xs font-medium text-foreground/40 uppercase tracking-widest">{cs.sector} • {cs.year}</span>
                  <h3 className="text-3xl font-medium tracking-tight group-hover:text-foreground transition-colors">{cs.title}</h3>
                </div>
                <div className="md:w-2/3">
                  <p className="text-xl text-foreground/60 leading-relaxed mb-12">{cs.summary}</p>
                  
                  <div className="grid sm:grid-cols-3 gap-6 pt-8 border-t border-border/40">
                    {cs.outcomes.map((outcome, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className="h-1 w-8 bg-foreground/20 rounded-full"></div>
                        <div className="text-sm font-medium text-foreground/80">
                          {outcome}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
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
