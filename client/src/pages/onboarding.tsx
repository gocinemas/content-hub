import { useState } from "react";
import { TopNav } from "./home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    role: "",
    currentIT: "",
    biggestChallenge: "",
    timeline: ""
  });

  const totalSteps = 4;

  const submitMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/leads", formData);
    },
    onSuccess: () => setStep(5),
  });

  const handleNext = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = () => {
    submitMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopNav />
      
      <main className="flex-1 flex flex-col items-center justify-center p-8 max-w-3xl mx-auto w-full">
        
        {step < 5 && (
          <div className="w-full mb-12">
            <div className="flex justify-between text-xs font-medium text-foreground/40 uppercase tracking-widest mb-4">
              <span>Step {step} of {totalSteps}</span>
              <span>{Math.round((step / totalSteps) * 100)}% Complete</span>
            </div>
            <div className="h-1 w-full bg-foreground/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-foreground transition-all duration-500 ease-out" 
                style={{ width: `${(step / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="w-full bg-foreground/[0.02] border border-border/40 p-10 md:p-16 rounded-[3rem] shadow-sm">
          
          {step === 1 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h1 className="text-3xl md:text-4xl font-serif tracking-tight mb-4">Let's start with the basics.</h1>
                <p className="text-foreground/60 font-light">Who are we speaking with?</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block text-foreground/80">Full Name</label>
                  <Input 
                    placeholder="John Doe" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="h-14 px-6 rounded-full border-foreground/10 bg-background focus:bg-background placeholder:text-foreground/40 text-base"
                    data-testid="input-name"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block text-foreground/80">Work Email</label>
                  <Input 
                    type="email" 
                    placeholder="john@company.com" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="h-14 px-6 rounded-full border-foreground/10 bg-background focus:bg-background placeholder:text-foreground/40 text-base"
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block text-foreground/80">Phone Number</label>
                  <Input 
                    type="tel" 
                    placeholder="+44 7700 900000" 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="h-14 px-6 rounded-full border-foreground/10 bg-background focus:bg-background placeholder:text-foreground/40 text-base"
                    data-testid="input-phone"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h1 className="text-3xl md:text-4xl font-serif tracking-tight mb-4">Tell us about your organization.</h1>
                <p className="text-foreground/60 font-light">Context helps us understand your operational scale.</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block text-foreground/80">Company Name</label>
                  <Input 
                    placeholder="Acme Corp" 
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value})}
                    className="h-14 px-6 rounded-full border-foreground/10 bg-background focus:bg-background placeholder:text-foreground/40 text-base"
                    data-testid="input-company"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block text-foreground/80">Your Role</label>
                  <Input 
                    placeholder="CTO, VP of Ops, etc." 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="h-14 px-6 rounded-full border-foreground/10 bg-background focus:bg-background placeholder:text-foreground/40 text-base"
                    data-testid="input-role"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block text-foreground/80">Current IT Infrastructure</label>
                  <div className="grid grid-cols-2 gap-3">
                    {["Mostly Cloud/SaaS", "On-Premise Legacy", "Hybrid", "Not Sure"].map((option) => (
                      <button
                        key={option}
                        onClick={() => setFormData({...formData, currentIT: option})}
                        className={`p-4 rounded-2xl border text-sm font-medium transition-all text-left ${
                          formData.currentIT === option 
                            ? "border-foreground bg-foreground/5 text-foreground" 
                            : "border-border/60 hover:border-foreground/40 text-foreground/60"
                        }`}
                        data-testid={`option-it-${option.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h1 className="text-3xl md:text-4xl font-serif tracking-tight mb-4">What's the main bottleneck?</h1>
                <p className="text-foreground/60 font-light">Where is friction slowing down your business?</p>
              </div>
              
              <div className="space-y-4">
                <div className="grid gap-3">
                  {[
                    "Customer Support Volume", 
                    "Manual Data Entry / Processing", 
                    "Knowledge Retrieval / Training", 
                    "Complex Approvals & Workflows",
                    "Just exploring AI possibilities"
                  ].map((option) => (
                    <button
                      key={option}
                      onClick={() => setFormData({...formData, biggestChallenge: option})}
                      className={`p-4 rounded-2xl border text-sm font-medium transition-all text-left ${
                        formData.biggestChallenge === option 
                          ? "border-foreground bg-foreground/5 text-foreground" 
                          : "border-border/60 hover:border-foreground/40 text-foreground/60"
                      }`}
                      data-testid={`option-challenge-${option.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h1 className="text-3xl md:text-4xl font-serif tracking-tight mb-4">When do you need this solved?</h1>
                <p className="text-foreground/60 font-light">We value rigorous delivery over rushed prototypes.</p>
              </div>
              
              <div className="space-y-4">
                <div className="grid gap-3">
                  {[
                    "ASAP (Within 1 month)", 
                    "Next Quarter (1-3 months)", 
                    "Planning Phase (3-6 months)", 
                    "Just budgeting for next year"
                  ].map((option) => (
                    <button
                      key={option}
                      onClick={() => setFormData({...formData, timeline: option})}
                      className={`p-4 rounded-2xl border text-sm font-medium transition-all text-left ${
                        formData.timeline === option 
                          ? "border-foreground bg-foreground/5 text-foreground" 
                          : "border-border/60 hover:border-foreground/40 text-foreground/60"
                      }`}
                      data-testid={`option-timeline-${option.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="py-12 text-center animate-in zoom-in-95 duration-500">
              <div className="mx-auto w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-8">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-4xl font-serif tracking-tight mb-4">Request Received.</h1>
              <p className="text-foreground/60 font-light max-w-md mx-auto mb-12">
                Thank you, {formData.name || 'there'}. Our team will review your current setup and reach out within 24 hours to schedule a strategic consultation.
              </p>
              <a href="/">
                <Button className="h-14 px-8 rounded-full bg-foreground text-background hover:bg-foreground/90 font-medium text-base shadow-xl" data-testid="button-return-home">
                  Return to Home
                </Button>
              </a>
            </div>
          )}

          {step < 5 && (
            <div className="flex items-center justify-between mt-12 pt-8 border-t border-border/40">
              <Button 
                variant="ghost" 
                onClick={handleBack}
                disabled={step === 1}
                className={`gap-2 rounded-full px-6 h-12 ${step === 1 ? 'invisible' : ''}`}
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              
              {step < totalSteps ? (
                <Button 
                  onClick={handleNext}
                  className="gap-2 rounded-full px-8 h-12 bg-foreground text-background hover:bg-foreground/90 shadow-md"
                  data-testid="button-continue"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit}
                  disabled={submitMutation.isPending}
                  className="gap-2 rounded-full px-8 h-12 bg-foreground text-background hover:bg-foreground/90 shadow-md"
                  data-testid="button-submit"
                >
                  {submitMutation.isPending ? "Submitting..." : "Submit Request"} <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          )}

          {submitMutation.isError && (
            <p className="mt-4 text-sm text-red-500 text-center">Something went wrong. Please try again.</p>
          )}
        </div>
      </main>
    </div>
  );
}
