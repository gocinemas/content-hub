import { TopNav } from "./home";
import { useState, useMemo } from "react";
import { Check } from "lucide-react";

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
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/50">
      <TopNav />
      <main className="mx-auto max-w-7xl px-6 py-24">
        <section className="mb-16" data-testid="section-header">
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Case Studies
          </h1>
          <p className="text-lg text-muted-foreground/80 leading-relaxed max-w-2xl">
            Real projects. Measurable impact. Built for teams that care about reliability.
          </p>
        </section>

        <div className="flex flex-wrap gap-3 mb-12 pb-8 border-b border-border/30" data-testid="filters">
          <button
            onClick={() => setSelectedSector(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedSector === null
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/20"
                : "bg-muted/50 text-foreground hover:bg-muted/70"
            }`}
            data-testid="filter-all"
          >
            All
          </button>
          {sectors.map((sector) => (
            <button
              key={sector}
              onClick={() => setSelectedSector(selectedSector === sector ? null : sector)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedSector === sector
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/20"
                  : "bg-muted/50 text-foreground hover:bg-muted/70"
              }`}
              data-testid={`filter-${sector.toLowerCase()}`}
            >
              {sector}
            </button>
          ))}
        </div>

        <div className="space-y-8" data-testid="studies">
          {filtered.map((cs) => (
            <div key={cs.id} className="group relative overflow-hidden rounded-xl border bg-card hover:border-blue-500/50 transition-all duration-300 p-8" data-testid={`case-${cs.id}`}>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition-all" />
              <div className="relative">
                <div className="mb-6">
                  <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider mb-2">{cs.sector} • {cs.year}</p>
                  <h3 className="text-3xl font-bold mb-3 group-hover:text-blue-500 transition-colors">{cs.title}</h3>
                  <p className="text-muted-foreground/80 max-w-2xl text-lg">{cs.summary}</p>
                </div>
                <div className="grid sm:grid-cols-3 gap-4 pt-6 border-t border-border/30">
                  {cs.outcomes.map((outcome, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-green-500 shrink-0" />
                      <span className="font-medium text-sm">{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
