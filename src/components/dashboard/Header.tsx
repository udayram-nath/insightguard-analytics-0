import { useEffect, useState } from "react";

function useClock() {
  const [t, setT] = useState("14:20:45");
  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      setT(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`);
    };
    fmt();
    const id = setInterval(fmt, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function Header() {
  const clock = useClock();
  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-glass backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <div className="size-8 bg-accent flex items-center justify-center font-display font-bold text-xs tracking-tighter text-accent-foreground">
          KSP
        </div>
        <div className="h-4 w-px bg-border" />
        <h1 className="font-display text-sm font-bold tracking-tight uppercase">
          SCRB Karnataka
          <span className="text-muted-foreground font-normal ml-2">// Intelligence Hub</span>
        </h1>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-success shadow-[0_0_8px_var(--success)]" />
          <span className="font-display text-[10px] uppercase tracking-widest text-success">
            Live Connection: Active
          </span>
        </div>
        <div className="font-display text-[10px] text-muted-foreground uppercase">
          {clock} IST //{" "}
          {new Date()
            .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
            .toUpperCase()}
        </div>
      </div>
    </header>
  );
}
