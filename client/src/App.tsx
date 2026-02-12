import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import NewsletterPage from "@/pages/newsletter";
import AIPage from "@/pages/ai";
import ArtifactsPage from "@/pages/artifacts";
import IdeasPage from "@/pages/ideas";
import PortfolioPage from "@/pages/portfolio";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/newsletter" component={NewsletterPage} />
      <Route path="/ai" component={AIPage} />
      <Route path="/artifacts" component={ArtifactsPage} />
      <Route path="/ideas" component={IdeasPage} />
      <Route path="/portfolio" component={PortfolioPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
