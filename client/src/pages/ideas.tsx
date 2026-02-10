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

export default function IdeasPage() {
  const [subscribed, setSubscribed] = useState<number[]>([]);
  const { toast } = useToast();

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
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/40 mb-4">Concepts</div>
          <h1 className="font-serif text-5xl tracking-tight mb-8">Ideas</h1>
          <p className="text-xl text-muted-foreground/60 leading-relaxed">
            Early-stage concepts, experiments, and future projects. Subscribe to specific threads to get notified as they ship.
          </p>
        </div>

        <div className="grid gap-20 border-t border-border/40 pt-20 md:grid-cols-2 lg:grid-cols-3">
          {ideas.map((idea) => {
            const isSubscribed = subscribed.includes(idea.id);
            return (
              <div key={idea.id} className="group flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-primary/60">
                    {idea.status}
                  </span>
                  <div className="flex items-center gap-2 text-muted-foreground/20 text-[9px] font-mono tracking-[0.2em]">
                    <Bell className="h-3 w-3" />
                    {idea.subscribers + (isSubscribed ? 1 : 0)}
                  </div>
                </div>
                <h3 className="font-serif text-3xl tracking-tight mb-6 group-hover:text-primary transition-colors">
                  {idea.title}
                </h3>
                <p className="text-base leading-relaxed text-muted-foreground/60 mb-10 flex-1">
                  {idea.desc}
                </p>
                <button 
                  className={`underline-fx w-fit text-[10px] font-medium uppercase tracking-[0.2em] ${isSubscribed ? 'text-primary' : 'text-foreground'}`}
                  onClick={() => toggleSubscribe(idea.id, idea.title)}
                >
                  {isSubscribed ? "Subscribed" : "Subscribe to Updates"}
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}