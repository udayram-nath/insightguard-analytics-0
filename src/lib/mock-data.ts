// InsightGuard Analytics — deterministic mock intelligence dataset
// Seeded PRNG keeps the "generated" data stable across renders/reloads,
// which matters for a live demo where judges will refresh the page.

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(19842026);
const pick = <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const int = (min: number, max: number) => Math.floor(min + rand() * (max - min + 1));
const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

// ---------------------------------------------------------------------------
// Districts
// ---------------------------------------------------------------------------
export type District = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  population: number;
  urbanDensity: number; // 0-1
  incomeGini: number; // 0-1
  connectivity: number; // 0-1 (mobile/internet penetration proxy)
  unemploymentDelta: number; // 0-1 normalized YoY change
  migrantShift: number; // 0-1
};

export const DISTRICTS: District[] = [
  {
    id: "BLR-U",
    name: "Bengaluru Urban",
    lat: 12.9716,
    lng: 77.5946,
    population: 12_700_000,
    urbanDensity: 0.94,
    incomeGini: 0.61,
    connectivity: 0.96,
    unemploymentDelta: 0.42,
    migrantShift: 0.71,
  },
  {
    id: "MYS",
    name: "Mysuru",
    lat: 12.2958,
    lng: 76.6394,
    population: 3_100_000,
    urbanDensity: 0.58,
    incomeGini: 0.48,
    connectivity: 0.78,
    unemploymentDelta: 0.31,
    migrantShift: 0.24,
  },
  {
    id: "HBL",
    name: "Hubballi-Dharwad",
    lat: 15.3647,
    lng: 75.124,
    population: 1_900_000,
    urbanDensity: 0.66,
    incomeGini: 0.52,
    connectivity: 0.74,
    unemploymentDelta: 0.38,
    migrantShift: 0.29,
  },
  {
    id: "MNG",
    name: "Mangaluru",
    lat: 12.9141,
    lng: 74.856,
    population: 2_100_000,
    urbanDensity: 0.61,
    incomeGini: 0.44,
    connectivity: 0.91,
    unemploymentDelta: 0.22,
    migrantShift: 0.18,
  },
  {
    id: "BLG",
    name: "Belagavi",
    lat: 15.8497,
    lng: 74.4977,
    population: 2_500_000,
    urbanDensity: 0.4,
    incomeGini: 0.55,
    connectivity: 0.62,
    unemploymentDelta: 0.47,
    migrantShift: 0.33,
  },
  {
    id: "KLB",
    name: "Kalaburagi",
    lat: 17.3297,
    lng: 76.8343,
    population: 2_600_000,
    urbanDensity: 0.35,
    incomeGini: 0.58,
    connectivity: 0.51,
    unemploymentDelta: 0.55,
    migrantShift: 0.41,
  },
  {
    id: "SHV",
    name: "Shivamogga",
    lat: 13.9299,
    lng: 75.5681,
    population: 1_800_000,
    urbanDensity: 0.31,
    incomeGini: 0.41,
    connectivity: 0.58,
    unemploymentDelta: 0.19,
    migrantShift: 0.12,
  },
  {
    id: "TMK",
    name: "Tumakuru",
    lat: 13.3379,
    lng: 77.1173,
    population: 2_700_000,
    urbanDensity: 0.44,
    incomeGini: 0.46,
    connectivity: 0.64,
    unemploymentDelta: 0.27,
    migrantShift: 0.21,
  },
];

export const DISTRICT_NAMES = DISTRICTS.map((d) => d.name);

// ---------------------------------------------------------------------------
// Incidents (raw event stream the rest of the dashboard is derived from)
// ---------------------------------------------------------------------------
export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type IncidentType =
  | "Cyber Fraud"
  | "Vehicle Theft"
  | "Burglary"
  | "Assault"
  | "Financial Fraud"
  | "Narcotics"
  | "Missing Person"
  | "Public Disturbance";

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

const MO_BY_TYPE: Record<IncidentType, string[]> = {
  "Cyber Fraud": ["Social engineering", "Phishing link", "Fake KYC call", "OTP fraud"],
  "Vehicle Theft": ["Key duplication", "Tow-truck scam", "Parking lot lift", "GPS-disabled resale"],
  Burglary: ["Mechanical forced entry", "Window jimmy", "Lock bypass", "Insider tip-off"],
  Assault: ["Bar altercation", "Road rage", "Domestic dispute", "Gang confrontation"],
  "Financial Fraud": [
    "Ponzi recruitment",
    "Fake investment app",
    "Loan app harassment",
    "Shell transfer",
  ],
  Narcotics: ["Courier network", "Dark-web order", "Campus distribution", "Cross-border transit"],
  "Missing Person": [
    "Runaway minor",
    "Elder wandering",
    "Trafficking suspicion",
    "Voluntary disappearance",
  ],
  "Public Disturbance": ["Unlawful assembly", "Noise/traffic block", "Vandalism", "Market brawl"],
};

