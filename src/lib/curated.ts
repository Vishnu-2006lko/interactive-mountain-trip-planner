import { HUBS, STATIONS } from "./network";
import { PLACE_BY_ID } from "./places";
import type { LegIcon, LegKind, Point } from "./types";

export interface CuratedStyleSpec {
  service: string;
  durationMin: number;
  fare: number;
  icon?: LegIcon;
}

export interface CuratedLeg {
  type: "leg";
  kind: LegKind;
  icon: LegIcon;
  modeLabel: string;
  from: Point;
  to: Point;
  operator: string;
  distanceKm: number;
  note?: string;
  budget: CuratedStyleSpec;
  comfort: CuratedStyleSpec;
}

export interface CuratedTransfer {
  type: "transfer";
  label: string;
  title: string;
  from: Point;
  to: Point;
  km: number;
  tip: string;
  budget: { mode: string; cost: number; minutes: number };
  comfort: { mode: string; cost: number; minutes: number };
}

export interface CuratedRoute {
  from: string;
  to: string;
  summary: string;
  start: { budget: number; comfort: number };
  steps: Array<CuratedLeg | CuratedTransfer>;
  stay: { budget: number; comfort: number; budgetLabel: string; comfortLabel: string };
  food: { budget: number; comfort: number; budgetLabel: string; comfortLabel: string };
  alternatives: string[];
}

const pt = (name: string, src: { lat: number; lng: number }): Point => ({ name, lat: src.lat, lng: src.lng });
const hm = (h: number, m: number) => h * 60 + m;

// Points
const JUC = pt("Jalandhar City (JUC)", STATIONS.JUC);
const PTKC = pt("Pathankot Cantt (PTKC)", STATIONS.PTK);
const PTK_ISBT = pt("Pathankot ISBT", HUBS["pathankot-isbt"]);
const DHM_ISBT = pt("Dharamshala ISBT", HUBS["dharamshala-isbt"]);
const MCLEOD = pt("McLeod Ganj Main Square", PLACE_BY_ID.mcleodganj);
const BANIKHET = pt("Banikhet junction", { lat: 32.5575, lng: 75.989 });
const DALHOUSIE = pt("Dalhousie (Gandhi Chowk)", PLACE_BY_ID.dalhousie);
const CDG = pt("Chandigarh Jn (CDG)", STATIONS.CDG);
const CDG_ISBT = pt("Chandigarh ISBT Sector 43", HUBS["chandigarh-isbt"]);
const SHIMLA_ISBT = pt("Shimla ISBT (Tutikandi)", HUBS["shimla-isbt"]);
const SHIMLA_MALL = pt("The Mall, Shimla (via Lift)", PLACE_BY_ID.shimla);
const AADR = pt("Amb Andaura (AADR)", STATIONS.AADR);
const AMB_BS = pt("Amb Bus Stand", HUBS["amb-bs"]);
const KLK = pt("Kalka (KLK)", STATIONS.KLK);
const KLK_BS = pt("Kalka Bus Stand", HUBS["kalka-bs"]);

// Reusable pieces
const trainJucPtk: CuratedLeg = {
  type: "leg",
  kind: "train",
  icon: "train",
  modeLabel: "Train",
  from: JUC,
  to: PTKC,
  operator: "Indian Railways",
  distanceKm: 112,
  budget: { service: "Jalandhar City–Pathankot DEMU · General (UR)", durationMin: 150, fare: 35 },
  comfort: { service: "Jammu Tawi–bound Superfast · AC 3-Tier (3A)", durationMin: 115, fare: 505 },
  note: "Unreserved tickets on the UTS app let you skip the counter queue. 3A fares carry a 300 km minimum charge.",
};

const ptkTransfer = (tip: string): CuratedTransfer => ({
  type: "transfer",
  label: "Station → Bus stand",
  title: "Pathankot station → Pathankot ISBT",
  from: PTKC,
  to: PTK_ISBT,
  km: 4,
  budget: { mode: "Shared e-rickshaw", cost: 30, minutes: 20 },
  comfort: { mode: "Pre-paid auto", cost: 150, minutes: 15 },
  tip,
});

