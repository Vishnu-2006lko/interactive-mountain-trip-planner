import { findCurated, type CuratedRoute } from "./curated";
import { HUBS, STATIONS } from "./network";
import { PLACE_BY_ID, STATES } from "./places";
import type {
  CostBreakdown,
  CostTier,
  Hub,
  LastMileMode,
  LegIcon,
  LegKind,
  PathSegment,
  Place,
  PlanStep,
  Point,
  StateCode,
  Station,
  TravelStyle,
  TripPlan,
} from "./types";

/* ─────────────────────────── geometry helpers ─────────────────────────── */

type LL = { lat: number; lng: number };
type Node = Point & { elevation: number; state?: StateCode };

export function haversineKm(a: LL, b: LL): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

const round5 = (n: number) => Math.round(n / 5) * 5;
const roundKm = (n: number) => (n < 20 ? Math.round(n * 10) / 10 : Math.round(n));
/** Hill roads wind far more than the crow flies: deeper into the range ⇒ bigger factor. */
const roadFactor = (maxElev: number) => (maxElev < 800 ? 1.25 : maxElev < 1500 ? 1.45 : maxElev < 2200 ? 1.7 : 1.85);
const baseBusSpeed = (maxElev: number) => (maxElev < 800 ? 40 : maxElev < 1500 ? 28 : maxElev < 2200 ? 25 : 22);

/* ─────────────────────────── network lookups ─────────────────────────── */

export function hubOf(id: string): Hub {
  const h = HUBS[id];
  if (h) return h;
  const p = PLACE_BY_ID[id];
  if (!p) throw new Error(`Unknown hub ${id}`);
  return { id: p.id, name: `${p.name} Bus Stand`, lat: p.lat, lng: p.lng, state: p.state, elevation: p.elevation };
}

const hubNode = (h: Hub): Node => ({ name: h.name, lat: h.lat, lng: h.lng, elevation: h.elevation, state: h.state });
const placeNode = (p: Place): Node => ({ name: p.name, lat: p.lat, lng: p.lng, elevation: p.elevation, state: p.state });
const stationNode = (s: Station): Node => ({ name: s.name, lat: s.lat, lng: s.lng, elevation: s.elevation });

/* ─────────────────────────── draft steps ─────────────────────────── */

interface DraftLeg {
  type: "leg";
  kind: LegKind;
  icon: LegIcon;
  modeLabel: string;
  from: Point;
  to: Point;
  operator: string;
  service: string;
  distanceKm: number;
  durationMin: number;
  fare: number;
  note?: string;
}

interface DraftTransfer {
  type: "transfer";
  label: string;
  title: string;
  from: Point;
  to: Point;
  km: number;
  minutes: number;
  cost: number;
  mode: string;
  tip: string;
}

type Draft = DraftLeg | DraftTransfer;

const toPoint = (n: Point): Point => ({ name: n.name, lat: n.lat, lng: n.lng });
const roundMin = (m: number) => Math.max(5, Math.round(m / 5) * 5);

const HILL: StateCode[] = ["HP", "UK", "JK", "LA"];

function operatorState(a: Node, b: Node): StateCode {
  if (b.state && HILL.includes(b.state)) return b.state;
  if (a.state && HILL.includes(a.state)) return a.state;
  return b.state ?? a.state ?? "PB";
}

function busNames(state: StateCode) {
  const op = STATES[state].opShort;
  switch (state) {
    case "HP":
      return { ordinary: "HRTC Ordinary", deluxe: "HRTC Deluxe (2×2)", volvo: "HRTC Himsuta Volvo AC" };
    case "UK":
      return { ordinary: "Uttarakhand Roadways Ordinary", deluxe: "UTC Deluxe (2×2)", volvo: "UTC Volvo AC" };
    case "JK":
    case "LA":
      return { ordinary: "JKRTC Ordinary", deluxe: "JKRTC Deluxe", volvo: "JKRTC AC Deluxe" };
    default:
      return { ordinary: `${op} Ordinary`, deluxe: `${op} AC`, volvo: `${op} Volvo AC` };
  }
}