export type Incident = {
  id: string;
  type: IncidentType;
  district: string; // district id
  lat: number;
  lng: number;
  timestamp: string; // ISO
  severity: Severity;
  status: "OPEN" | "INVESTIGATING" | "RESOLVED";
  mo: string;
};

const NOW = new Date("2026-07-13T14:20:45+05:30");

function jitter(v: number, spread: number) {
  return v + (rand() - 0.5) * spread;
}

export const INCIDENTS: Incident[] = Array.from({ length: 420 }, (_, i) => {
  const district = pick(DISTRICTS);
  const type = pick(TYPES);
  const daysAgo = rand() * 30;
  const ts = new Date(NOW.getTime() - daysAgo * 86_400_000 - int(0, 86_400) * 1000);
  const severity: Severity = pick([
    "LOW",
    "LOW",
    "MEDIUM",
    "MEDIUM",
    "MEDIUM",
    "HIGH",
    "HIGH",
    "CRITICAL",
  ] as const);
  const status: Incident["status"] =
    daysAgo < 1
      ? pick(["OPEN", "INVESTIGATING"] as const)
      : pick(["INVESTIGATING", "RESOLVED", "RESOLVED"] as const);
  return {
    id: `INC-${String(10000 + i)}`,
    type,
    district: district.id,
    lat: jitter(district.lat, 0.45),
    lng: jitter(district.lng, 0.45),
    timestamp: ts.toISOString(),
    severity,
    status,
    mo: pick(MO_BY_TYPE[type]),
  };
});

export function incidentsByDistrict() {
  const map = new Map<string, Incident[]>();
  for (const d of DISTRICTS) map.set(d.id, []);
  for (const inc of INCIDENTS) map.get(inc.district)?.push(inc);
  return map;
}

export function districtRiskScore(districtId: string): number {
  const list = incidentsByDistrict().get(districtId) ?? [];
  const weight: Record<Severity, number> = { LOW: 1, MEDIUM: 2, HIGH: 4, CRITICAL: 7 };
  const recent = list.filter(
    (i) => NOW.getTime() - new Date(i.timestamp).getTime() < 7 * 86_400_000,
  );
  const raw = recent.reduce((s, i) => s + weight[i.severity], 0);
  return round(Math.min(10, raw / 12), 1);
}

// ---------------------------------------------------------------------------
// KPIs
// ---------------------------------------------------------------------------
export function computeKpis() {
  const last24h = INCIDENTS.filter(
    (i) => NOW.getTime() - new Date(i.timestamp).getTime() < 86_400_000,
  );
  const prev24h = INCIDENTS.filter((i) => {
    const dt = NOW.getTime() - new Date(i.timestamp).getTime();
    return dt >= 86_400_000 && dt < 2 * 86_400_000;
  });
  const delta =
    prev24h.length === 0
      ? 0
      : Math.round(((last24h.length - prev24h.length) / prev24h.length) * 100);
  const hotspots = DISTRICTS.filter((d) => districtRiskScore(d.id) >= 5).length;
  const highRisk = DISTRICTS.filter((d) => districtRiskScore(d.id) >= 7).length;
  const anomalies = INCIDENTS.filter(
    (i) =>
      i.severity === "CRITICAL" && NOW.getTime() - new Date(i.timestamp).getTime() < 3 * 86_400_000,
  ).length;

  return {
    totalIncidents24h: last24h.length,
    incidentsDelta: delta,
    activeHotspots: hotspots,
    highRiskDistricts: highRisk,
    anomaliesFlagged: anomalies,
  };
}

// ---------------------------------------------------------------------------
// Network / link analysis
// ---------------------------------------------------------------------------
export type NetworkNodeType = "SUSPECT" | "LOCATION" | "VICTIM" | "SYNDICATE";
export type NetworkNode = {
  id: string;
  label: string;
  type: NetworkNodeType;
  x: number;
  y: number;
  r: number;
  district: string;
  incidentCount: number;
  tags: string[];
  risk: "LOW" | "MEDIUM" | "HIGH";
};
export type NetworkEdge = {
  source: string;
  target: string;
  strength: "strong" | "weak";
  note: string;
};