const dharamshalaToMcleodTransfer: CuratedTransfer = {
  type: "transfer",
  label: "Bus stand → Last mile",
  title: "Dharamshala ISBT → McLeod Ganj connections",
  from: DHM_ISBT,
  to: DHM_ISBT,
  km: 0,
  budget: { mode: "Same bus stand", cost: 0, minutes: 5 },
  comfort: { mode: "Taxi stand outside ISBT", cost: 0, minutes: 5 },
  tip: "Local HRTC buses to McLeod Ganj leave from this ISBT every 20–30 minutes until about 7 PM (₹20). After dark it's taxis only, at the union's fixed fare of ₹350–400. For the views, take the Dharamshala Skyway ropeway from near Kotwali Bazaar: about 10 minutes up for roughly ₹300, facing the Dhauladhar.",
};

const lastMileMcleod: CuratedLeg = {
  type: "leg",
  kind: "lastmile",
  icon: "bus",
  modeLabel: "Last-mile Cab/Bus",
  from: DHM_ISBT,
  to: MCLEOD,
  operator: "HRTC local / Dharamshala taxi union",
  distanceKm: 9.5,
  budget: { service: "HRTC local bus to McLeod Ganj", durationMin: 35, fare: 20, icon: "bus" },
  comfort: { service: "Taxi (union fixed fare)", durationMin: 25, fare: 400, icon: "cab" },
  note: "The road climbs 600 m in 9 km. Buses drop you at the main square beside the bus stand.",
};

const busPtkBanikhet: CuratedLeg = {
  type: "leg",
  kind: "bus",
  icon: "bus",
  modeLabel: "HRTC Depot Bus",
  from: PTK_ISBT,
  to: BANIKHET,
  operator: "HRTC · Chamba-bound",
  distanceKm: 78,
  budget: { service: "HRTC Ordinary (Chamba-bound, via Banikhet)", durationMin: 210, fare: 160 },
  comfort: { service: "HRTC Deluxe (2×2)", durationMin: 190, fare: 260 },
  note: "The climb starts after Dunera. Keep motion-sickness tablets handy for the last 40 km of bends.",
};

const banikhetTransfer: CuratedTransfer = {
  type: "transfer",
  label: "Bus stop → Last mile",
  title: "Banikhet junction → Dalhousie",
  from: BANIKHET,
  to: BANIKHET,
  km: 0,
  budget: { mode: "Change at the chowk", cost: 0, minutes: 5 },
  comfort: { mode: "Taxi stand at the chowk", cost: 0, minutes: 5 },
  tip: "Banikhet is a busy junction 6 km before Dalhousie. Shared taxis wait at the chowk (₹30–40 a seat), and local HRTC buses run about every 30 minutes (₹15). Dalhousie bus stand sits below Subhash Chowk, and Gandhi Chowk is a steep 15-minute walk up. Porters ask ₹100–150 per bag.",
};

const lastMileDalhousie: CuratedLeg = {
  type: "leg",
  kind: "lastmile",
  icon: "cab",
  modeLabel: "Last-mile Cab/Bus",
  from: BANIKHET,
  to: DALHOUSIE,
  operator: "Local taxi union / HRTC local",
  distanceKm: 7,
  budget: { service: "Shared taxi (per seat)", durationMin: 25, fare: 40, icon: "cab" },
  comfort: { service: "Private taxi to your hotel", durationMin: 18, fare: 350, icon: "cab" },
};

const cdgTransfer: CuratedTransfer = {
  type: "transfer",
  label: "Station → Bus stand",
  title: "Chandigarh station → ISBT Sector 43",
  from: CDG,
  to: CDG_ISBT,
  km: 11,
  budget: { mode: "CTU local bus", cost: 20, minutes: 35 },
  comfort: { mode: "Prepaid auto / app cab", cost: 230, minutes: 25 },
  tip: STATIONS.CDG.transfer.tip,
};

const shimlaMallTransfer: CuratedTransfer = {
  type: "transfer",
  label: "Bus stand → Last mile",
  title: "Shimla ISBT (Tutikandi) → The Mall",
  from: SHIMLA_ISBT,
  to: SHIMLA_ISBT,
  km: 0,
  budget: { mode: "Local bus bay at ISBT", cost: 0, minutes: 5 },
  comfort: { mode: "Taxi stand at ISBT", cost: 0, minutes: 5 },
  tip: "The ISBT is about 4 km below the Mall, and private vehicles can't drive onto the Mall or the Ridge. Take an HRTC local bus to the Lift stop on Cart Road (₹10–15), then the public lift (₹20 a person, two stages) up to the Mall. Taxis at the ISBT may quote ₹500; ₹250–300 to the Lift is fair. Porters charge about ₹150–200 for heavy bags.",
};