function busLeg(a: Node, b: Node, style: TravelStyle): DraftLeg {
  const maxE = Math.max(a.elevation, b.elevation);
  const km = Math.max(4, haversineKm(a, b) * roadFactor(maxE));
  const hill = maxE >= 800;
  const st = operatorState(a, b);
  const names = busNames(st);
  const speed = (baseBusSpeed(maxE) + Math.min(8, km / 60)) * (style === "comfort" ? 1.08 : 1);
  const minutes = (km / speed) * 60 + Math.floor(km / 120) * 15;

  let fare: number;
  let service: string;
  if (style === "budget") {
    fare = Math.max(20, round5(km * (hill ? 2.2 : 1.5)));
    service = names.ordinary;
  } else if (km > 150) {
    fare = Math.max(150, round5(km * 3.3 + 60));
    service = names.volvo;
  } else {
    fare = Math.max(120, round5(km * 2.9 + 30));
    service = names.deluxe;
  }

  return {
    type: "leg",
    kind: "bus",
    icon: "bus",
    modeLabel: `${STATES[st].opShort} Depot Bus`,
    from: toPoint(a),
    to: toPoint(b),
    operator: STATES[st].operator,
    service,
    distanceKm: roundKm(km),
    durationMin: roundMin(minutes),
    fare,
    note: km > 380 ? "Long hill haul: an overnight departure or a halfway night stop is common on this stretch." : undefined,
  };
}

function trainCore(a: Station, b: Station, style: TravelStyle): DraftLeg {
  const km = haversineKm(a, b) * 1.2;
  let service: string;
  let fare: number;
  let speed: number;
  if (style === "budget") {
    speed = 46;
    if (km <= 160) {
      service = "Express / DEMU · General (UR)";
      fare = Math.max(35, round5(km * 0.32 + 15));
    } else {
      service = "Mail/Express · Sleeper (SL)";
      fare = Math.max(150, round5(Math.max(km, 200) * 0.55 + 40));
    }
  } else {
    speed = 56;
    if (km <= 350) {
      service = "Day express · AC Chair Car (CC)";
      fare = Math.max(300, round5(km * 1.75 + 80));
    } else {
      service = "Superfast · AC 3-Tier (3A)";
      fare = Math.max(560, round5(Math.max(km, 300) * 1.5 + 90));
    }
  }
  return {
    type: "leg",
    kind: "train",
    icon: "train",
    modeLabel: "Train",
    from: toPoint(a),
    to: toPoint(b),
    operator: "Indian Railways",
    service,
    distanceKm: roundKm(km),
    durationMin: roundMin((km / speed) * 60 + 10),
    fare,
  };
}

function vandeBharatKashmir(a: Station, b: Station, style: TravelStyle): DraftLeg {
  return {
    type: "leg",
    kind: "train",
    icon: "train",
    modeLabel: "Train",
    from: toPoint(a),
    to: toPoint(b),
    operator: "Indian Railways · USBRL",
    service: style === "budget" ? "Vande Bharat (Katra–Srinagar) · AC Chair Car" : "Vande Bharat (Katra–Srinagar) · Executive Chair Car",
    distanceKm: 190,
    durationMin: 185,
    fare: style === "budget" ? 715 : 1320,
    note: "Crosses the Chenab Bridge (the world's highest railway arch) and the cable-stayed Anji Khad bridge.",
  };
}

function katraChange(): DraftTransfer {
  const s = STATIONS.SVDK;
  return {
    type: "transfer",
    label: "Same-station connection",
    title: "Change trains at SMVD Katra (SVDK)",
    from: toPoint(s),
    to: toPoint(s),
    km: 0,
    minutes: 90,
    cost: 0,
    mode: "Same station",
    tip: "Keep at least a 90-minute buffer between your incoming train and the Srinagar Vande Bharat. Boarding has airport-style baggage screening, so reach the platform 45 minutes early. Prepaid SIMs from other states stop working once you enter J&K.",
  };
}

