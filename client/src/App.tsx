import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import NewsletterPage from "@/pages/newsletter";
import AgencyPage from "@/pages/agency";
import ArtifactsPage from "@/pages/artifacts";
import IdeasPage from "@/pages/ideas";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/newsletter" component={NewsletterPage} />
      <Route path="/agency" component={AgencyPage} />
      <Route path="/artifacts" component={ArtifactsPage} />
      <Route path="/ideas" component={IdeasPage} />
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