export const NETWORK_NODES: NetworkNode[] = [
  {
    id: "R.Gowda",
    label: "R. Gowda",
    type: "SUSPECT",
    x: 50,
    y: 45,
    r: 14,
    district: "MYS",
    incidentCount: 14,
    tags: ["Forced entry", "Night ops", "Tech assist"],
    risk: "HIGH",
  },
  {
    id: "S.Raghavan",
    label: "S. Raghavan",
    type: "SUSPECT",
    x: 22,
    y: 25,
    r: 12,
    district: "BLR-U",
    incidentCount: 9,
    tags: ["Cyber fraud", "OTP scam"],
    risk: "HIGH",
  },
  {
    id: "K.Iyer",
    label: "K. Iyer",
    type: "SUSPECT",
    x: 78,
    y: 30,
    r: 10,
    district: "MNG",
    incidentCount: 5,
    tags: ["Financial fraud"],
    risk: "MEDIUM",
  },
  {
    id: "Loc-BLR-14",
    label: "Loc BLR-14",
    type: "LOCATION",
    x: 32,
    y: 70,
    r: 9,
    district: "BLR-U",
    incidentCount: 7,
    tags: ["Safehouse"],
    risk: "MEDIUM",
  },
  {
    id: "Loc-MYS-04",
    label: "Loc MYS-04",
    type: "LOCATION",
    x: 72,
    y: 72,
    r: 9,
    district: "MYS",
    incidentCount: 4,
    tags: ["Drop point"],
    risk: "LOW",
  },
  {
    id: "V-6621",
    label: "Victim 6621",
    type: "VICTIM",
    x: 88,
    y: 55,
    r: 7,
    district: "MNG",
    incidentCount: 1,
    tags: [],
    risk: "LOW",
  },
  {
    id: "V-6743",
    label: "Victim 6743",
    type: "VICTIM",
    x: 12,
    y: 55,
    r: 7,
    district: "BLR-U",
    incidentCount: 1,
    tags: [],
    risk: "LOW",
  },
  {
    id: "Syndicate-7G",
    label: "Syndicate 7G",
    type: "SYNDICATE",
    x: 50,
    y: 12,
    r: 10,
    district: "HBL",
    incidentCount: 22,
    tags: ["Cross-district", "Organized"],
    risk: "HIGH",
  },
];

export const NETWORK_EDGES: NetworkEdge[] = [
  {
    source: "R.Gowda",
    target: "S.Raghavan",
    strength: "strong",
    note: "Co-located 3x in last 30d",
  },
  { source: "R.Gowda", target: "K.Iyer", strength: "weak", note: "Shared burner number" },
  { source: "R.Gowda", target: "Loc-BLR-14", strength: "strong", note: "Registered visits" },
  { source: "R.Gowda", target: "Loc-MYS-04", strength: "weak", note: "Single CCTV hit" },
  {
    source: "R.Gowda",
    target: "Syndicate-7G",
    strength: "strong",
    note: "Financial transfer match",
  },
  { source: "S.Raghavan", target: "Loc-BLR-14", strength: "strong", note: "Primary residence" },
  { source: "S.Raghavan", target: "V-6743", strength: "weak", note: "Named in FIR" },
  { source: "K.Iyer", target: "V-6621", strength: "strong", note: "Named in FIR" },
  { source: "K.Iyer", target: "Loc-MYS-04", strength: "weak", note: "Transit ping" },
  { source: "Syndicate-7G", target: "K.Iyer", strength: "weak", note: "Suspected recruiter" },
];

// ---------------------------------------------------------------------------
// Predictive forecast (72h risk band per district, 14 buckets: 9 observed + 5 forecast)
// ---------------------------------------------------------------------------
export const FORECAST_BUCKETS = 14;
export const OBSERVED_LEN = 9;

export function districtForecast(districtId: string): number[] {
  const base = districtRiskScore(districtId) * 8 + 10;
  const s = districtId.charCodeAt(0) + districtId.charCodeAt(districtId.length - 1);
  return Array.from({ length: FORECAST_BUCKETS }, (_, i) => {
    const trend = i * (2.4 + (s % 5) * 0.4);
    const wobble = Math.sin(i * 0.9 + s) * 6;
    return Math.max(4, Math.min(96, Math.round(base * 0.4 + trend + wobble)));
  });
}

export const MODEL_METRICS = {
  version: "v2.4",
  confidence: 94.2,
  algorithm: "Gradient-boosted spatiotemporal ensemble",
  features: [
    "24h/7d incident velocity",
    "MO clustering",
    "Socio-economic index",
    "Historical seasonality",
    "Cross-district linkage graph",
  ],
  lastTrained: "2026-07-11T02:00:00+05:30",
  trainingIncidents: 18_420,
};