function trainSteps(a: Station, b: Station, style: TravelStyle): Draft[] {
  const S = STATIONS;
  if (b.code === "SINA" && a.code !== "SVDK") return [trainCore(a, S.SVDK, style), katraChange(), vandeBharatKashmir(S.SVDK, b, style)];
  if (a.code === "SINA" && b.code !== "SVDK") return [vandeBharatKashmir(a, S.SVDK, style), katraChange(), trainCore(S.SVDK, b, style)];
  if ((a.code === "SINA" && b.code === "SVDK") || (a.code === "SVDK" && b.code === "SINA")) return [vandeBharatKashmir(a, b, style)];
  return [trainCore(a, b, style)];
}

function stationTransfer(st: Station, dir: "arrive" | "depart", style: TravelStyle): DraftTransfer {
  const stand = hubOf(st.stand);
  const t = st.transfer;
  const opt = t[style];
  const arrive = dir === "arrive";
  return {
    type: "transfer",
    label: arrive ? "Station → Bus stand" : "Bus stand → Station",
    title: arrive ? `${st.name} → ${stand.name}` : `${stand.name} → ${st.name}`,
    from: arrive ? toPoint(st) : toPoint(stand),
    to: arrive ? toPoint(stand) : toPoint(st),
    km: t.km,
    minutes: t.minutes,
    cost: opt.cost,
    mode: opt.mode,
    tip: t.tip,
  };
}

function lastMileLeg(a: Node, b: Node, mode: LastMileMode, style: TravelStyle): DraftLeg {
  const maxE = Math.max(a.elevation, b.elevation);
  const onFoot = mode === "trek" || mode === "walk";
  const km = Math.max(0.8, haversineKm(a, b) * (onFoot ? 1.5 : roadFactor(maxE)));
  const st = operatorState(a, b);
  const op = STATES[st].opShort;
  const taxi = { service: "Private taxi", fare: Math.max(300, round5(km * 24)), speed: 27, icon: "cab" as LegIcon };

  let service: string;
  let fare: number;
  let speed: number;
  let icon: LegIcon;
  let modeLabel = "Last-mile Cab/Bus";
  let operator = "Local transport";

  switch (mode) {
    case "trek":
      modeLabel = "Last-mile Trek";
      operator = "On foot";
      icon = "trek";
      speed = 2.3;
      service = style === "budget" ? "Self-guided trek" : "Guided trek with porter / pony";
      fare = style === "budget" ? 0 : round5(Math.max(800, km * 120));
      break;
    case "walk":
      modeLabel = "Last-mile Walk";
      operator = "On foot";
      icon = "walk";
      speed = 3.5;
      service = style === "budget" ? "Walk" : "Walk (porter for bags)";
      fare = style === "budget" ? 0 : 150;
      break;
    case "local-bus":
      if (style === "budget") {
        service = `${op} local bus`;
        fare = Math.max(15, round5(km * 2.4));
        speed = 20;
        icon = "bus";
        operator = STATES[st].operator;
      } else ({ service, fare, speed, icon } = taxi);
      break;
    case "shared-jeep":
      if (style === "budget") {
        service = "Shared jeep / Sumo (per seat)";
        fare = Math.max(40, round5(km * 3.5));
        speed = 24;
        icon = "jeep";
        operator = "Local jeep union";
      } else ({ service, fare, speed, icon } = taxi);
      break;
    case "cab":
    default:
      if (style === "budget") {
        service = "Shared taxi (per seat)";
        fare = Math.max(60, round5(km * 6));
        speed = 26;
        icon = "cab";
        operator = "Local taxi union";
      } else ({ service, fare, speed, icon } = taxi);
      break;
  }

  return {
    type: "leg",
    kind: "lastmile",
    icon,
    modeLabel,
    from: toPoint(a),
    to: toPoint(b),
    operator,
    service,
    distanceKm: roundKm(km),
    durationMin: roundMin((km / speed) * 60),
    fare,
  };
}