const lastMileShimla: CuratedLeg = {
  type: "leg",
  kind: "lastmile",
  icon: "lift",
  modeLabel: "Last-mile Cab/Bus",
  from: SHIMLA_ISBT,
  to: SHIMLA_MALL,
  operator: "HRTC local + Shimla public lift",
  distanceKm: 4.5,
  budget: { service: "HRTC local bus to Lift + public lift", durationMin: 35, fare: 35, icon: "lift" },
  comfort: { service: "Taxi to Lift + public lift", durationMin: 25, fare: 320, icon: "cab" },
};

const mcleodStay = {
  budget: 550,
  comfort: 3200,
  budgetLabel: "Hostel dorm in Bhagsu / Dharamkot",
  comfortLabel: "Boutique hotel with a Dhauladhar view",
};
const mcleodFood = {
  budget: 600,
  comfort: 1500,
  budgetLabel: "Thukpa, momos and dhaba thalis, plus local rides",
  comfortLabel: "Cafés, Tibetan kitchens and short taxi hops",
};
const dalhousieStay = {
  budget: 600,
  comfort: 3000,
  budgetLabel: "Guesthouse near Subhash Chowk",
  comfortLabel: "Colonial heritage hotel",
};
const dalhousieFood = {
  budget: 600,
  comfort: 1400,
  budgetLabel: "Dhaba meals, chai and shared taxis",
  comfortLabel: "Mall-road cafés and a Khajjiar taxi day",
};
const shimlaStay = {
  budget: 700,
  comfort: 4200,
  budgetLabel: "Hostel / budget hotel near Lakkar Bazaar",
  comfortLabel: "Heritage hotel on the Mall",
};
const shimlaFood = {
  budget: 700,
  comfort: 1800,
  budgetLabel: "Siddu, chana-kulcha and Mall-road chai",
  comfortLabel: "Café Simla Times, Indian Coffee House and cabs",
};

const PTK_TIP_DHARAMSHALA = STATIONS.PTK.transfer.tip;
const PTK_TIP_DALHOUSIE =
  "Most expresses stop at Pathankot Cantt (PTKC), about 5 km from the ISBT. DEMUs end at Pathankot Jn (PTK), a 10-minute walk away. Only a handful of direct Dalhousie buses run in the morning and early afternoon, but any Chamba-bound HRTC bus can drop you at Banikhet instead. Ignore touts quoting ₹2,500+ for a 'Dalhousie drop'.";

