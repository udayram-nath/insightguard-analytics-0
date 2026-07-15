import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/dashboard/Header";
import { SideNav, type NavId } from "@/components/dashboard/SideNav";
import { OverviewTab } from "@/components/dashboard/OverviewTab";
import { GeospatialTab } from "@/components/dashboard/GeospatialTab";
import { NetworkTab } from "@/components/dashboard/NetworkTab";
import { PredictiveTab } from "@/components/dashboard/PredictiveTab";
import { CasesTab } from "@/components/dashboard/CasesTab";
import { MODEL_METRICS, socioEconCorrelation } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  component: IntelligenceHub,
});

const correlationAvg =
  socioEconCorrelation().reduce((s, r) => s + r.v, 0) / socioEconCorrelation().length;

function IntelligenceHub() {
  const [active, setActive] = useState<NavId>("OVR");

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-body">
      <Header />

      <div className="flex flex-1 min-h-0">
        <SideNav active={active} onChange={setActive} />

        <main className="flex-1 flex flex-col min-w-0">
          {active === "OVR" && <OverviewTab />}
          {active === "MAP" && <GeospatialTab />}
          {active === "NET" && <NetworkTab />}
          {active === "PRD" && <PredictiveTab />}
          {active === "CAS" && <CasesTab />}
        </main>
      </div>

      {/* Footer */}
      <footer className="h-12 border-t border-border bg-black/40 flex items-center px-6 gap-8 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-display text-muted-foreground uppercase tracking-widest">
            Socio-Econ Index
          </span>
          <div className="w-28 h-1.5 bg-white/5 overflow-hidden">
            <div className="h-full bg-accent" style={{ width: `${correlationAvg * 100}%` }} />
          </div>
        </div>
        <div className="flex items-center gap-3 border-l border-border pl-8">
          <span className="text-[9px] font-display text-muted-foreground uppercase tracking-widest">
            Forecast Accuracy
          </span>
          <span className="text-[10px] font-display font-bold text-success">
            {MODEL_METRICS.confidence}%
          </span>
        </div>
        <div className="hidden md:flex items-center gap-3 border-l border-border pl-8">
          <span className="text-[9px] font-display text-muted-foreground uppercase tracking-widest">
            Session
          </span>
          <span className="text-[10px] font-display">SCRB-882-INTEL</span>
        </div>
        <div className="ml-auto flex items-center gap-2 group cursor-pointer">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full rounded-full bg-accent opacity-60 animate-ping-soft" />
            <span className="relative inline-flex size-2 rounded-full bg-accent" />
          </span>
          <span className="text-[9px] font-display uppercase tracking-widest">
            Emergency Broadcast · Ch 4
          </span>
        </div>
      </footer>
    </div>
  );
}