/* ─────────────────────────── assembly ─────────────────────────── */

function waitBefore(kind: LegKind) {
  return kind === "train" ? 25 : kind === "bus" ? 15 : 10;
}

function estimateMinutes(drafts: Draft[]): number {
  let t = 0;
  let first = true;
  for (const d of drafts) {
    if (d.type === "transfer") {
      t += d.minutes;
      continue;
    }
    t += (first ? 0 : waitBefore(d.kind)) + d.durationMin;
    first = false;
  }
  return t;
}

const HALT_COST: Record<TravelStyle, number> = { budget: 500, comfort: 1800 };
const ceil5 = (n: number) => Math.ceil(n / 5) * 5;

/**
 * Lays the drafts on a clock. With `halts`, hill buses/jeeps never leave after dark
 * and treks never start in the afternoon: a night-halt step is inserted instead.
 */
function assemble(drafts: Draft[], start: number, opts?: { halts?: boolean; style?: TravelStyle }) {
  let t = start;
  let first = true;
  let transport = 0;
  const steps: PlanStep[] = [];
  drafts.forEach((d, i) => {
    if (d.type === "transfer") {
      t += d.minutes;
      transport += d.cost;
      steps.push({ ...d, id: `s${i}` });
      return;
    }
    let depart = first ? t : ceil5(t + waitBefore(d.kind));
    if (opts?.halts && !first && d.kind !== "train" && d.icon !== "walk") {
      const tod = depart % 1440;
      const late = d.icon === "trek" ? tod >= 13 * 60 || tod < 5 * 60 : tod >= 18 * 60 + 30 || tod < 4 * 60 + 30;
      if (late) {
        const day = Math.floor(depart / 1440) + (tod >= 12 * 60 ? 1 : 0);
        const nextMorning = day * 1440 + 6 * 60;
        const cost = HALT_COST[opts.style ?? "budget"];
        steps.push({
          type: "transfer",
          id: `h${i}`,
          label: "Night halt",
          title: `Overnight at ${d.from.name}`,
          from: d.from,
          to: d.from,
          km: 0,
          minutes: nextMorning - t,
          cost,
          mode: opts.style === "comfort" ? "Hotel near the stand (included in transport)" : "Budget lodge near the stand (included in transport)",
          tip:
            d.icon === "trek"
              ? "Treks here start at first light, because afternoon weather turns fast and trails are unlit. Sleep at the road-head, register at the check-post and start by 6 AM."
              : "Hill buses and shared jeeps stop running after dark, and drivers avoid ghat roads at night. Stay near the stand and take the first departure (5:30–7 AM). Ask the night before which counter it leaves from.",
        });
        transport += cost;
        t = nextMorning;
        depart = nextMorning;
      }
    }
    const arrive = depart + d.durationMin;
    t = arrive;
    first = false;
    transport += d.fare;
    steps.push({ ...d, id: `s${i}`, departMin: depart, arriveMin: arrive });
  });
  return { steps, departMin: start, arriveMin: t, totalMin: t - start, transport };
}

function buildPath(steps: PlanStep[]): PathSegment[] {
  return steps
    .filter((s) => haversineKm(s.from, s.to) > 0.05)
    .map((s) => ({
      kind: s.type === "transfer" ? "transfer" : s.kind,
      from: [s.from.lat, s.from.lng] as [number, number],
      to: [s.to.lat, s.to.lng] as [number, number],
      fromName: s.from.name,
      toName: s.to.name,
    }));
}

