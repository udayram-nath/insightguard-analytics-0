import { useMemo, useState } from "react";
import { NETWORK_NODES, NETWORK_EDGES, DISTRICTS, type NetworkNode } from "@/lib/mock-data";

const nodeById = Object.fromEntries(NETWORK_NODES.map((n) => [n.id, n]));
const districtById = Object.fromEntries(DISTRICTS.map((d) => [d.id, d]));

function typeColor(t: NetworkNode["type"]) {
  switch (t) {
    case "SUSPECT":
      return "bg-accent";
    case "SYNDICATE":
      return "bg-accent";
    case "LOCATION":
      return "bg-foreground";
    default:
      return "bg-muted-foreground";
  }
}

export function NetworkTab() {
  const [selectedId, setSelectedId] = useState<string>("R.Gowda");
  const selected = nodeById[selectedId];

  const connectedEdges = useMemo(
    () => NETWORK_EDGES.filter((e) => e.source === selectedId || e.target === selectedId),
    [selectedId],
  );
  const highlighted = useMemo(
    () => new Set(connectedEdges.flatMap((e) => [e.source, e.target])),
    [connectedEdges],
  );

  return (
    <div className="flex-1 grid grid-cols-12 gap-px bg-border overflow-hidden">
      {/* Graph */}
      <section className="col-span-12 lg:col-span-8 bg-[#0a0f1c] relative overflow-hidden min-h-[600px] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter text-accent">
            // Relational Link Analysis · Full Graph
          </h2>
          <span className="text-[9px] font-display text-muted-foreground uppercase">
            NODES {NETWORK_NODES.length} · EDGES {NETWORK_EDGES.length}
          </span>
        </div>

        <div className="relative w-full h-[calc(100%-3rem)] bg-black/40 border border-border rounded-sm overflow-hidden">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            {NETWORK_EDGES.map((e, i) => {
              const na = nodeById[e.source];
              const nb = nodeById[e.target];
              const isActive = e.source === selectedId || e.target === selectedId;
              return (
                <line
                  key={i}
                  x1={na.x}
                  y1={na.y}
                  x2={nb.x}
                  y2={nb.y}
                  stroke={
                    isActive
                      ? "oklch(0.65 0.24 25 / 0.85)"
                      : e.strength === "strong"
                        ? "oklch(0.65 0.24 25 / 0.35)"
                        : "oklch(1 0 0 / 0.12)"
                  }
                  strokeWidth={isActive ? 0.5 : e.strength === "strong" ? 0.3 : 0.18}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>
          {NETWORK_NODES.map((n) => {
            const isSelected = n.id === selectedId;
            const isHighlighted = highlighted.has(n.id);
            return (
              <button
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                className="absolute -translate-x-1/2 -translate-y-1/2 group"
                style={{ top: `${n.y}%`, left: `${n.x}%` }}
              >
                <div
                  className={`rounded-full border-2 transition-all ${typeColor(n.type)} ${
                    isSelected
                      ? "border-accent scale-125"
                      : isHighlighted
                        ? "border-accent/60"
                        : "border-background"
                  }`}
                  style={{ width: n.r * 1.4, height: n.r * 1.4 }}
                />
                {n.risk === "HIGH" && (
                  <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/40 animate-ping-soft pointer-events-none"
                    style={{ width: n.r * 1.4, height: n.r * 1.4 }}
                  />
                )}
                <div
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 text-[8px] font-display uppercase tracking-wider whitespace-nowrap transition-colors ${
                    isSelected ? "text-accent" : "text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  {n.label}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-5 text-[9px] font-display uppercase tracking-wider text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-accent" /> Suspect / Syndicate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-foreground" /> Location
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-muted-foreground" /> Victim
          </span>
        </div>
      </section>

      {/* Detail panel */}
      <aside className="col-span-12 lg:col-span-4 bg-background p-5 overflow-y-auto">
        <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter mb-4">
          // Entity Profile
        </h2>

        <div className="border border-border bg-white/[0.02] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-display px-1.5 py-0.5 uppercase tracking-widest border border-accent/30 bg-accent/10 text-accent">
              {selected.type}
            </span>
            <span
              className={`text-[9px] font-display px-1.5 py-0.5 uppercase tracking-widest border ${
                selected.risk === "HIGH"
                  ? "text-accent border-accent/30 bg-accent/10"
                  : selected.risk === "MEDIUM"
                    ? "text-warning border-warning/30 bg-warning/10"
                    : "text-success border-success/30 bg-success/10"
              }`}
            >
              {selected.risk} RISK
            </span>
          </div>
          <h3 className="font-display font-bold text-lg tracking-tight">{selected.label}</h3>
          <div className="text-[11px] text-muted-foreground mt-1">
            {districtById[selected.district]?.name} · {selected.incidentCount} linked incidents
          </div>
          {selected.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {selected.tags.map((t) => (
                <span
                  key={t}
                  className="text-[8px] font-display bg-accent/15 text-accent px-1.5 py-0.5 border border-accent/20 uppercase tracking-wider"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

        <h3 className="text-[10px] font-display font-bold uppercase tracking-tighter mt-6 mb-3">
          // Connections ({connectedEdges.length})
        </h3>
        <div className="space-y-2">
          {connectedEdges.map((e, i) => {
            const otherId = e.source === selectedId ? e.target : e.source;
            const other = nodeById[otherId];
            return (
              <button
                key={i}
                onClick={() => setSelectedId(otherId)}
                className="w-full text-left border border-border p-3 bg-white/[0.02] hover:bg-white/[0.05] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-display font-bold uppercase">
                    {other.label}
                  </span>
                  <span
                    className={`text-[8px] font-display px-1.5 py-0.5 uppercase tracking-widest border ${
                      e.strength === "strong"
                        ? "text-accent border-accent/30 bg-accent/10"
                        : "text-muted-foreground border-border"
                    }`}
                  >
                    {e.strength}
                  </span>
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">{e.note}</div>
              </button>
            );
          })}
        </div>

        <h3 className="text-[10px] font-display font-bold uppercase tracking-tighter mt-6 mb-3">
          // All Entities
        </h3>
        <div className="space-y-1.5">
          {NETWORK_NODES.map((n) => (
            <button
              key={n.id}
              onClick={() => setSelectedId(n.id)}
              className={`w-full text-left px-2.5 py-1.5 text-[10px] font-display uppercase tracking-wider transition-colors flex items-center justify-between ${
                n.id === selectedId
                  ? "bg-accent/10 text-accent"
                  : "text-muted-foreground hover:bg-white/5"
              }`}
            >
              <span>{n.label}</span>
              <span>{n.type}</span>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
