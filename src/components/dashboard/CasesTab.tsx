import { useMemo, useState } from "react";
import { CASES, DISTRICTS, INCIDENTS, type CaseStatus, type CasePriority } from "@/lib/mock-data";

const districtById = Object.fromEntries(DISTRICTS.map((d) => [d.id, d]));
const incidentById = Object.fromEntries(INCIDENTS.map((i) => [i.id, i]));

const STATUSES: CaseStatus[] = ["OPEN", "INVESTIGATING", "PENDING_REVIEW", "CLOSED"];
const PRIORITIES: CasePriority[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

function statusTone(s: CaseStatus) {
  switch (s) {
    case "OPEN":
      return "accent";
    case "INVESTIGATING":
      return "warning";
    case "PENDING_REVIEW":
      return "muted";
    case "CLOSED":
      return "success";
  }
}
function priorityTone(p: CasePriority) {
  if (p === "CRITICAL" || p === "HIGH") return "accent";
  if (p === "MEDIUM") return "warning";
  return "muted";
}

export function CasesTab() {
  const [statusFilter, setStatusFilter] = useState<CaseStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<CasePriority | "ALL">("ALL");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return CASES.filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      if (priorityFilter !== "ALL" && c.priority !== priorityFilter) return false;
      if (
        query &&
        !c.title.toLowerCase().includes(query.toLowerCase()) &&
        !c.id.toLowerCase().includes(query.toLowerCase())
      )
        return false;
      return true;
    }).sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority));
  }, [statusFilter, priorityFilter, query]);

  const selected = selectedId ? CASES.find((c) => c.id === selectedId) : null;

  return (
    <div className="flex-1 grid grid-cols-12 gap-px bg-border overflow-hidden">
      <section
        className={`col-span-12 ${selected ? "lg:col-span-8" : "lg:col-span-12"} bg-background p-5 overflow-y-auto`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter text-accent">
            // Case Management · {filtered.length} of {CASES.length}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search case ID or title..."
              className="bg-white/5 border border-border text-[11px] px-2 py-1.5 font-display w-52"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CaseStatus | "ALL")}
              className="bg-white/5 border border-border text-[10px] px-2 py-1.5 font-display uppercase"
            >
              <option value="ALL">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as CasePriority | "ALL")}
              className="bg-white/5 border border-border text-[10px] px-2 py-1.5 font-display uppercase"
            >
              <option value="ALL">All priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border border-border overflow-hidden">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="bg-white/5 text-[9px] font-display uppercase tracking-wider text-muted-foreground">
                <th className="text-left px-3 py-2">Case ID</th>
                <th className="text-left px-3 py-2">Title</th>
                <th className="text-left px-3 py-2">District</th>
                <th className="text-left px-3 py-2">Priority</th>
                <th className="text-left px-3 py-2">Status</th>
                <th className="text-left px-3 py-2">Officer</th>
                <th className="text-left px-3 py-2">Opened</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const pTone = priorityTone(c.priority);
                const sTone = statusTone(c.status);
                return (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedId(c.id === selectedId ? null : c.id)}
                    className={`border-t border-border cursor-pointer transition-colors ${
                      selectedId === c.id ? "bg-accent/10" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <td className="px-3 py-2 font-display text-accent">{c.id}</td>
                    <td className="px-3 py-2">{c.title}</td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {districtById[c.district]?.name}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`text-[9px] font-display px-1.5 py-0.5 uppercase tracking-widest border ${
                          pTone === "accent"
                            ? "text-accent border-accent/30 bg-accent/10"
                            : pTone === "warning"
                              ? "text-warning border-warning/30 bg-warning/10"
                              : "text-muted-foreground border-border"
                        }`}
                      >
                        {c.priority}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`text-[9px] font-display px-1.5 py-0.5 uppercase tracking-widest border ${
                          sTone === "accent"
                            ? "text-accent border-accent/30 bg-accent/10"
                            : sTone === "warning"
                              ? "text-warning border-warning/30 bg-warning/10"
                              : sTone === "success"
                                ? "text-success border-success/30 bg-success/10"
                                : "text-muted-foreground border-border"
                        }`}
                      >
                        {c.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{c.officer}</td>
                    <td className="px-3 py-2 text-muted-foreground font-display">
                      {new Date(c.openedAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <aside className="col-span-12 lg:col-span-4 bg-background p-5 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[10px] font-display font-bold uppercase tracking-tighter text-accent">
              // Case Detail
            </h2>
            <button
              onClick={() => setSelectedId(null)}
              className="text-[9px] font-display text-muted-foreground uppercase hover:text-foreground"
            >
              Close ×
            </button>
          </div>
          <div className="border border-border bg-white/[0.02] p-4">
            <div className="font-display text-accent text-[11px]">{selected.id}</div>
            <h3 className="font-display font-bold text-base mt-1">{selected.title}</h3>
            <div className="text-[11px] text-muted-foreground mt-1">
              {districtById[selected.district]?.name}
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4 text-[10px] font-display">
              <div>
                <div className="text-muted-foreground uppercase">Priority</div>
                <div className="mt-0.5">{selected.priority}</div>
              </div>
              <div>
                <div className="text-muted-foreground uppercase">Status</div>
                <div className="mt-0.5">{selected.status.replace("_", " ")}</div>
              </div>
              <div>
                <div className="text-muted-foreground uppercase">Officer</div>
                <div className="mt-0.5">{selected.officer}</div>
              </div>
              <div>
                <div className="text-muted-foreground uppercase">Opened</div>
                <div className="mt-0.5">
                  {new Date(selected.openedAt).toLocaleDateString("en-IN")}
                </div>
              </div>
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
            // Linked Incidents ({selected.linkedIncidents.length})
          </h3>
          <div className="space-y-2">
            {selected.linkedIncidents.map((id) => {
              const inc = incidentById[id];
              if (!inc) return null;
              return (
                <div key={id} className="border border-border p-3 bg-white/[0.02]">
                  <div className="flex justify-between items-center">
                    <span className="font-display text-[10px] text-accent">{inc.id}</span>
                    <span className="text-[9px] font-display text-muted-foreground uppercase">
                      {inc.severity}
                    </span>
                  </div>
                  <div className="text-[11px] mt-1">{inc.type}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">MO: {inc.mo}</div>
                  <div className="text-[9px] text-muted-foreground font-display mt-1">
                    {new Date(inc.timestamp).toLocaleString("en-IN")}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}
    </div>
  );
}