const STAY: Record<CostTier, { budget: number; comfort: number; budgetLabel: string; comfortLabel: string }> = {
  city: { budget: 750, comfort: 3200, budgetLabel: "Budget hotel / hostel", comfortLabel: "3★ city hotel" },
  premium: { budget: 650, comfort: 4200, budgetLabel: "Hostel dorm / homestay", comfortLabel: "Boutique hill hotel" },
  standard: { budget: 500, comfort: 2800, budgetLabel: "Hostel dorm / guesthouse", comfortLabel: "Valley-view hotel" },
  remote: { budget: 600, comfort: 2200, budgetLabel: "Village homestay (dinner included)", comfortLabel: "Best homestay / camp in the valley" },
};

const FOOD: Record<CostTier, { budget: number; comfort: number; budgetLabel: string; comfortLabel: string }> = {
  city: { budget: 550, comfort: 1400, budgetLabel: "Dhabas, street food and city buses", comfortLabel: "Restaurants and app cabs" },
  premium: { budget: 700, comfort: 1700, budgetLabel: "Dhabas, Maggi points and local buses", comfortLabel: "Cafés and taxi sightseeing" },
  standard: { budget: 600, comfort: 1500, budgetLabel: "Thalis, momos and shared rides", comfortLabel: "Cafés and short taxi hops" },
  remote: { budget: 650, comfort: 1300, budgetLabel: "Homestay meals and shared jeeps", comfortLabel: "Homestay meals and hired jeep time" },
};

function insightsFor(to: Place, from: Place): string[] {
  const out: string[] = [];
  if (to.snow && to.season) out.push(`Snow window at ${to.name}: ${to.season}. Carry woollens, and grippy shoes for icy lanes.`);
  if (to.elevation >= 3000)
    out.push(`${to.name} sits at ${to.elevation.toLocaleString("en-IN")} m. Plan a slow first day to acclimatise and talk to a doctor about altitude sickness.`);
  if ((to.state === "JK" || to.state === "LA") && from.state !== "JK" && from.state !== "LA")
    out.push("Prepaid SIMs from other states don't work in J&K and Ladakh, so carry a postpaid connection.");
  if (to.kind === "pass" || ["chandratal", "pangong", "tsomoriri", "hanle", "turtuk", "nubra", "hunder", "khardungla"].includes(to.id))
    out.push("Permit or road-opening rules apply (Rohtang permit / Inner Line Permit). Check before you set out.");
  if (to.kind === "pilgrimage" && ["kedarnath", "badrinath", "gangotri", "yamunotri"].includes(to.id))
    out.push("Char Dham shrines open roughly May–Nov, and yatra registration is mandatory.");
  out.push("Hill buses thin out after dusk. Aim to reach your last leg before 6 PM.");
  return out;
}

function summarize(steps: PlanStep[], style: TravelStyle): string {
  const parts: string[] = [];
  for (const s of steps) {
    if (s.type !== "leg") continue;
    let label: string;
    if (s.kind === "train") label = s.service.includes("Vande Bharat") ? "Vande Bharat" : "Train";
    else if (s.kind === "bus") label = s.modeLabel.replace(" Depot Bus", " bus");
    else if (s.icon === "trek") label = "Trek";
    else if (s.icon === "walk") label = "Walk";
    else label = style === "budget" ? "Local ride" : "Cab";
    if (parts[parts.length - 1] !== label) parts.push(label);
  }
  return parts.join(" · ");
}

/* ─────────────────────────── curated & generic builders ─────────────────────────── */