// ---------------------------------------------------------------------------
// Socio-economic correlation (district-level, feeds Overview + Predictive)
// ---------------------------------------------------------------------------
export function socioEconCorrelation() {
  return [
    {
      k: "Urban Density",
      v: round(avg(DISTRICTS.map((d) => d.urbanDensity))),
      tone: "foreground" as const,
    },
    {
      k: "Income Gini",
      v: round(avg(DISTRICTS.map((d) => d.incomeGini))),
      tone: "warning" as const,
    },
    {
      k: "Migrant Shift",
      v: round(avg(DISTRICTS.map((d) => d.migrantShift))),
      tone: "muted" as const,
    },
    {
      k: "Connectivity",
      v: round(avg(DISTRICTS.map((d) => d.connectivity))),
      tone: "success" as const,
    },
    {
      k: "Unemployment Δ",
      v: round(avg(DISTRICTS.map((d) => d.unemploymentDelta))),
      tone: "accent" as const,
    },
  ];
}
function avg(a: number[]) {
  return a.reduce((s, v) => s + v, 0) / a.length;
}

// ---------------------------------------------------------------------------
// Cases
// ---------------------------------------------------------------------------
export type CaseStatus = "OPEN" | "INVESTIGATING" | "PENDING_REVIEW" | "CLOSED";
export type CasePriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type Case = {
  id: string;
  title: string;
  district: string;
  status: CaseStatus;
  priority: CasePriority;
  officer: string;
  openedAt: string;
  linkedIncidents: string[];
  tags: string[];
};

const OFFICERS = [
  "Insp. A. Nandini",
  "Insp. R. Prakash",
  "SI M. Farooq",
  "SI D. Shetty",
  "Insp. L. Bhat",
  "SI T. Kulkarni",
];
const CASE_STATUSES: CaseStatus[] = ["OPEN", "INVESTIGATING", "PENDING_REVIEW", "CLOSED"];
const CASE_PRIORITIES: CasePriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export const CASES: Case[] = Array.from({ length: 36 }, (_, i) => {
  const linked = Array.from({ length: int(1, 4) }, () => pick(INCIDENTS));
  const type = linked[0].type;
  const district = pick(DISTRICTS);
  const opened = new Date(NOW.getTime() - int(0, 25) * 86_400_000);
  return {
    id: `CASE-${String(2026_0100 + i)}`,
    title: `${type} — ${district.name} cluster`,
    district: district.id,
    status: pick(CASE_STATUSES),
    priority: pick(CASE_PRIORITIES),
    officer: pick(OFFICERS),
    openedAt: opened.toISOString(),
    linkedIncidents: linked.map((l) => l.id),
    tags: [type, ...(rand() > 0.6 ? ["Repeat MO"] : [])],
  };
});

// ---------------------------------------------------------------------------
// Live feed (derived from most recent incidents)
// ---------------------------------------------------------------------------
export function liveFeed(limit = 8) {
  return [...INCIDENTS]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit)
    .map((i) => {
      const d = DISTRICTS.find((x) => x.id === i.district)!;
      const time = new Date(i.timestamp).toLocaleTimeString("en-IN", { hour12: false });
      const sevLabel =
        i.severity === "CRITICAL" || i.severity === "HIGH"
          ? "HIGH SEVERITY"
          : i.severity === "MEDIUM"
            ? "WARNING"
            : "NORMAL";
      const tone =
        i.severity === "CRITICAL" || i.severity === "HIGH"
          ? "accent"
          : i.severity === "MEDIUM"
            ? "warning"
            : "muted";
      return {
        id: i.id,
        time,
        sev: i.status === "RESOLVED" ? "RESOLVED" : sevLabel,
        tone: i.status === "RESOLVED" ? "success" : tone,
        body: `${i.type} reported in ${d.name}. MO: ${i.mo}. Status: ${i.status}.`,
      };
    });
}

// ---------------------------------------------------------------------------
// Spatiotemporal heat matrix (district × hour, last 24h) — derived from real incidents
// ---------------------------------------------------------------------------
export function heatMatrix() {
  const byDistrict = incidentsByDistrict();
  return DISTRICTS.map((d) => {
    const list = (byDistrict.get(d.id) ?? []).filter(
      (i) => NOW.getTime() - new Date(i.timestamp).getTime() < 86_400_000,
    );
    const hours = Array.from({ length: 24 }, () => 0);
    for (const inc of list) hours[new Date(inc.timestamp).getHours()] += 1;
    const max = Math.max(1, ...hours);
    return { district: d.name, values: hours.map((h) => round(h / max, 2)) };
  });
}
