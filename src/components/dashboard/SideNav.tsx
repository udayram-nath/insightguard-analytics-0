export const NAV = [
  { id: "OVR", label: "Overview" },
  { id: "MAP", label: "Geospatial" },
  { id: "NET", label: "Network" },
  { id: "PRD", label: "Predictive" },
  { id: "CAS", label: "Cases" },
] as const;

export type NavId = (typeof NAV)[number]["id"];

export function SideNav({ active, onChange }: { active: NavId; onChange: (id: NavId) => void }) {
  return (
    <nav className="w-16 border-r border-border flex flex-col items-center py-6 gap-3 bg-black/20 shrink-0">
      {NAV.map((n) => {
        const isActive = n.id === active;
        return (
          <button
            key={n.id}
            onClick={() => onChange(n.id)}
            title={n.label}
            className={`size-10 rounded-sm flex items-center justify-center transition-colors ${
              isActive
                ? "bg-accent/10 border border-accent/30 text-accent"
                : "hover:bg-white/5 text-muted-foreground border border-transparent"
            }`}
          >
            <span className="text-[10px] font-display font-bold">{n.id}</span>
          </button>
        );
      })}
      <div className="mt-auto size-10 rounded-sm hover:bg-white/5 flex items-center justify-center text-muted-foreground">
        <span className="text-[10px] font-display font-bold">SET</span>
      </div>
    </nav>
  );
}