export const CURATED: CuratedRoute[] = [
  {
    from: "jalandhar",
    to: "mcleodganj",
    summary: "Train to Pathankot · HRTC up the Kangra valley · local bus to Upper Dharamshala",
    start: { budget: hm(6, 10), comfort: hm(7, 5) },
    steps: [
      trainJucPtk,
      ptkTransfer(PTK_TIP_DHARAMSHALA),
      {
        type: "leg",
        kind: "bus",
        icon: "bus",
        modeLabel: "HRTC Depot Bus",
        from: PTK_ISBT,
        to: DHM_ISBT,
        operator: "HRTC · Dharamshala depot",
        distanceKm: 88,
        budget: { service: "HRTC Ordinary (via Nurpur)", durationMin: 225, fare: 180 },
        comfort: { service: "HRTC Deluxe AC (2×2)", durationMin: 205, fare: 310 },
        note: "Take a left-side window: the snow-streaked Dhauladhar rises ahead for the last hour.",
      },
      dharamshalaToMcleodTransfer,
      lastMileMcleod,
    ],
    stay: mcleodStay,
    food: mcleodFood,
    alternatives: [
      "A direct HRTC/Punbus bus from Jalandhar to Dharamshala runs all day (~5 h, ₹290 ordinary). It's the simplest option with heavy bags.",
      "Kangra Airport (Gaggal) is 15 km from McLeod Ganj. Taxis charge about ₹900–1,100.",
      "The Triund trek starts just above McLeod Ganj. Add a day for the overnight camp on the ridge.",
    ],
  },
  {
    from: "jalandhar",
    to: "dalhousie",
    summary: "Train to Pathankot · Chamba-bound HRTC to Banikhet · shared taxi up to Gandhi Chowk",
    start: { budget: hm(6, 10), comfort: hm(7, 5) },
    steps: [trainJucPtk, ptkTransfer(PTK_TIP_DALHOUSIE), busPtkBanikhet, banikhetTransfer, lastMileDalhousie],
    stay: dalhousieStay,
    food: dalhousieFood,
    alternatives: [
      "Khajjiar (22 km) makes a perfect half-day: a shared taxi costs about ₹100 a seat, or take the HRTC Chamba bus via Khajjiar.",
      "A direct HRTC bus from Jalandhar to Dalhousie runs once or twice a day (~6 h). Check the HRTC online booking portal.",
      "Snow usually dusts Dalhousie from late December to February. Dainkund peak, above Lakkar Mandi, gets it first.",
    ],
  },
  {
    from: "jalandhar",
    to: "shimla",
    summary: "Intercity to Chandigarh · HRTC from ISBT-43 · local bus + public lift to the Mall",
    start: { budget: hm(5, 50), comfort: hm(6, 30) },
    steps: [
      {
        type: "leg",
        kind: "train",
        icon: "train",
        modeLabel: "Train",
        from: JUC,
        to: CDG,
        operator: "Indian Railways",
        distanceKm: 165,
        budget: { service: "Amritsar–Chandigarh Intercity · Second Sitting (2S)", durationMin: 190, fare: 105 },
        comfort: { service: "Amritsar–Chandigarh Superfast · AC Chair Car (CC)", durationMin: 165, fare: 385 },
        note: "Book 2S seats on IRCTC; reserved seats sell out on Friday evenings.",
      },
      cdgTransfer,
      {
        type: "leg",
        kind: "bus",
        icon: "bus",
        modeLabel: "HRTC Depot Bus",
        from: CDG_ISBT,
        to: SHIMLA_ISBT,
        operator: "HRTC · Shimla depot",
        distanceKm: 115,
        budget: { service: "HRTC Ordinary", durationMin: 250, fare: 270 },
        comfort: { service: "HRTC Himsuta Volvo AC", durationMin: 220, fare: 540 },
        note: "Carry motion-sickness tablets for the Dharampur–Solan bends.",
      },
      shimlaMallTransfer,
      lastMileShimla,
    ],
    stay: shimlaStay,
    food: shimlaFood,
    alternatives: [
      "Swap the bus for the UNESCO Kalka–Shimla toy train: 96 km, 102 tunnels and about 5½ hours of nostalgia. Book weeks ahead in snow season.",
      "Kufri and Narkanda (snow points) are 16 km and 62 km beyond Shimla, and HRTC Rampur-bound buses stop at both.",
      "HRTC suspends upper routes during heavy snowfall, so check route updates before you leave.",
    ],
  },
  {
    from: "chandigarh",
    to: "mcleodganj",
    summary: "Train to Amb Andaura · HRTC via Chintpurni & Kangra · local bus up the hill",
    start: { budget: hm(7, 40), comfort: hm(8, 45) },
    steps: [
      {
        type: "leg",
        kind: "train",
        icon: "train",
        modeLabel: "Train",
        from: CDG,
        to: AADR,
        operator: "Indian Railways",
        distanceKm: 150,
        budget: { service: "Una Himachal Jan Shatabdi · Second Sitting (2S)", durationMin: 185, fare: 115 },
        comfort: { service: "Vande Bharat (New Delhi–Amb Andaura) · AC Chair Car", durationMin: 130, fare: 575 },
        note: "Amb Andaura is Himachal's broad-gauge terminus, and trains are rarely crowded beyond Una.",
      },
      {
        type: "transfer",
        label: "Station → Bus stand",
        title: "Amb Andaura station → Amb Bus Stand",
        from: AADR,
        to: AMB_BS,
        km: 3,
        budget: { mode: "Shared auto", cost: 20, minutes: 15 },
        comfort: { mode: "Taxi", cost: 150, minutes: 10 },
        tip: STATIONS.AADR.transfer.tip,
      },
      {
        type: "leg",
        kind: "bus",
        icon: "bus",
        modeLabel: "HRTC Depot Bus",
        from: AMB_BS,
        to: DHM_ISBT,
        operator: "HRTC · Dharamshala depot",
        distanceKm: 105,
        budget: { service: "HRTC Ordinary (via Chintpurni, Kangra)", durationMin: 230, fare: 230 },
        comfort: { service: "HRTC Deluxe (2×2)", durationMin: 210, fare: 350 },
        note: "Chintpurni temple traffic can add 30–45 minutes on Sundays and during Navratri.",
      },
      dharamshalaToMcleodTransfer,
      lastMileMcleod,
    ],
    stay: mcleodStay,
    food: mcleodFood,
    alternatives: [
      "The overnight HRTC Volvo from ISBT-43 to Dharamshala/McLeod Ganj (~7–8 h, ₹800–950) saves a hotel night.",
      "Kangra Airport (Gaggal) is 15 km from McLeod Ganj. Taxis charge about ₹900–1,100.",
      "Bir Billing (paragliding) is 70 km east, an easy add-on by HRTC bus via Baijnath.",
    ],
  },
  {
    from: "chandigarh",
    to: "dalhousie",
    summary: "Train via Ludhiana to Pathankot · HRTC to Banikhet · shared taxi to Gandhi Chowk",
    start: { budget: hm(5, 15), comfort: hm(6, 0) },
    steps: [
      {
        type: "leg",
        kind: "train",
        icon: "train",
        modeLabel: "Train",
        from: CDG,
        to: PTKC,
        operator: "Indian Railways",
        distanceKm: 275,
        budget: { service: "Jammu-bound Express via Ludhiana · Sleeper (SL)", durationMin: 340, fare: 205 },
        comfort: { service: "Superfast via Ludhiana · AC 3-Tier (3A)", durationMin: 290, fare: 585 },
        note: "Pick a train that reaches Pathankot Cantt before 11 AM so you catch a daylight bus up.",
      },
      ptkTransfer(PTK_TIP_DALHOUSIE),
      busPtkBanikhet,
      banikhetTransfer,
      lastMileDalhousie,
    ],
    stay: dalhousieStay,
    food: dalhousieFood,
    alternatives: [
      "A direct HRTC bus from Chandigarh to Dalhousie (ISBT-43, ~8–9 h) avoids the train change.",
      "Khajjiar (22 km) makes a perfect half-day: a shared taxi costs about ₹100 a seat.",
    ],
  },
  {
    from: "chandigarh",
    to: "shimla",
    summary: "Local train to Kalka · HRTC up the Shivaliks · local bus + public lift to the Mall",
    start: { budget: hm(6, 20), comfort: hm(7, 0) },
    steps: [
      {
        type: "leg",
        kind: "train",
        icon: "train",
        modeLabel: "Train",
        from: CDG,
        to: KLK,
        operator: "Indian Railways",
        distanceKm: 27,
        budget: { service: "Kalka-bound Passenger · General (UR)", durationMin: 45, fare: 15 },
        comfort: { service: "Kalka Shatabdi connection · AC Chair Car", durationMin: 35, fare: 145 },
        note: "If train timings don't suit, take a CTU/HRTC bus straight from ISBT-43.",
      },
      {
        type: "transfer",
        label: "Station → Bus stand",
        title: "Kalka station → Kalka Bus Stand",
        from: KLK,
        to: KLK_BS,
        km: 0.5,
        budget: { mode: "Walk", cost: 0, minutes: 8 },
        comfort: { mode: "Porter + walk", cost: 60, minutes: 8 },
        tip: STATIONS.KLK.transfer.tip,
      },
      {
        type: "leg",
        kind: "bus",
        icon: "bus",
        modeLabel: "HRTC Depot Bus",
        from: KLK_BS,
        to: SHIMLA_ISBT,
        operator: "HRTC · Shimla depot",
        distanceKm: 88,
        budget: { service: "HRTC Ordinary", durationMin: 200, fare: 205 },
        comfort: { service: "HRTC Deluxe AC", durationMin: 175, fare: 380 },
        note: "Expect a tea stop at Dharampur. Try the chhole-kulche.",
      },
      shimlaMallTransfer,
      lastMileShimla,
    ],
    stay: shimlaStay,
    food: shimlaFood,
    alternatives: [
      "Swap the bus for the Kalka–Shimla toy train (5–6 h, UNESCO heritage). The Himalayan Queen and Shivalik Deluxe sell out fast in December.",
      "A direct HRTC Volvo from ISBT-43 reaches Shimla in about 3½ h with no change.",
      "Kufri (16 km) and Narkanda (62 km) are the nearest reliable snow points.",
    ],
  },
];

export function findCurated(fromId: string, toId: string): CuratedRoute | undefined {
  return CURATED.find((r) => r.from === fromId && r.to === toId);
}
