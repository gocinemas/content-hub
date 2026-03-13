import { TopNav } from "./home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Sparkles, X, ChevronDown, ChevronUp } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";

type Article = {
  id: number;
  title: string;
  excerpt: string;
  content: string | null;
  aiContent: string | null;
  month: string;
  slug: string;
};

function ArticleCard({ article }: { article: Article }) {
  const [expanded, setExpanded] = useState(false);
  const [showAi, setShowAi] = useState(false);

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/articles/${article.id}/generate-ai`);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/articles"], (old: Article[] | undefined) =>
        old?.map(a => a.id === article.id ? { ...a, aiContent: data.aiContent } : a)
      );
      setShowAi(true);
    },
  });

  return (
    <div className="p-10 rounded-[2rem] border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all group" data-testid={`issue-${article.id}`}>
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs font-medium text-foreground/40 uppercase tracking-widest bg-foreground/5 inline-block px-4 py-2 rounded-full">{article.month}</p>
        {!article.aiContent && !generateMutation.isPending && (
          <button
            onClick={() => generateMutation.mutate()}
            className="flex items-center gap-1.5 text-xs font-medium text-foreground/40 hover:text-foreground transition-colors px-3 py-1.5 rounded-full border border-border/40 hover:border-foreground/30"
            data-testid={`button-generate-ai-${article.id}`}
          >
            <Sparkles className="w-3 h-3" /> Generate AI Version
          </button>
        )}
        {generateMutation.isPending && (
          <span className="text-xs text-foreground/40 animate-pulse">Generating...</span>
        )}
        {article.aiContent && (
          <button
            onClick={() => setShowAi(!showAi)}
            className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
              showAi ? "bg-foreground text-background border-foreground" : "text-foreground/50 border-border/40 hover:border-foreground/30"
            }`}
            data-testid={`button-toggle-ai-${article.id}`}
          >
            <Sparkles className="w-3 h-3" /> {showAi ? "AI Version" : "AI Version"}
          </button>
        )}
      </div>
      <h3 className="text-2xl font-medium mb-4 group-hover:text-foreground transition-colors">{article.title}</h3>
      
      {showAi && article.aiContent ? (
        <div className="text-sm text-foreground/70 leading-relaxed whitespace-pre-wrap border-t border-border/40 pt-6 mt-4" data-testid={`ai-content-${article.id}`}>
          {article.aiContent}
        </div>
      ) : (
        <>
          <p className="text-base text-foreground/60 leading-relaxed mb-4">{article.excerpt}</p>
          {expanded && article.content && (
            <div className="text-sm text-foreground/70 leading-relaxed border-t border-border/40 pt-6 mt-4 whitespace-pre-wrap">
              {article.content}
            </div>
          )}
        </>
      )}

      <button
        onClick={() => { setExpanded(!expanded); setShowAi(false); }}
        className="flex items-center gap-2 text-sm font-medium text-foreground/50 hover:text-foreground transition-colors mt-4"
      >
        {expanded ? "Collapse" : "Read Article"} {expanded ? <ChevronUp className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function NewsletterPage() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [showArchive, setShowArchive] = useState(false);

  const { data: articles = [], isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
  });

  const subscribeMutation = useMutation({
    mutationFn: async (email: string) => {
      await apiRequest("POST", "/api/newsletter", { email });
    },
    onSuccess: () => setSubscribed(true),
  });

  const recentArticles = articles.slice(0, 4);
  const archiveArticles = articles.slice(4);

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
            <>
              <div className="grid md:grid-cols-2 gap-8 md:gap-12">
                {recentArticles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>

              {archiveArticles.length > 0 && (
                <div className="mt-16" data-testid="section-archive">
                  <button
                    onClick={() => setShowArchive(!showArchive)}
                    className="flex items-center gap-3 text-lg font-medium text-foreground/60 hover:text-foreground transition-colors mb-8"
                    data-testid="button-toggle-archive"
                  >
                    {showArchive ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    Newsletter Archive ({archiveArticles.length} older articles)
                  </button>
                  {showArchive && (
                    <div className="grid md:grid-cols-2 gap-8 md:gap-12 animate-in fade-in slide-in-from-top-4 duration-300">
                      {archiveArticles.map((article) => (
                        <ArticleCard key={article.id} article={article} />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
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
