import { TopNav } from "./home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock } from "lucide-react";

export default function ClientPortalPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopNav />
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md bg-foreground/[0.02] border border-border/40 p-12 rounded-[2rem] shadow-sm text-center">
          <div className="mx-auto w-16 h-16 bg-foreground/5 rounded-full flex items-center justify-center mb-8">
            <Lock className="w-8 h-8 text-foreground/40" />
          </div>
          
          <h1 className="text-3xl font-serif tracking-tight mb-4">Client Portal</h1>
          <p className="text-foreground/60 mb-8 font-light">
            Secure access to your project roadmaps, testing protocols, and custom models.
          </p>

          <div className="space-y-4 text-left">
            <Input 
              type="email" 
              placeholder="Corporate Email" 
              className="h-14 px-6 rounded-full border-foreground/10 bg-background focus:bg-background placeholder:text-foreground/40 text-base" 
            />
            <Input 
              type="password" 
              placeholder="Password" 
              className="h-14 px-6 rounded-full border-foreground/10 bg-background focus:bg-background placeholder:text-foreground/40 text-base" 
            />
            <Button className="w-full h-14 rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium text-base mt-4 shadow-xl shadow-foreground/10">
              Sign In
            </Button>
          </div>

          <p className="mt-8 text-xs text-foreground/40 font-light">
            Don't have an account? Access is granted during project onboarding.
          </p>
        </div>
      </main>
    </div>
  );
}
