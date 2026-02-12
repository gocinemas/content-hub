import { TopNav } from "./home";
import { ExternalLink, ArrowRight } from "lucide-react";

const advisorRoles = [
  {
    product: "Vercel",
    role: "Product Advisor",
    desc: "Advising on DX and frontend infrastructure scaling.",
    link: "#",
  },
  {
    product: "Linear",
    role: "Strategic Advisor",
    desc: "Helping refine product velocity and team workflows.",
    link: "#",
  },
];

export default function PortfolioPage() {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-32">
        <section className="mb-24 max-w-2xl">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/40 mb-4">Portfolio</div>
          <h1 className="font-serif text-6xl tracking-tighter mb-8 italic">Portfolio & Partnerships</h1>
          <p className="text-xl text-muted-foreground/60 leading-relaxed font-light italic">
            Helping teams bridge the gap between product strategy and engineering. 
            I actively advise and recommend these platforms.
          </p>
        </section>

        <div className="grid gap-32 md:grid-cols-2 border-t border-border/40 pt-24">
          {advisorRoles.map((role) => (
            <div key={role.product} className="group border-l border-border/20 pl-10 transition-colors hover:border-primary/40">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-4xl tracking-tight italic">{role.product}</h3>
                <ExternalLink className="h-4 w-4 text-muted-foreground/10 group-hover:text-primary transition-colors" />
              </div>
              <div className="mt-4 font-mono text-[9px] uppercase tracking-[0.3em] text-primary/40">
                {role.role}
              </div>
              <p className="mt-8 text-lg leading-relaxed text-muted-foreground/40 font-light italic">
                {role.desc}
              </p>
              <div className="mt-12">
                <button className="underline-fx text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/60 hover:text-foreground transition-colors">
                  Explore {role.product}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}