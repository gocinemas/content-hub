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
      <main className="mx-auto max-w-6xl px-4 py-24">
        <div className="mb-12 max-w-2xl">
          <h1 className="font-serif text-4xl tracking-tight sm:text-6xl mb-6">Ideas</h1>
          <p className="text-xl text-muted-foreground">
            Early-stage concepts, experiments, and future projects. Subscribe to specific threads to get notified as they ship.
          </p>
        </div>

        <div className="grid gap-12 border-t pt-12 md:grid-cols-2 lg:grid-cols-3">
          {ideas.map((idea) => {
            const isSubscribed = subscribed.includes(idea.id);
            return (
              <div key={idea.id} className="group flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                    {idea.status}
                  </span>
                  <div className="flex items-center gap-1.5 text-muted-foreground/40 text-[10px] font-mono">
                    <Bell className="h-3 w-3" />
                    {idea.subscribers + (isSubscribed ? 1 : 0)}
                  </div>
                </div>
                <h3 className="font-serif text-2xl tracking-tight mb-4 group-hover:text-primary transition-colors">
                  {idea.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground/80 mb-8 flex-1">
                  {idea.desc}
                </p>
                <Button 
                  variant={isSubscribed ? "secondary" : "outline"}
                  className="w-full gap-2"
                  onClick={() => toggleSubscribe(idea.id, idea.title)}
                >
                  {isSubscribed ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Subscribed
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4" /> Subscribe to Updates
                    </>
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}