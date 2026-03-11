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
    outcomes: ["↓31% first response time", "↓18% backlog", "↑Consistency"],
    year: "2025",
  },
  {
    id: "cs2",
    title: "Knowledge Base Search Refresh",
    sector: "Healthcare",
    summary: "Rebuilt internal search and content taxonomy for faster retrieval and better onboarding.",
    outcomes: ["↑2.3x article find-rate", "↓19% duplicated tickets"],
    year: "2024",
  },
  {
    id: "cs3",
    title: "Proposal → SOW Generator",
    sector: "Professional Services",
    summary: "A structured drafting system that turns calls into a scoped plan with clear assumptions.",
    outcomes: ["↓Hours per proposal", "↑Scope clarity"],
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
      <main className="mx-auto max-w-4xl px-4 py-20">
        <section className="mb-12" data-testid="section-header">
          <h1 className="font-serif text-5xl sm:text-6xl tracking-tight mb-8">Case Studies</h1>
          <p className="text-lg text-muted-foreground/60 leading-relaxed">
            Real projects. Measurable outcomes. Built for teams that care about reliability.
          </p>
        </section>

        <div className="flex flex-wrap gap-2 mb-12 pb-6 border-b border-border/40" data-testid="filters">
          <button
            onClick={() => setSelectedSector(null)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              selectedSector === null
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 hover:bg-muted/70"
            }`}
            data-testid="filter-all"
          >
            All
          </button>
          {sectors.map((sector) => (
            <button
              key={sector}
              onClick={() => setSelectedSector(selectedSector === sector ? null : sector)}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                selectedSector === sector
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 hover:bg-muted/70"
              }`}
              data-testid={`filter-${sector.toLowerCase()}`}
            >
              {sector}
            </button>
          ))}
        </div>

        <div className="space-y-12" data-testid="studies">
          {filtered.map((cs) => (
            <div key={cs.id} className="border-b border-border/40 pb-12 last:border-b-0" data-testid={`case-${cs.id}`}>
              <div className="flex items-start justify-between mb-4 gap-4">
                <div>
                  <h3 className="font-serif text-2xl tracking-tight mb-2">{cs.title}</h3>
                  <p className="text-sm text-muted-foreground/60">{cs.sector} • {cs.year}</p>
                </div>
              </div>
              <p className="text-muted-foreground/60 mb-6 max-w-2xl">{cs.summary}</p>
              <div className="grid sm:grid-cols-3 gap-4 mb-6">
                {cs.outcomes.map((outcome, idx) => (
                  <div key={idx} className="text-sm font-medium text-primary">
                    {outcome}
                  </div>
                ))}
              </div>
              <button className="text-sm font-medium hover:underline">Read full case study →</button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
