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
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-16 md:py-24" data-testid="section-header">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Case Studies
          </h1>
          <p className="text-base text-foreground/70 max-w-2xl">
            Real projects. Measurable impact. Built for reliability.
          </p>
        </section>

        <div className="flex flex-wrap gap-2 py-6 border-t border-b border-border/40 mb-8" data-testid="filters">
          <button
            onClick={() => setSelectedSector(null)}
            className={`px-3 py-2 rounded-full text-xs font-medium transition-colors ${
              selectedSector === null
                ? "bg-foreground text-background"
                : "text-foreground/60 hover:text-foreground border border-foreground/20"
            }`}
            data-testid="filter-all"
          >
            All
          </button>
          {sectors.map((sector) => (
            <button
              key={sector}
              onClick={() => setSelectedSector(selectedSector === sector ? null : sector)}
              className={`px-3 py-2 rounded-full text-xs font-medium transition-colors ${
                selectedSector === sector
                  ? "bg-foreground text-background"
                  : "text-foreground/60 hover:text-foreground border border-foreground/20"
              }`}
              data-testid={`filter-${sector.toLowerCase()}`}
            >
              {sector}
            </button>
          ))}
        </div>

        <div className="space-y-0" data-testid="studies">
          {filtered.map((cs) => (
            <div key={cs.id} className="border-b border-border/40 py-8 hover:bg-foreground/2 transition-colors px-8 -mx-8" data-testid={`case-${cs.id}`}>
              <p className="text-xs text-foreground/50 uppercase tracking-widest mb-2">{cs.sector} • {cs.year}</p>
              <h3 className="text-lg font-medium mb-2">{cs.title}</h3>
              <p className="text-sm text-foreground/70 max-w-2xl mb-4">{cs.summary}</p>
              <div className="grid sm:grid-cols-3 gap-6">
                {cs.outcomes.map((outcome, idx) => (
                  <div key={idx} className="text-xs text-foreground/70">
                    {outcome}
                  </div>
                ))}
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