function fromCurated(r: CuratedRoute, from: Place, to: Place, style: TravelStyle): TripPlan {
  const drafts: Draft[] = r.steps.map((s) => {
    if (s.type === "transfer") {
      const o = s[style];
      return { type: "transfer", label: s.label, title: s.title, from: s.from, to: s.to, km: s.km, minutes: o.minutes, cost: o.cost, mode: o.mode, tip: s.tip };
    }
    const o = s[style];
    return {
      type: "leg",
      kind: s.kind,
      icon: o.icon ?? s.icon,
      modeLabel: s.modeLabel,
      from: s.from,
      to: s.to,
      operator: s.operator,
      service: o.service,
      distanceKm: s.distanceKm,
      durationMin: o.durationMin,
      fare: o.fare,
      note: s.note,
    };
  });
  const a = assemble(drafts, r.start[style]);
  return {
    fromId: from.id,
    toId: to.id,
    fromName: from.name,
    toName: to.name,
    style,
    curated: true,
    summary: r.summary,
    steps: a.steps,
    departMin: a.departMin,
    arriveMin: a.arriveMin,
    totalMin: a.totalMin,
    oneWayTransport: a.transport,
    stay: { perNight: r.stay[style], label: style === "budget" ? r.stay.budgetLabel : r.stay.comfortLabel },
    food: { perDay: r.food[style], label: style === "budget" ? r.food.budgetLabel : r.food.comfortLabel },
    alternatives: r.alternatives,
    insights: insightsFor(to, from),
    path: buildPath(a.steps),
  };
}

function genericDrafts(from: Place, to: Place, style: TravelStyle): Draft[] {
  const direct = haversineKm(from, to);
  const involvesTrek = from.kind === "trek" || to.kind === "trek";

  // Neighbours: one simple local hop
  if (direct < 25) {
    const mode: LastMileMode = involvesTrek ? "trek" : direct < 1.5 ? "walk" : "local-bus";
    return [lastMileLeg(placeNode(from), placeNode(to), mode, style)];
  }

  const fHub = hubOf(from.hub);
  const tHub = hubOf(to.hub);
  const drafts: Draft[] = [];

  if (from.lastMile && haversineKm(from, fHub) > 1) drafts.push(lastMileLeg(placeNode(from), hubNode(fHub), from.lastMile, style));

  if (haversineKm(fHub, tHub) > 1) {
    const directBus = busLeg(hubNode(fHub), hubNode(tHub), style);
    // Direct state buses run within a hill state or between a plains city and the hills,
    // not between two different hill states (e.g. Manali → Mussoorie goes via the plains).
    const crossHillStates = HILL.includes(fHub.state) && HILL.includes(tHub.state) && fHub.state !== tHub.state && !(
      (fHub.state === "JK" && tHub.state === "LA") || (fHub.state === "LA" && tHub.state === "JK")
    );
    const allowDirect = directBus.distanceKm <= 650 && (!crossHillStates || directBus.distanceKm <= 150);

    let best: { steps: Draft[]; minutes: number } | null = null;
    for (const rsCode of from.rails) {
      for (const rtCode of to.rails) {
        if (rsCode === rtCode) continue;
        const rs = STATIONS[rsCode];
        const rt = STATIONS[rtCode];
        if (!rs || !rt) continue;
        if (haversineKm(rs, rt) * 1.2 < 80) continue;

        const seq: Draft[] = [];
        if (from.station !== rsCode) {
          const rsStand = hubOf(rs.stand);
          if (haversineKm(fHub, rsStand) > 2) seq.push(busLeg(hubNode(fHub), hubNode(rsStand), style));
          seq.push(stationTransfer(rs, "depart", style));
        }
        seq.push(...trainSteps(rs, rt, style));
        if (to.station !== rtCode) {
          seq.push(stationTransfer(rt, "arrive", style));
          const rtStand = hubOf(rt.stand);
          if (haversineKm(rtStand, tHub) > 2) seq.push(busLeg(hubNode(rtStand), hubNode(tHub), style));
        }
        const minutes = estimateMinutes(seq);
        if (!best || minutes < best.minutes) best = { steps: seq, minutes };
      }
    }

    if (best && (!allowDirect || best.minutes <= directBus.durationMin * 1.15)) drafts.push(...best.steps);
    else drafts.push(directBus);
  } else if (from.station && to.station && from.station !== to.station) {
    drafts.push(...trainSteps(STATIONS[from.station], STATIONS[to.station], style));
  }

  if (to.lastMile && haversineKm(tHub, to) > 1) drafts.push(lastMileLeg(hubNode(tHub), placeNode(to), to.lastMile, style));

  if (!drafts.length) drafts.push(lastMileLeg(placeNode(from), placeNode(to), "cab", style));
  return drafts;
}

