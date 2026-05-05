import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AIChatbot } from "@/components/ai-chatbot";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import NewsletterPage from "@/pages/newsletter";
import NewsletterIssuePage from "@/pages/newsletter-issue";
import AdminNewsletterPage from "@/pages/admin-newsletter";
import AIPage from "@/pages/ai";
import IdeasPage from "@/pages/ideas";
import CaseStudiesPage from "@/pages/case-studies";
import ClientPortalPage from "@/pages/client-portal";
import OnboardingPage from "@/pages/onboarding";
import CrmPage from "@/pages/crm";
import ImportIdeasPage from "@/pages/import-ideas";
import AdminIdeasPage from "@/pages/admin-ideas";
import AdminAiPeoplePage from "@/pages/admin-ai-people";
import AdminWatchPage from "@/pages/admin-watch";
import VisitorsPage from "@/pages/visitors";
import ShazamPage from "@/pages/shazam";
import SpotifyPage from "@/pages/spotify";
import BooksPage from "@/pages/books";
import JargonPage from "@/pages/jargon";
import AdminJargonPage from "@/pages/admin-jargon";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/newsletter" component={NewsletterPage} />
      <Route path="/newsletter/:slug" component={NewsletterIssuePage} />
      <Route path="/admin/newsletter" component={AdminNewsletterPage} />
      <Route path="/ai" component={AIPage} />
      <Route path="/ideas" component={IdeasPage} />
      <Route path="/case-studies" component={CaseStudiesPage} />
      <Route path="/client-portal" component={ClientPortalPage} />
      <Route path="/onboarding" component={OnboardingPage} />
      <Route path="/admin/crm" component={CrmPage} />
      <Route path="/admin/import-ideas" component={ImportIdeasPage} />
      <Route path="/admin/ideas" component={AdminIdeasPage} />
      <Route path="/admin/ai-people" component={AdminAiPeoplePage} />
      <Route path="/admin/watch" component={AdminWatchPage} />
      <Route path="/admin/visitors" component={VisitorsPage} />
      <Route path="/shazam" component={ShazamPage} />
      <Route path="/spotify" component={SpotifyPage} />
      <Route path="/books" component={BooksPage} />
      <Route path="/jargon" component={JargonPage} />
      <Route path="/admin/jargon" component={AdminJargonPage} />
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
        <AIChatbot />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
