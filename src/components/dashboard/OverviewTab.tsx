import karnatakaMap from "@/assets/karnataka-tactical-map.jpg";
import { KpiStrip } from "./KpiStrip";
import {
  DISTRICTS,
  NETWORK_NODES,
  NETWORK_EDGES,
  liveFeed,
  heatMatrix,
  districtForecast,
  districtRiskScore,
  socioEconCorrelation,
  MODEL_METRICS,
  OBSERVED_LEN,
} from "@/lib/mock-data";

const ZONES = DISTRICTS.map((d) => districtRiskScore(d.id))
  .map((score, i) => ({ score, d: DISTRICTS[i] }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 3)
  .map(({ d, score }, idx) => ({
    top: `${28 + idx * 17}%`,
    left: `${34 + idx * 11}%`,
    label: `${d.name.toUpperCase()} — ${score >= 7 ? "CRITICAL" : score >= 5 ? "TRENDING UP" : "WATCH"}`,
    detail: `Composite risk ${score.toFixed(1)}/10 · pop. ${(d.population / 1_000_000).toFixed(1)}M`,
    delay: `${idx * 0.8}s`,
  }));

const nodeById = Object.fromEntries(NETWORK_NODES.map((n) => [n.id, n]));
const HOURS = 24;
const matrix = heatMatrix();
const feed = liveFeed(5);
const forecast = districtForecast(DISTRICTS[0].id);
const topRisk = [...DISTRICTS]
  .sort((a, b) => districtRiskScore(b.id) - districtRiskScore(a.id))
  .slice(0, 3);
const correlation = socioEconCorrelation();

export function OverviewTab() {
  return (
    <>
      <div className="flex-1 grid grid-cols-12 gap-px bg-border overflow-hidden">
        {/* Left: Map + Heatmap */}
        <section className="col-span-12 lg:col-span-8 bg-background relative overflow-hidden flex flex-col">
          <div className="absolute top-6 left-6 right-6 z-10">
            <KpiStrip />
          </div>

          {/* Map */}
          <div className="flex-1 bg-[#0a1020] relative overflow-hidden cursor-crosshair min-h-[520px]">
            <img
              src={karnatakaMap}
              alt="Karnataka tactical map"
              width={1600}
              height={1000}
              className="absolute inset-0 w-full h-full object-cover opacity-45"
            />
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.08] pointer-events-none"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] aspect-square animate-radar pointer-events-none opacity-25">
              <div className="w-1/2 h-px bg-gradient-to-r from-transparent to-accent" />
            </div>

            {ZONES.map((z) => (
              <div key={z.label} className="absolute group" style={{ top: z.top, left: z.left }}>
                <div className="relative">
                  <div className="size-3 rounded-full bg-accent" />
                  <div
                    className="absolute inset-0 rounded-full bg-accent animate-pulse-red"
                    style={{ animationDelay: z.delay }}
                  />
                </div>
                <div className="absolute top-5 left-5 min-w-[220px] bg-accent text-accent-foreground text-[10px] px-2 py-1.5 font-bold whitespace-nowrap shadow-2xl opacity-90 group-hover:opacity-100 transition-opacity">
                  {z.label}
                  <div className="font-normal text-[9px] mt-0.5 opacity-90">{z.detail}</div>
                </div>
              </div>
            ))}

            <div className="absolute bottom-4 right-4 bg-glass backdrop-blur-md border border-border p-3 text-[10px] font-display uppercase tracking-wider space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-accent shadow-[0_0_6px_var(--accent)]" />
                <span>Critical zone</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-warning" />
                <span>Emerging pattern</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-success" />
                <span>Nominal</span>
              </div>
            </div>

            <div className="absolute top-4 left-4 font-display text-[9px] text-muted-foreground uppercase tracking-widest space-y-0.5">
              <div>LAT 12.9716° N</div>
              <div>LON 77.5946° E</div>
              <div className="text-accent">TARGET: KA-STATE</div>
            </div>
          </div>

          {/* Spatiotemporal matrix */}
          <div className="border-t border-border bg-glass p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-[10px] font-display uppercase tracking-widest">
                Spatiotemporal Cluster Matrix
                <span className="text-muted-foreground ml-2">[ Hour × District — last 24h ]</span>
              </h3>
              <div className="flex items-center gap-2 text-[9px] font-display uppercase text-muted-foreground">
                <span>low</span>
                <div className="flex gap-1">
                  {[0.15, 0.35, 0.55, 0.75, 1].map((o) => (
                    <div
                      key={o}
                      className="size-2.5"
                      style={{ background: `oklch(0.65 0.24 25 / ${o})` }}
                    />
                  ))}
                </div>
                <span>high</span>
              </div>
            </div>
            <div className="space-y-1">
              {matrix.map((row) => (
                <div key={row.district} className="flex items-center gap-3">
                  <div className="w-24 text-[10px] font-display text-muted-foreground uppercase tracking-wider text-right truncate">
                    {row.district}
                  </div>
                  <div
                    className="flex-1 grid gap-[2px]"
                    style={{ gridTemplateColumns: `repeat(${HOURS}, minmax(0, 1fr))` }}
                  >
                    {row.values.map((v, h) => (
                      <div
                        key={h}
                        title={`${row.district} ${String(h).padStart(2, "0")}:00 — intensity ${v.toFixed(2)}`}
                        className="h-4"
                        style={{ background: `oklch(0.65 0.24 25 / ${v})` }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[9px] font-display text-muted-foreground mt-2 uppercase pl-[100px]">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:59</span>
            </div>
          </div>
        </section>

        {/* Right: Network + Feed */}
        <aside className="col-span-12 lg:col-span-4 flex flex-col bg-background">
          <div className="flex-1 border-b border-border p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter text-accent">
                // Relational Link Analysis
              </h2>
              <span className="text-[9px] font-display text-muted-foreground">
                NODES {NETWORK_NODES.length} · EDGES {NETWORK_EDGES.length}
              </span>
            </div>

            <div className="flex-1 bg-black/40 border border-border rounded-sm relative overflow-hidden min-h-[280px]">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full"
              >
                {NETWORK_EDGES.map((e, i) => {
                  const na = nodeById[e.source];
                  const nb = nodeById[e.target];
                  return (
                    <line
                      key={i}
                      x1={na.x}
                      y1={na.y}
                      x2={nb.x}
                      y2={nb.y}
                      stroke={
                        e.strength === "strong"
                          ? "oklch(0.65 0.24 25 / 0.6)"
                          : "oklch(1 0 0 / 0.15)"
                      }
                      strokeWidth={e.strength === "strong" ? 0.35 : 0.2}
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}
              </svg>
              {NETWORK_NODES.map((n) => (
                <div
                  key={n.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                  style={{ top: `${n.y}%`, left: `${n.x}%` }}
                >
                  <div
                    className={`rounded-full border-2 border-background ${
                      n.risk === "HIGH"
                        ? "bg-accent"
                        : n.type === "LOCATION"
                          ? "bg-foreground"
                          : "bg-muted-foreground"
                    }`}
                    style={{ width: n.r, height: n.r }}
                  />
                  {n.risk === "HIGH" && (
                    <div
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/40 animate-ping-soft"
                      style={{ width: n.r, height: n.r }}
                    />
                  )}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 text-[8px] font-display uppercase tracking-wider whitespace-nowrap text-muted-foreground group-hover:text-foreground transition-colors">
                    {n.label}
                  </div>
                </div>
              ))}
              <div className="absolute top-3 left-3 font-display text-[9px] text-muted-foreground uppercase tracking-widest">
                TARGET · SYNDICATE-7G
              </div>
            </div>

            <div
              className="mt-4 bg-white/5 border border-border p-3 animate-entrance"
              style={{ animationDelay: "500ms" }}
            >
              <div className="flex gap-3">
                <div className="size-14 shrink-0 bg-background border border-border flex items-center justify-center font-display text-[10px] text-muted-foreground uppercase">
                  ID
                  <br />
                  9942
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] font-display text-accent mb-1 uppercase tracking-widest">
                    Repeat Offender · High Priority
                  </div>
                  <h4 className="font-display font-bold text-sm tracking-tight">S. RAGHAVAN</h4>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {NETWORK_NODES.find((n) => n.id === "S.Raghavan")?.incidentCount} linked
                    incidents · 3 jurisdictions · MO consistent
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {["MO: FORCED ENTRY", "NIGHT OPS", "TECH ASSIST", "DIST: MYSURU"].map((t) => (
                      <span
                        key={t}
                        className="text-[8px] font-display bg-accent/15 text-accent px-1.5 py-0.5 border border-accent/20 uppercase tracking-wider"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="h-[280px] p-5 overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter">
                // Intelligence Feed
              </h2>
              <span className="text-[9px] font-display text-muted-foreground">LIVE</span>
            </div>
            <div className="space-y-3">
              {feed.map((f) => {
                const border =
                  f.tone === "accent"
                    ? "border-accent"
                    : f.tone === "warning"
                      ? "border-warning"
                      : f.tone === "success"
                        ? "border-success"
                        : "border-white/20";
                const sev =
                  f.tone === "accent"
                    ? "text-accent"
                    : f.tone === "warning"
                      ? "text-warning"
                      : f.tone === "success"
                        ? "text-success"
                        : "text-muted-foreground";
                return (
                  <div key={f.id} className={`border-l-2 ${border} pl-3 py-0.5`}>
                    <div className="flex justify-between text-[9px] font-display text-muted-foreground mb-1 uppercase tracking-wider">
                      <span>{f.time}</span>
                      <span className={sev}>{f.sev}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">{f.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Predictive + Correlation Row */}
      <section className="grid grid-cols-12 gap-px bg-border border-t border-border">
        <div className="col-span-12 lg:col-span-5 bg-background p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter text-accent">
              // Predictive Risk Forecast · 72h
            </h2>
            <span className="text-[9px] font-display text-muted-foreground uppercase">
              Model {MODEL_METRICS.version} · {MODEL_METRICS.confidence}% conf.
            </span>
          </div>
          <div className="h-40 flex items-end gap-1 relative">
            <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
            {forecast.map((v, i) => {
              const isForecast = i >= OBSERVED_LEN;
              return (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                  <div
                    className={`w-full transition-all ${isForecast ? "bg-accent/25 border border-accent/40 border-dashed" : "bg-foreground/70"}`}
                    style={{ height: `${v}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[9px] font-display text-muted-foreground mt-2 uppercase tracking-wider">
            <span>−9d observed</span>
            <span className="text-accent">predicted risk band →</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {topRisk.map((d) => {
              const v = districtRiskScore(d.id);
              const tone = v >= 7 ? "accent" : v >= 5 ? "warning" : "success";
              return (
                <div key={d.id} className="border border-border p-3 bg-white/[0.02]">
                  <div className="text-[9px] font-display text-muted-foreground uppercase tracking-wider">
                    {d.name}
                  </div>
                  <div
                    className={`text-xl font-display font-bold mt-1 ${tone === "accent" ? "text-accent" : tone === "warning" ? "text-warning" : "text-success"}`}
                  >
                    {v.toFixed(1)}
                    <span className="text-xs text-muted-foreground font-normal">/10</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 mt-2 overflow-hidden">
                    <div
                      className={`h-full ${tone === "accent" ? "bg-accent" : tone === "warning" ? "bg-warning" : "bg-success"}`}
                      style={{ width: `${v * 10}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 bg-background p-6">
          <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter mb-4">
            // Socio-Economic Correlation
          </h2>
          <div className="space-y-4">
            {correlation.map((r) => (
              <div key={r.k} className="flex items-center gap-4">
                <span className="text-[10px] font-display text-muted-foreground uppercase tracking-wider w-32">
                  {r.k}
                </span>
                <div className="flex-1 h-1.5 bg-white/5 overflow-hidden">
                  <div
                    className={`h-full ${
                      r.tone === "accent"
                        ? "bg-accent"
                        : r.tone === "warning"
                          ? "bg-warning"
                          : r.tone === "success"
                            ? "bg-success"
                            : r.tone === "muted"
                              ? "bg-muted-foreground"
                              : "bg-foreground"
                    }`}
                    style={{ width: `${r.v * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-display w-10 text-right">{r.v.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[11px] text-muted-foreground leading-relaxed max-w-[52ch]">
            Strong positive correlation between urban density and street-level property crime
            clusters (r = {correlation[0].v.toFixed(2)}). Migrant shift shows moderate coupling with
            commercial-district incidents.
          </p>
        </div>

        <div className="col-span-12 lg:col-span-3 bg-background p-6">
          <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter mb-4">
            // Anomaly Detection
          </h2>
          <div className="space-y-3">
            {[
              {
                title: "MO drift · Cluster B-92",
                body: "3 incidents deviate from established burglary MO — possible copycat.",
                sev: "HIGH",
              },
              {
                title: "Temporal outlier",
                body: "Vehicle theft peak at 04:00 — 4σ above baseline for Hubballi.",
                sev: "MED",
              },
              {
                title: "Cross-district linkage",
                body: "Suspect KA-4019 places within 2 hotspots in 6h window.",
                sev: "HIGH",
              },
            ].map((a) => (
              <div
                key={a.title}
                className="border border-border p-3 bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="text-[10px] font-display font-bold uppercase tracking-tight">
                    {a.title}
                  </div>
                  <span
                    className={`text-[8px] font-display px-1.5 py-0.5 uppercase tracking-widest border ${
                      a.sev === "HIGH"
                        ? "text-accent border-accent/30 bg-accent/10"
                        : "text-warning border-warning/30 bg-warning/10"
                    }`}
                  >
                    {a.sev}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