function fromGeneric(from: Place, to: Place, style: TravelStyle): TripPlan {
  const budgetDrafts = genericDrafts(from, to, "budget");
  const drafts = style === "budget" ? budgetDrafts : genericDrafts(from, to, "comfort");
  const est = estimateMinutes(budgetDrafts);
  const start = est > 13 * 60 ? 5 * 60 : est > 8 * 60 ? 5 * 60 + 45 : 6 * 60 + 30;
  const a = assemble(drafts, start, { halts: true, style });
  const stay = STAY[to.cost];
  const food = FOOD[to.cost];

  const alternatives: string[] = [];
  if (a.totalMin > 15 * 60) alternatives.push("Break this journey with a night halfway. Hill roads after dark are slow and buses run thin.");
  if (["leh", "nubra", "pangong", "hunder", "turtuk", "tsomoriri", "hanle", "khardungla", "lamayuru", "alchi"].includes(to.id))
    alternatives.push("Leh Kushok Bakula Rimpochee airport is the quickest entry in winter, when roads over Zoji La and the Manali–Leh highway shut.");
  if (to.id === "gulmarg") alternatives.push("Book the Gulmarg Gondola online in advance. Phase 2 to Apharwat sells out on snowy weekends.");
  if (to.state === "UK" && to.kind === "pilgrimage") alternatives.push("Helicopter shuttles run to Kedarnath from Phata/Guptkashi in season. Book only on the official IRCTC heli portal.");

  return {
    fromId: from.id,
    toId: to.id,
    fromName: from.name,
    toName: to.name,
    style,
    curated: false,
    summary: summarize(a.steps, style),
    steps: a.steps,
    departMin: a.departMin,
    arriveMin: a.arriveMin,
    totalMin: a.totalMin,
    oneWayTransport: a.transport,
    stay: { perNight: stay[style], label: style === "budget" ? stay.budgetLabel : stay.comfortLabel },
    food: { perDay: food[style], label: style === "budget" ? food.budgetLabel : food.comfortLabel },
    alternatives,
    insights: insightsFor(to, from),
    path: buildPath(a.steps),
  };
}

/* ─────────────────────────── public API ─────────────────────────── */

export function planTrip(fromId: string, toId: string, style: TravelStyle): TripPlan | null {
  const from = PLACE_BY_ID[fromId];
  const to = PLACE_BY_ID[toId];
  if (!from || !to || from.id === to.id) return null;
  const curated = findCurated(fromId, toId);
  return curated ? fromCurated(curated, from, to, style) : fromGeneric(from, to, style);
}

export const MIN_DAYS = 1;
export const MAX_DAYS = 30;

export function clampDays(days: number): number {
  if (!Number.isFinite(days)) return 3;
  return Math.min(MAX_DAYS, Math.max(MIN_DAYS, Math.round(days)));
}

/** Round-trip transport + stay for (days − 1) nights + daily food/local + 10% emergency buffer */
export function computeCost(plan: TripPlan, days: number): CostBreakdown {
  const d = clampDays(days);
  const nights = Math.max(0, d - 1);
  const transport = plan.oneWayTransport * 2;
  const stay = nights * plan.stay.perNight;
  const food = d * plan.food.perDay;
  const subtotal = transport + stay + food;
  const emergency = Math.round(subtotal * 0.1);
  const total = subtotal + emergency;
  return { days: d, nights, transport, stay, food, subtotal, emergency, total, perDay: Math.round(total / d) };
}

export function isTravelStyle(v: unknown): v is TravelStyle {
  return v === "budget" || v === "comfort";
}
