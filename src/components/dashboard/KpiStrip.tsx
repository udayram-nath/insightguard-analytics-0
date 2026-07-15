import { computeKpis } from "@/lib/mock-data";

export function KpiStrip() {
  const kpis = computeKpis();
  const cards = [
    {
      label: "Total Incidents (24h)",
      value: String(kpis.totalIncidents24h).padStart(2, "0"),
      delta: `${kpis.incidentsDelta > 0 ? "+" : ""}${kpis.incidentsDelta}%`,
      tone: "accent" as const,
    },
    {
      label: "Active Hotspots",
      value: String(kpis.activeHotspots).padStart(2, "0"),
      delta: null,
      tone: "success" as const,
    },
    {
      label: "High-Risk Districts",
      value: String(kpis.highRiskDistricts).padStart(2, "0"),
      delta: null,
      tone: "neutral" as const,
    },
    {
      label: "Anomalies Flagged",
      value: String(kpis.anomaliesFlagged).padStart(2, "0"),
      delta: null,
      tone: "accent-strong" as const,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((k, i) => (
        <div
          key={k.label}
          className="bg-glass border border-border p-3 backdrop-blur-xl animate-entrance"
          style={{ animationDelay: `${100 * (i + 1)}ms` }}
        >
          <div className="text-[10px] font-display text-muted-foreground uppercase mb-1 tracking-wider">
            {k.label}
          </div>
          <div
            className={`text-2xl font-display font-bold ${k.tone === "accent-strong" ? "text-accent" : ""}`}
          >
            {k.value}
            {k.delta && (
              <span
                className={`text-xs font-normal ml-2 ${k.tone === "accent" ? "text-accent" : "text-muted-foreground"}`}
              >
                {k.delta}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
