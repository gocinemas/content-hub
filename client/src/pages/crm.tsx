import { TopNav } from "./home";
import { Button } from "@/components/ui/button";
import { Download, Phone, Mail, Building2, Clock, ArrowRight } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";

type Lead = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  role: string | null;
  currentIT: string | null;
  biggestChallenge: string | null;
  timeline: string | null;
  status: string | null;
  createdAt: string | null;
};

const statusColors: Record<string, string> = {
  new: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  contacted: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  qualified: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  closed: "bg-foreground/10 text-foreground/50",
};

const statuses = ["new", "contacted", "qualified", "closed"];

function LeadRow({ lead }: { lead: Lead }) {
  const [open, setOpen] = useState(false);

  const statusMutation = useMutation({
    mutationFn: async (status: string) => {
      await apiRequest("PATCH", `/api/leads/${lead.id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
    },
  });

  return (
    <div className="border border-border/40 rounded-2xl overflow-hidden" data-testid={`lead-row-${lead.id}`}>
      <div
        className="p-6 flex items-center justify-between cursor-pointer hover:bg-foreground/[0.02] transition-colors"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-10 w-10 rounded-full bg-foreground/5 flex items-center justify-center text-sm font-serif text-foreground/50 flex-shrink-0">
            {lead.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{lead.name}</p>
            <p className="text-xs text-foreground/50 truncate">{lead.company || "No company"} {lead.role ? `· ${lead.role}` : ""}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          {lead.phone && (
            <a href={`tel:${lead.phone}`} onClick={e => e.stopPropagation()} className="text-foreground/30 hover:text-foreground transition-colors" data-testid={`phone-${lead.id}`}>
              <Phone className="w-4 h-4" />
            </a>
          )}
          <a href={`mailto:${lead.email}`} onClick={e => e.stopPropagation()} className="text-foreground/30 hover:text-foreground transition-colors" data-testid={`email-${lead.id}`}>
            <Mail className="w-4 h-4" />
          </a>
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColors[lead.status || "new"] || statusColors.new}`}>
            {lead.status || "new"}
          </span>
        </div>
      </div>

      {open && (
        <div className="px-6 pb-6 border-t border-border/40 pt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-foreground/40 text-xs mb-1">Email</p>
              <p className="font-light">{lead.email}</p>
            </div>
            <div>
              <p className="text-foreground/40 text-xs mb-1">Phone</p>
              <p className="font-light">{lead.phone || "—"}</p>
            </div>
            <div>
              <p className="text-foreground/40 text-xs mb-1">IT Setup</p>
              <p className="font-light">{lead.currentIT || "—"}</p>
            </div>
            <div>
              <p className="text-foreground/40 text-xs mb-1">Timeline</p>
              <p className="font-light">{lead.timeline || "—"}</p>
            </div>
          </div>
          {lead.biggestChallenge && (
            <div className="text-sm">
              <p className="text-foreground/40 text-xs mb-1">Challenge</p>
              <p className="font-light">{lead.biggestChallenge}</p>
            </div>
          )}
          <div className="text-sm">
            <p className="text-foreground/40 text-xs mb-1">Submitted</p>
            <p className="font-light">{lead.createdAt ? new Date(lead.createdAt).toLocaleString() : "—"}</p>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <p className="text-xs text-foreground/40 mr-2">Status:</p>
            {statuses.map(s => (
              <button
                key={s}
                onClick={() => statusMutation.mutate(s)}
                disabled={statusMutation.isPending}
                className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all capitalize ${
                  (lead.status || "new") === s
                    ? "bg-foreground text-background border-foreground"
                    : "border-border/40 text-foreground/50 hover:border-foreground/30"
                }`}
                data-testid={`status-${s}-${lead.id}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CrmPage() {
  const { data: leads = [], isLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const handleExport = () => {
    window.open("/api/leads/export", "_blank");
  };

  const counts = {
    total: leads.length,
    new: leads.filter(l => (l.status || "new") === "new").length,
    contacted: leads.filter(l => l.status === "contacted").length,
    qualified: leads.filter(l => l.status === "qualified").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="mx-auto max-w-5xl px-8">
        <section className="pt-10 pb-8 md:pt-12 flex items-end justify-between" data-testid="section-crm-header">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif tracking-tight mb-2">Leads</h1>
            <p className="text-foreground/50 font-light">All consultation requests in one place.</p>
          </div>
          <Button
            onClick={handleExport}
            variant="outline"
            className="rounded-full gap-2 text-sm h-10 px-5"
            data-testid="button-export-csv"
          >
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </section>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total", value: counts.total },
            { label: "New", value: counts.new },
            { label: "Contacted", value: counts.contacted },
            { label: "Qualified", value: counts.qualified },
          ].map(stat => (
            <div key={stat.label} className="p-5 rounded-2xl border border-border/40 text-center" data-testid={`stat-${stat.label.toLowerCase()}`}>
              <p className="text-2xl font-serif">{stat.value}</p>
              <p className="text-xs text-foreground/40 uppercase tracking-widest mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <section className="pb-24" data-testid="section-leads-list">
          {isLoading ? (
            <p className="text-center text-foreground/40 py-16">Loading leads...</p>
          ) : leads.length === 0 ? (
            <div className="text-center py-16 border border-border/40 rounded-[2rem]">
              <p className="text-foreground/40 mb-4">No leads yet.</p>
              <a href="/onboarding" className="inline-flex items-center gap-2 text-sm font-medium text-foreground/60 hover:text-foreground transition-colors">
                Submit a test lead <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <div className="space-y-3">
              {leads.map(lead => (
                <LeadRow key={lead.id} lead={lead} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
