import { TopNav } from "./home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";

type Article = {
  id: number;
  title: string;
  excerpt: string;
  month: string;
  slug: string;
};

export default function NewsletterPage() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const { data: articles = [], isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
  });

  const subscribeMutation = useMutation({
    mutationFn: async (email: string) => {
      await apiRequest("POST", "/api/newsletter", { email });
    },
    onSuccess: () => setSubscribed(true),
  });

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-7xl px-8">
        <section className="py-24 md:py-32" data-testid="section-header">
          <h1 className="text-5xl md:text-7xl font-light tracking-tight mb-8">
            Articles.
          </h1>
          <p className="text-xl md:text-2xl text-foreground/60 max-w-3xl font-light leading-relaxed">
            Deep dives into AI strategy, implementation, and IT service management. No fluff, just field reports.
          </p>
        </section>

        <section className="py-12 border-t border-border/40" data-testid="section-issues">
          {isLoading ? (
            <div className="text-center py-32">
              <p className="text-foreground/40 text-lg">Loading articles...</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 md:gap-12">
              {articles.map((issue) => (
                <div key={issue.id} className="p-10 rounded-[2rem] border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all group cursor-pointer" data-testid={`issue-${issue.id}`}>
                  <p className="text-xs font-medium text-foreground/40 uppercase tracking-widest mb-6 bg-foreground/5 inline-block px-4 py-2 rounded-full">{issue.month}</p>
                  <h3 className="text-2xl font-medium mb-4 group-hover:text-foreground transition-colors">{issue.title}</h3>
                  <p className="text-base text-foreground/60 leading-relaxed mb-8">{issue.excerpt}</p>
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground/50 group-hover:text-foreground transition-colors">
                    Read Article <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="py-32" data-testid="section-subscribe">
          <div className="bg-foreground text-background rounded-[3rem] p-16 text-center max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-light mb-6">Join our readers</h2>
            <p className="text-lg text-background/70 mb-10 max-w-xl mx-auto">
              Get monthly field reports directly in your inbox. No spam, just high-signal enterprise AI insights.
            </p>
            {subscribed ? (
              <p className="text-lg text-background/90 font-medium" data-testid="text-subscribed">You're subscribed! Welcome aboard.</p>
            ) : (
              <form
                onSubmit={(e) => { e.preventDefault(); if (email) subscribeMutation.mutate(email); }}
                className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
              >
                <Input
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-14 px-6 rounded-full border-background/20 bg-background/10 placeholder:text-background/40 text-base text-background focus:bg-background focus:text-foreground transition-colors flex-1"
                  data-testid="input-email"
                />
                <Button
                  type="submit"
                  disabled={subscribeMutation.isPending}
                  className="h-14 px-8 rounded-full bg-background text-foreground hover:bg-background/90 font-medium text-base shadow-xl"
                  data-testid="button-subscribe"
                >
                  {subscribeMutation.isPending ? "Subscribing..." : "Subscribe"}
                </Button>
              </form>
            )}
            {subscribeMutation.isError && (
              <p className="mt-4 text-sm text-red-300">Something went wrong. You may already be subscribed.</p>
            )}
          </div>
        </section>
      </main>

      <div className="fixed bottom-8 right-8 z-40 flex flex-col gap-2">
        <button
          onClick={() => document.querySelector('input[type="email"]')?.focus()}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-foreground text-background rounded-full hover:bg-foreground/90 transition-all shadow-lg hover:shadow-xl font-medium text-sm"
          data-testid="button-floating-subscribe"
        >
          Subscribe
        </button>
      </div>
    </div>
  );
}
