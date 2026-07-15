import { useState } from "react";
import {
  DISTRICTS,
  districtForecast,
  districtRiskScore,
  MODEL_METRICS,
  OBSERVED_LEN,
} from "@/lib/mock-data";

function riskTone(v: number) {
  if (v >= 7) return "accent";
  if (v >= 5) return "warning";
  return "success";
}

export function PredictiveTab() {
  const [selected, setSelected] = useState(DISTRICTS[0].id);
  const district = DISTRICTS.find((d) => d.id === selected)!;
  const forecast = districtForecast(selected);
  const risk = districtRiskScore(selected);
  const tone = riskTone(risk);
  const peak = Math.max(...forecast);
  const peakDay = forecast.indexOf(peak) - OBSERVED_LEN + 1;

  return (
    <div className="flex-1 grid grid-cols-12 gap-px bg-border overflow-hidden">
      {/* District selector */}
      <aside className="col-span-12 lg:col-span-3 bg-background p-4 overflow-y-auto">
        <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter text-accent mb-3">
          // Select District
        </h2>
        <div className="space-y-2">
          {DISTRICTS.map((d) => {
            const v = districtRiskScore(d.id);
            const t = riskTone(v);
            const active = d.id === selected;
            return (
              <button
                key={d.id}
                onClick={() => setSelected(d.id)}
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
                    className={`text-[10px] font-display font-bold ${t === "accent" ? "text-accent" : t === "warning" ? "text-warning" : "text-success"}`}
                  >
                    {v.toFixed(1)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter mt-6 mb-3">
          // Model Metrics
        </h2>
        <div className="space-y-2 text-[10px] font-display">
          <div className="flex justify-between">
            <span className="text-muted-foreground uppercase">Version</span>
            <span>{MODEL_METRICS.version}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground uppercase">Confidence</span>
            <span className="text-success">{MODEL_METRICS.confidence}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground uppercase">Training set</span>
            <span>{MODEL_METRICS.trainingIncidents.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground uppercase">Last trained</span>
            <span>{new Date(MODEL_METRICS.lastTrained).toLocaleDateString("en-IN")}</span>
          </div>
          <div className="text-muted-foreground uppercase mt-2">Algorithm</div>
          <div className="text-foreground normal-case leading-relaxed">
            {MODEL_METRICS.algorithm}
          </div>
        </div>
      </aside>

      {/* Forecast detail */}
      <section className="col-span-12 lg:col-span-9 bg-background p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-display font-bold uppercase tracking-tight">
            {district.name}
          </h2>
          <span
            className={`text-sm font-display font-bold ${tone === "accent" ? "text-accent" : tone === "warning" ? "text-warning" : "text-success"}`}
          >
            {risk.toFixed(1)}/10 composite risk
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground mb-6">
          72-hour forward risk projection derived from incident velocity, MO clustering, and
          socio-economic indicators.
        </p>

        <div className="border border-border bg-white/[0.02] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-display font-bold uppercase tracking-widest text-accent">
              // Risk Index Timeline
            </h3>
            <span className="text-[9px] font-display text-muted-foreground uppercase">
              Peak forecast: day {peakDay >= 0 ? `+${peakDay}` : peakDay} · index {peak}
            </span>
          </div>
          <div className="h-56 flex items-end gap-1.5 relative">
            <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
            <div className="absolute inset-x-0 top-1/4 h-px bg-border/50" />
            {forecast.map((v, i) => {
              const isForecast = i >= OBSERVED_LEN;
              return (
                <div
                  key={i}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <div className="absolute -top-5 text-[8px] font-display text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                    {v}
                  </div>
                  <div
                    className={`w-full transition-all ${isForecast ? "bg-accent/25 border border-accent/40 border-dashed" : "bg-foreground/70"}`}
                    style={{ height: `${v}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[9px] font-display text-muted-foreground mt-3 uppercase tracking-wider">
            <span>−{OBSERVED_LEN}d</span>
            <span>today</span>
            <span className="text-accent">+{forecast.length - OBSERVED_LEN}d forecast →</span>
          </div>
        </div>

        <h3 className="text-[10px] font-display font-bold uppercase tracking-widest mt-6 mb-3">
          // Contributing Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {MODEL_METRICS.features.map((f) => (
            <div key={f} className="border border-border bg-white/[0.02] px-3 py-2 text-[11px]">
              {f}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3 mt-6">
          <div className="border border-border p-3 bg-white/[0.02]">
            <div className="text-[9px] font-display text-muted-foreground uppercase tracking-wider">
              Urban density
            </div>
            <div className="text-lg font-display font-bold mt-1">
              {(district.urbanDensity * 100).toFixed(0)}%
            </div>
          </div>
          <div className="border border-border p-3 bg-white/[0.02]">
            <div className="text-[9px] font-display text-muted-foreground uppercase tracking-wider">
              Income Gini
            </div>
            <div className="text-lg font-display font-bold mt-1">
              {district.incomeGini.toFixed(2)}
            </div>
          </div>
          <div className="border border-border p-3 bg-white/[0.02]">
            <div className="text-[9px] font-display text-muted-foreground uppercase tracking-wider">
              Unemployment Δ
            </div>
            <div className="text-lg font-display font-bold mt-1 text-warning">
              +{(district.unemploymentDelta * 100).toFixed(0)}%
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
