import { useState, useMemo } from "react";
import { TopNav } from "./home";
import { ArrowRight } from "lucide-react";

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
    summary:
      "Reduced first-response time by routing and drafting replies with human-in-the-loop review.",
    outcomes: ["↓31% first response time", "↓18% backlog", "↑Consistency"],
    year: "2025",
  },
  {
    id: "cs2",
    title: "Knowledge Base Search Refresh",
    sector: "Healthcare",
    summary:
      "Rebuilt internal search and content taxonomy for faster retrieval and better onboarding.",
    outcomes: ["↑2.3x article find-rate", "↓19% duplicated tickets"],
    year: "2024",
  },
  {
    id: "cs3",
    title: "Proposal → SOW Generator",
    sector: "Professional Services",
    summary:
      "A structured drafting system that turns calls into a scoped plan with clear assumptions.",
    outcomes: ["↓Hours per proposal", "↑Scope clarity"],
    year: "2025",
  },
];

export default function CaseStudiesPage() {
  const [selectedSector, setSelectedSector] = useState<string | null>(null);

  const sectors = Array.from(new Set(caseStudies.map(cs => cs.sector)));

  const filtered = useMemo(() => {
    return selectedSector
      ? caseStudies.filter(cs => cs.sector === selectedSector)
      : caseStudies;
  }, [selectedSector]);

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-32">
        <section className="mb-16 max-w-2xl">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/40 mb-4">Work</div>
          <h1 className="font-serif text-6xl tracking-tighter mb-8 italic">Case Studies</h1>
          <p className="text-xl text-muted-foreground/40 leading-relaxed font-light italic">
            Real projects. Measurable outcomes. Built for teams that care about reliability.
          </p>
        </section>

        <div className="border-t border-border/40 pt-12 mb-12">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedSector(null)}
              className={`px-4 py-2 rounded-full text-sm transition-colors border ${
                selectedSector === null
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent text-muted-foreground border-border/40 hover:border-primary/40"
              }`}
              data-testid="filter-all"
            >
              All sectors
            </button>
            {sectors.map(sector => (
              <button
                key={sector}
                onClick={() => setSelectedSector(selectedSector === sector ? null : sector)}
                className={`px-4 py-2 rounded-full text-sm transition-colors border ${
                  selectedSector === sector
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent text-muted-foreground border-border/40 hover:border-primary/40"
                }`}
                data-testid={`filter-sector-${sector.toLowerCase()}`}
              >
                {sector}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-px border-t border-border/40">
          {filtered.map((cs) => (
            <div
              key={cs.id}
              className="group flex flex-col gap-8 py-16 border-b border-border/40 transition-colors hover:bg-muted/5 px-6 md:px-12"
              data-testid={`case-study-${cs.id}`}
            >
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <h3 className="font-serif text-4xl tracking-tight mb-4 italic group-hover:text-primary transition-colors">
                    {cs.title}
                  </h3>
                  <p className="text-lg leading-relaxed text-muted-foreground/40 font-light max-w-2xl mb-6">
                    {cs.summary}
                  </p>
                  <div className="flex items-center gap-8">
                    <div className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground/40">
                      {cs.year} • {cs.sector}
                    </div>
                    <button className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/60 hover:text-foreground transition-colors">
                      Read case study
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {cs.outcomes.map((outcome, idx) => (
                  <div key={idx} className="border-l border-primary/20 pl-4">
                    <p className="text-base font-medium text-primary">{outcome}</p>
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
