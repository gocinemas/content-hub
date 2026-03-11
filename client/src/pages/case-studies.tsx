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
    title: "Support Triage Copilot",
    sector: "SaaS",
    summary: "Reduced first-response time by routing and drafting replies with human-in-the-loop review.",
    outcomes: ["31% faster response", "18% backlog reduction", "Improved consistency"],
    year: "2025",
  },
  {
    id: "cs2",
    title: "Knowledge Base Search Refresh",
    sector: "Healthcare",
    summary: "Rebuilt internal search and content taxonomy for faster retrieval and better onboarding.",
    outcomes: ["2.3x faster discovery", "19% fewer duplicate tickets", "Better UX"],
    year: "2024",
  },
  {
    id: "cs3",
    title: "Proposal → SOW Generator",
    sector: "Professional Services",
    summary: "A structured drafting system that turns calls into a scoped plan with clear assumptions.",
    outcomes: ["60% time saved", "Clearer scope", "Faster close"],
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
        <section className="py-32 md:py-48" data-testid="section-header">
          <h1 className="text-6xl md:text-7xl font-light tracking-tight leading-tight mb-8">
            Case Studies
          </h1>
          <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl">
            Real projects. Measurable impact. Built for teams that care about reliability.
          </p>
        </section>

        <div className="flex flex-wrap gap-4 py-8 border-t border-b border-border/40 mb-12" data-testid="filters">
          <button
            onClick={() => setSelectedSector(null)}
            className={`px-4 py-2 rounded-full text-sm font-light transition-colors ${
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
              className={`px-4 py-2 rounded-full text-sm font-light transition-colors ${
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
            <div key={cs.id} className="border-b border-border/40 py-12 hover:bg-foreground/2 transition-colors px-8 -mx-8" data-testid={`case-${cs.id}`}>
              <p className="text-xs text-foreground/40 uppercase tracking-widest mb-3">{cs.sector} • {cs.year}</p>
              <h3 className="text-3xl font-light tracking-tight mb-4">{cs.title}</h3>
              <p className="text-lg text-foreground/60 max-w-2xl mb-8">{cs.summary}</p>
              <div className="grid sm:grid-cols-3 gap-8">
                {cs.outcomes.map((outcome, idx) => (
                  <div key={idx} className="text-sm text-foreground/60 font-light">
                    {outcome}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
