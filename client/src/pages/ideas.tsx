import { TopNav } from "./home";
import { Lightbulb, Bell, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const ideas = [
  {
    id: 1,
    title: "AI-First Design Systems",
    desc: "A framework for building components that adapt based on LLM outputs.",
    status: "Exploring",
    subscribers: 142
  },
  {
    id: 2,
    title: "Autonomous Research Agents",
    desc: "Tools that browse the web and synthesize deep-dive reports on any niche.",
    status: "Building",
    subscribers: 89
  },
  {
    id: 3,
    title: "Minimalist Agency OS",
    desc: "A lean stack for solo founders to manage multiple high-ticket clients.",
    status: "Planned",
    subscribers: 215
  }
];

const industries = ["All", "Fintech", "Health", "SaaS", "E-commerce"];

const ideasList = [
  {
    id: 1,
    title: "AI-First Design Systems",
    desc: "A framework for building components that adapt based on LLM outputs.",
    status: "Exploring",
    subscribers: 142,
    industry: "SaaS"
  },
  {
    id: 2,
    title: "Autonomous Research Agents",
    desc: "Tools that browse the web and synthesize deep-dive reports on any niche.",
    status: "Building",
    subscribers: 89,
    industry: "Health"
  },
  {
    id: 3,
    title: "Minimalist Agency OS",
    desc: "A lean stack for solo founders to manage multiple high-ticket clients.",
    status: "Planned",
    subscribers: 215,
    industry: "SaaS"
  },
  {
    id: 4,
    title: "Fraud Detection Ledger",
    desc: "Real-time AI monitoring for cross-border transaction anomalies.",
    status: "Exploring",
    subscribers: 67,
    industry: "Fintech"
  }
];

export default function IdeasPage() {
  const [subscribed, setSubscribed] = useState<number[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const { toast } = useToast();

  const filteredIdeas = selectedIndustry === "All" 
    ? ideasList 
    : ideasList.filter(i => i.industry === selectedIndustry);

  const toggleSubscribe = (id: number, title: string) => {
    if (subscribed.includes(id)) {
      setSubscribed(subscribed.filter(s => s !== id));
    } else {
      setSubscribed([...subscribed, id]);
      toast({
        title: "Subscribed to Idea",
        description: `You'll receive updates on "${title}"`,
      });
    }
  };

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-32">
        <div className="mb-24 max-w-2xl">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/40 mb-4">Database</div>
          <h1 className="font-serif text-5xl tracking-tight mb-8 italic">Idea Database</h1>
          <p className="text-xl text-muted-foreground/60 leading-relaxed font-light italic">
            A curated database of concepts for you to build. Get inspired, iterate, or steal them to bring something new to life.
          </p>
        </div>

        {/* Industry Filter */}
        <div className="mb-16 flex flex-wrap gap-8 border-b border-border/40 pb-8">
          {industries.map(ind => (
            <button
              key={ind}
              onClick={() => setSelectedIndustry(ind)}
              className={`font-mono text-[10px] uppercase tracking-[0.3em] transition-colors ${
                selectedIndustry === ind ? "text-primary" : "text-muted-foreground/20 hover:text-foreground"
              }`}
            >
              {ind}
            </button>
          ))}
        </div>

        <div className="grid gap-24 md:grid-cols-2 lg:grid-cols-3">
          {filteredIdeas.map((idea) => {
            const isSubscribed = subscribed.includes(idea.id);
            return (
              <div key={idea.id} className="group flex flex-col">
                <div className="flex items-center justify-between mb-8">
                  <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-primary/40">
                    {idea.industry} — {idea.status}
                  </span>
                  <div className="flex items-center gap-2 text-muted-foreground/10 text-[9px] font-mono tracking-[0.2em]">
                    <Bell className="h-3 w-3" />
                    {idea.subscribers + (isSubscribed ? 1 : 0)}
                  </div>
                </div>
                <h3 className="font-serif text-3xl tracking-tight mb-6 group-hover:text-primary transition-colors italic">
                  {idea.title}
                </h3>
                <p className="text-lg leading-relaxed text-muted-foreground/40 mb-12 flex-1 font-light italic">
                  {idea.desc}
                </p>
                <button 
                  className={`underline-fx w-fit text-[10px] font-medium uppercase tracking-[0.3em] ${isSubscribed ? 'text-primary' : 'text-foreground/40 hover:text-foreground'}`}
                  onClick={() => toggleSubscribe(idea.id, idea.title)}
                >
                  {isSubscribed ? "Following" : "Subscribe to Idea"}
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}