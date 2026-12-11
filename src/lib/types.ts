export type StateCode =
  | "HP" | "UK" | "JK" | "LA" | "PB" | "CH" | "HR" | "DL" | "UP"
  | "AP" | "AR" | "AS" | "BR" | "CG" | "GA" | "GJ" | "JH" | "KA" | "KL"
  | "MP" | "MH" | "MN" | "ML" | "MZ" | "NL" | "OD" | "RJ" | "SK" | "TN"
  | "TS" | "TR" | "WB" | "AN" | "DN" | "LD" | "PY";

export type PlaceKind =
  | "gateway"
  | "hill-station"
  | "town"
  | "village"
  | "valley"
  | "pass"
  | "lake"
  | "trek"
  | "pilgrimage";

export type TravelStyle = "budget" | "comfort";
export type LastMileMode = "local-bus" | "shared-jeep" | "cab" | "trek" | "walk";
export type CostTier = "city" | "premium" | "standard" | "remote";
export type Tier = 1 | 2 | 3;

export interface Place {
  id: string;
  name: string;
  state: StateCode;
  district: string;
  lat: number;
  lng: number;
  /** metres above sea level */
  elevation: number;
  kind: PlaceKind;
  /** 1 = major (labelled early), 3 = small village (labelled only when zoomed in) */
  tier: Tier;
  snow: boolean;
  season?: string;
  blurb: string;
  /** candidate railheads, best first */
  rails: string[];
  /** bus terminus serving the place (hub id or place id) */
  hub: string;
  /** how to cover hub -> place, when the hub is elsewhere */
  lastMile?: LastMileMode;
  /** the place itself has this railway station */
  station?: string;
  cost: CostTier;
}

export interface Point {
  name: string;
  lat: number;
  lng: number;
}

export interface TransferOption {
  mode: string;
  cost: number;
}

export interface Station {
  code: string;
  name: string;
  lat: number;
  lng: number;
  elevation: number;
  /** hub id of the bus stand you transfer to */
  stand: string;
  transfer: {
    km: number;
    minutes: number;
    budget: TransferOption;
    comfort: TransferOption;
    tip: string;
  };
}

export interface Hub {
  id: string;
  name: string;
  lat: number;
  lng: number;
  state: StateCode;
  elevation: number;
}

export type LegKind = "train" | "bus" | "lastmile";
export type LegIcon = "train" | "bus" | "cab" | "jeep" | "trek" | "walk" | "lift";

export interface PlanLeg {
  type: "leg";
  id: string;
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
  departMin: number;
  arriveMin: number;
  note?: string;
}

export interface PlanTransfer {
  type: "transfer";
  id: string;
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

export type PlanStep = PlanLeg | PlanTransfer;

export interface PathSegment {
  kind: LegKind | "transfer";
  from: [number, number];
  to: [number, number];
  fromName: string;
  toName: string;
}

export interface TripPlan {
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  style: TravelStyle;
  curated: boolean;
  summary: string;
  steps: PlanStep[];
  departMin: number;
  arriveMin: number;
  totalMin: number;
  oneWayTransport: number;
  stay: { perNight: number; label: string };
  food: { perDay: number; label: string };
  alternatives: string[];
  insights: string[];
  path: PathSegment[];
}

export interface CostBreakdown {
  days: number;
  nights: number;
  transport: number;
  stay: number;
  food: number;
  subtotal: number;
  emergency: number;
  total: number;
  perDay: number;
}
