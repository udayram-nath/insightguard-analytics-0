import { useMemo, useState } from "react";
import karnatakaMap from "@/assets/karnataka-tactical-map.jpg";
import {
  DISTRICTS,
  INCIDENTS,
  districtRiskScore,
  incidentsByDistrict,
  type IncidentType,
  type Severity,
} from "@/lib/mock-data";

const TYPES: IncidentType[] = [
  "Cyber Fraud",
  "Vehicle Theft",
  "Burglary",
  "Assault",
  "Financial Fraud",
  "Narcotics",
  "Missing Person",
  "Public Disturbance",
];
const SEVERITIES: Severity[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

// Project lat/lng to the tactical map's percentage box (approximate Karnataka bounding box)
const LAT_MIN = 11.6,
  LAT_MAX = 18.5,
  LNG_MIN = 74.0,
  LNG_MAX = 78.6;
function project(lat: number, lng: number) {
  const x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * 100;
  const y = 100 - ((lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * 100;
  return { x: Math.min(97, Math.max(3, x)), y: Math.min(97, Math.max(3, y)) };
}

function riskTone(v: number) {
  if (v >= 7) return "accent";
  if (v >= 5) return "warning";
  return "success";
}

export function GeospatialTab() {
  const [typeFilter, setTypeFilter] = useState<IncidentType | "ALL">("ALL");
  const [sevFilter, setSevFilter] = useState<Severity | "ALL">("ALL");
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      INCIDENTS.filter((i) => {
        if (typeFilter !== "ALL" && i.type !== typeFilter) return false;
        if (sevFilter !== "ALL" && i.severity !== sevFilter) return false;
        if (selectedDistrict && i.district !== selectedDistrict) return false;
        const daysAgo = (Date.now() - new Date(i.timestamp).getTime()) / 86_400_000;
        return daysAgo < 7; // last 7 days on the map for readability
      }),
    [typeFilter, sevFilter, selectedDistrict],
  );

  const byDistrict = incidentsByDistrict();
  const ranked = [...DISTRICTS].sort((a, b) => districtRiskScore(b.id) - districtRiskScore(a.id));

  return (
    <div className="flex-1 grid grid-cols-12 gap-px bg-border overflow-hidden">
      {/* Filters + district list */}
      <aside className="col-span-12 lg:col-span-3 bg-background p-4 flex flex-col gap-4 overflow-y-auto">
        <div>
          <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter text-accent mb-3">
            // Geospatial Filters
          </h2>
          <div className="space-y-3">
            <div>
              <label className="text-[9px] font-display text-muted-foreground uppercase tracking-wider">
                Incident Type
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as IncidentType | "ALL")}
                className="w-full mt-1 bg-white/5 border border-border text-[11px] px-2 py-1.5 font-display uppercase"
              >
                <option value="ALL">All types</option>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-display text-muted-foreground uppercase tracking-wider">
                Severity
              </label>
              <select
                value={sevFilter}
                onChange={(e) => setSevFilter(e.target.value as Severity | "ALL")}
                className="w-full mt-1 bg-white/5 border border-border text-[11px] px-2 py-1.5 font-display uppercase"
              >
                <option value="ALL">All severities</option>
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-[9px] font-display text-muted-foreground uppercase tracking-wider">
              Showing {filtered.length} incidents · last 7 days
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0">
          <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter mb-3">
            // District Risk Ranking
          </h2>
          <div className="space-y-2">
            {ranked.map((d) => {
              const v = districtRiskScore(d.id);
              const tone = riskTone(v);
              const count = (byDistrict.get(d.id) ?? []).length;
              const active = selectedDistrict === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setSelectedDistrict(active ? null : d.id)}
                  className={`w-full text-left border p-2.5 transition-colors ${
                    active
                      ? "border-accent bg-accent/10"
                      : "border-border bg-white/[0.02] hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-display font-bold uppercase tracking-tight">
                      {d.name}
                    </span>
                    <span
                      className={`text-[10px] font-display font-bold ${
                        tone === "accent"
                          ? "text-accent"
                          : tone === "warning"
                            ? "text-warning"
                            : "text-success"
                      }`}
                    >
                      {v.toFixed(1)}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-white/5 mt-1.5 overflow-hidden">
                    <div
                      className={`h-full ${tone === "accent" ? "bg-accent" : tone === "warning" ? "bg-warning" : "bg-success"}`}
                      style={{ width: `${v * 10}%` }}
                    />
                  </div>
                  <div className="text-[9px] text-muted-foreground mt-1 font-display uppercase">
                    {count} total incidents · pop. {(d.population / 1_000_000).toFixed(1)}M
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Map */}
      <section className="col-span-12 lg:col-span-9 bg-[#0a1020] relative overflow-hidden min-h-[600px]">
        <img
          src={karnatakaMap}
          alt="Karnataka tactical map"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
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

        {filtered.map((inc) => {
          const { x, y } = project(inc.lat, inc.lng);
          const critical = inc.severity === "CRITICAL" || inc.severity === "HIGH";
          return (
            <div
              key={inc.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
              style={{ top: `${y}%`, left: `${x}%` }}
            >
              <div
                className={`rounded-full ${critical ? "bg-accent size-2.5" : inc.severity === "MEDIUM" ? "bg-warning size-2" : "bg-muted-foreground size-1.5"}`}
              />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block min-w-[180px] bg-glass backdrop-blur-md border border-border text-[9px] font-display px-2 py-1.5 whitespace-nowrap z-20 shadow-2xl">
                <div className="font-bold uppercase text-accent">{inc.type}</div>
                <div className="text-muted-foreground">
                  {inc.severity} · {inc.status}
                </div>
                <div className="text-muted-foreground">
                  {new Date(inc.timestamp).toLocaleString("en-IN")}
                </div>
              </div>
            </div>
          );
        })}

        <div className="absolute top-4 left-4 font-display text-[9px] text-muted-foreground uppercase tracking-widest space-y-0.5">
          <div>KARNATAKA STATE · {DISTRICTS.length} DISTRICTS TRACKED</div>
          <div className="text-accent">{filtered.length} ACTIVE MARKERS</div>
        </div>

        <div className="absolute bottom-4 right-4 bg-glass backdrop-blur-md border border-border p-3 text-[10px] font-display uppercase tracking-wider space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-accent" />
            <span>High / Critical</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-warning" />
            <span>Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-muted-foreground" />
            <span>Low</span>
          </div>
        </div>
      </section>
    </div>
  );
}
