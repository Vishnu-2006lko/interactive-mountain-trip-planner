import type { CostTier, LastMileMode, Place, PlaceKind, StateCode, Tier } from "./types";
import { CITY_DIRECTORY, STATE_CUISINE } from "./india-directory";

export const STATES: Record<
  StateCode,
  {
    name: string;
    short: string;
    operator: string;
    opShort: string;
    label?: [number, number];
    labelSize?: "lg" | "md" | "sm";
    hill: boolean;
  }
> = {
  HP: { name: "Himachal Pradesh", short: "Himachal", operator: "HRTC", opShort: "HRTC", label: [31.9, 77.35], labelSize: "lg", hill: true },
  UK: { name: "Uttarakhand", short: "Uttarakhand", operator: "Uttarakhand Roadways (UTC)", opShort: "UTC", label: [30.12, 79.3], labelSize: "lg", hill: true },
  JK: { name: "Jammu & Kashmir", short: "J&K", operator: "JKRTC", opShort: "JKRTC", label: [33.62, 74.95], labelSize: "lg", hill: true },
  LA: { name: "Ladakh", short: "Ladakh", operator: "JKRTC (Leh depot)", opShort: "JKRTC", label: [34.75, 77.9], labelSize: "lg", hill: true },
  PB: { name: "Punjab", short: "Punjab", operator: "PRTC / Punbus", opShort: "Punbus", label: [30.75, 75.25], labelSize: "md", hill: false },
  CH: { name: "Chandigarh", short: "Chandigarh", operator: "CTU", opShort: "CTU", hill: false },
  HR: { name: "Haryana", short: "Haryana", operator: "Haryana Roadways", opShort: "Haryana Roadways", label: [29.3, 76.2], labelSize: "md", hill: false },
  DL: { name: "Delhi", short: "Delhi", operator: "DTC", opShort: "DTC", label: [28.55, 77.05], labelSize: "sm", hill: false },
  UP: { name: "Uttar Pradesh", short: "Uttar Pradesh", operator: "UPSRTC", opShort: "UPSRTC", label: [27.2, 80.5], labelSize: "lg", hill: false },
  AP: { name: "Andhra Pradesh", short: "Andhra Pradesh", operator: "APSRTC", opShort: "APSRTC", hill: false },
  AR: { name: "Arunachal Pradesh", short: "Arunachal", operator: "Arunachal Pradesh State Transport Services", opShort: "APSTS", hill: false },
  AS: { name: "Assam", short: "Assam", operator: "Assam State Transport Corporation", opShort: "ASTC", hill: false },
  BR: { name: "Bihar", short: "Bihar", operator: "Bihar State Road Transport Corporation", opShort: "BSRTC", hill: false },
  CG: { name: "Chhattisgarh", short: "Chhattisgarh", operator: "Private intercity bus operators", opShort: "Private buses", hill: false },
  GA: { name: "Goa", short: "Goa", operator: "Kadamba Transport Corporation", opShort: "KTC", hill: false },
  GJ: { name: "Gujarat", short: "Gujarat", operator: "Gujarat State Road Transport Corporation", opShort: "GSRTC", hill: false },
  JH: { name: "Jharkhand", short: "Jharkhand", operator: "Private intercity bus operators", opShort: "Private buses", hill: false },
  KA: { name: "Karnataka", short: "Karnataka", operator: "Karnataka State Road Transport Corporation and regional corporations", opShort: "KSRTC", hill: false },
  KL: { name: "Kerala", short: "Kerala", operator: "Kerala State Road Transport Corporation", opShort: "KSRTC", hill: false },
  MP: { name: "Madhya Pradesh", short: "Madhya Pradesh", operator: "Private intercity bus operators", opShort: "Private buses", hill: false },
  MH: { name: "Maharashtra", short: "Maharashtra", operator: "Maharashtra State Road Transport Corporation", opShort: "MSRTC", hill: false },
  MN: { name: "Manipur", short: "Manipur", operator: "Manipur State Transport", opShort: "MST", hill: false },
  ML: { name: "Meghalaya", short: "Meghalaya", operator: "Meghalaya Transport Corporation and shared taxis", opShort: "MTC", hill: false },
  MZ: { name: "Mizoram", short: "Mizoram", operator: "Mizoram State Transport and shared taxis", opShort: "MST", hill: false },
  NL: { name: "Nagaland", short: "Nagaland", operator: "Nagaland State Transport and private buses", opShort: "NST", hill: false },
  OD: { name: "Odisha", short: "Odisha", operator: "Odisha State Road Transport Corporation", opShort: "OSRTC", hill: false },
  RJ: { name: "Rajasthan", short: "Rajasthan", operator: "Rajasthan State Road Transport Corporation", opShort: "RSRTC", hill: false },
  SK: { name: "Sikkim", short: "Sikkim", operator: "Sikkim Nationalised Transport and shared taxis", opShort: "SNT", hill: false },
  TN: { name: "Tamil Nadu", short: "Tamil Nadu", operator: "Tamil Nadu State Transport Corporations / SETC", opShort: "TNSTC", hill: false },
  TS: { name: "Telangana", short: "Telangana", operator: "Telangana State Road Transport Corporation", opShort: "TGSRTC", hill: false },
  TR: { name: "Tripura", short: "Tripura", operator: "Tripura Road Transport Corporation", opShort: "TRTC", hill: false },
  WB: { name: "West Bengal", short: "West Bengal", operator: "West Bengal Transport Corporation and state bus operators", opShort: "WBTC", hill: false },
  AN: { name: "Andaman and Nicobar Islands", short: "Andaman & Nicobar", operator: "Andaman and Nicobar State Transport Services; inter-island ferries", opShort: "ANSTS", hill: false },
  DN: { name: "Dadra and Nagar Haveli and Daman and Diu", short: "Dadra, Nagar Haveli, Daman & Diu", operator: "Gujarat State Road Transport Corporation and private operators", opShort: "GSRTC", hill: false },
  LD: { name: "Lakshadweep", short: "Lakshadweep", operator: "Island ferries and local road transport", opShort: "Ferry", hill: false },
  PY: { name: "Puducherry", short: "Puducherry", operator: "Puducherry Road Transport Corporation and regional buses", opShort: "PRTC", hill: false },
};

/** Names used in the boundary GeoJSON → our state codes */
export const GEO_STATE_CODES: Record<string, StateCode> = {
  "Himachal Pradesh": "HP",
  Uttarakhand: "UK",
  "Jammu and Kashmir": "JK",
  "Jammu & Kashmir": "JK",
  Ladakh: "LA",
  Punjab: "PB",
  Chandigarh: "CH",
  Haryana: "HR",
  Delhi: "DL",
  "Uttar Pradesh": "UP",
  "Andhra Pradesh": "AP",
  "Arunachal Pradesh": "AR",
  Assam: "AS",
  Bihar: "BR",
  Chhattisgarh: "CG",
  Goa: "GA",
  Gujarat: "GJ",
  Jharkhand: "JH",
  Karnataka: "KA",
  Kerala: "KL",
  "Madhya Pradesh": "MP",
  Maharashtra: "MH",
  Manipur: "MN",
  Meghalaya: "ML",
  Mizoram: "MZ",
  Nagaland: "NL",
  Odisha: "OD",
  Rajasthan: "RJ",
  Sikkim: "SK",
  "Tamil Nadu": "TN",
  Telangana: "TS",
  Tripura: "TR",
  "West Bengal": "WB",
  "Andaman & Nicobar": "AN",
  "Andaman and Nicobar": "AN",
  "Andaman and Nicobar Islands": "AN",
  "Dadra and Nagar Haveli and Daman and Diu": "DN",
  Lakshadweep: "LD",
  Puducherry: "PY",
};

export { STATE_CUISINE };

interface PlaceDef {
  id: string;
  name: string;
  state: StateCode;
  district: string;
  lat: number;
  lng: number;
  elevation: number;
  kind: PlaceKind;
  tier: Tier;
  snow?: boolean;
  season?: string;
  blurb: string;
  rails: string[];
  hub?: string;
  lastMile?: LastMileMode;
  station?: string;
  cost?: CostTier;
}

function defaultCost(d: PlaceDef): CostTier {
  if (d.kind === "gateway") return "city";
  if (d.tier === 1) return "premium";
  if (d.elevation >= 2600 && d.kind !== "town") return "remote";
  return "standard";
}

const P = (d: PlaceDef): Place => ({
  ...d,
  snow: d.snow ?? false,
  hub: d.hub ?? d.id,
  cost: d.cost ?? defaultCost(d),
});

// Railhead presets
const R_KANGRA = ["PTK", "AADR"];
const R_CHAMBA = ["PTK"];
const R_SHIMLA = ["KLK", "CDG"];
const R_KULLU = ["CDG"];
const R_MANDI = ["CDG", "PTK"];
const R_GARHWAL = ["YNRK", "HW", "DDN"];
const R_KUMAON = ["KGM"];
const R_KASHMIR = ["SINA"];
const R_JAMMU_HILLS = ["UHP", "JAT"];

const BASE_PLACES: Place[] = [
  // ───────────────────────── Gateways (plains) ─────────────────────────
  P({ id: "jalandhar", name: "Jalandhar", state: "PB", district: "Jalandhar", lat: 31.326, lng: 75.5762, elevation: 228, kind: "gateway", tier: 1, blurb: "Sports-goods city and your rail gateway to Kangra and Chamba.", rails: ["JUC"], station: "JUC", hub: "jalandhar-isbt" }),
  P({ id: "chandigarh", name: "Chandigarh", state: "CH", district: "Chandigarh", lat: 30.7333, lng: 76.7794, elevation: 321, kind: "gateway", tier: 1, blurb: "City Beautiful: ISBT-43 sends buses to every corner of Himachal.", rails: ["CDG"], station: "CDG", hub: "chandigarh-isbt" }),
  P({ id: "delhi", name: "Delhi", state: "DL", district: "New Delhi", lat: 28.6139, lng: 77.209, elevation: 216, kind: "gateway", tier: 1, blurb: "Volvos from Kashmere Gate and trains to every Himalayan gateway.", rails: ["NDLS"], station: "NDLS", hub: "delhi-isbt" }),
  P({ id: "amritsar", name: "Amritsar", state: "PB", district: "Amritsar", lat: 31.634, lng: 74.8723, elevation: 234, kind: "gateway", tier: 2, blurb: "Golden Temple city with direct trains towards Pathankot and Jammu.", rails: ["ASR"], station: "ASR", hub: "amritsar-isbt" }),
  P({ id: "ludhiana", name: "Ludhiana", state: "PB", district: "Ludhiana", lat: 30.901, lng: 75.8573, elevation: 244, kind: "gateway", tier: 2, blurb: "Punjab's biggest city on the Delhi–Amritsar trunk line.", rails: ["LDH"], station: "LDH", hub: "ludhiana-bs" }),
  P({ id: "pathankot", name: "Pathankot", state: "PB", district: "Pathankot", lat: 32.2643, lng: 75.6421, elevation: 331, kind: "gateway", tier: 2, blurb: "Where Punjab, Himachal and J&K meet: the railhead for Kangra and Chamba.", rails: ["PTK"], station: "PTK", hub: "pathankot-isbt" }),
  P({ id: "kalka", name: "Kalka", state: "HR", district: "Panchkula", lat: 30.839, lng: 76.937, elevation: 656, kind: "gateway", tier: 3, blurb: "Foothill railhead of the UNESCO Kalka–Shimla toy train.", rails: ["KLK"], station: "KLK", hub: "kalka-bs" }),
  P({ id: "gurugram", name: "Gurugram", state: "HR", district: "Gurugram", lat: 28.4595, lng: 77.0266, elevation: 217, kind: "gateway", tier: 1, blurb: "Delhi NCR rail and road gateway, with Haryana Roadways and long-distance trains.", rails: ["GGN"], station: "GGN", hub: "gurugram-bs" }),
  P({ id: "faridabad", name: "Faridabad", state: "HR", district: "Faridabad", lat: 28.4089, lng: 77.3178, elevation: 198, kind: "gateway", tier: 1, blurb: "NCR rail gateway on the Delhi–Mathura corridor, with Haryana Roadways connections.", rails: ["FDB"], station: "FDB", hub: "faridabad-bs" }),
  P({ id: "ambala", name: "Ambala", state: "HR", district: "Ambala", lat: 30.3782, lng: 76.7767, elevation: 272, kind: "gateway", tier: 1, blurb: "Major rail junction and Haryana Roadways gateway to the Himalayan foothills.", rails: ["UMB"], station: "UMB", hub: "ambala-bs" }),
  P({ id: "panipat", name: "Panipat", state: "HR", district: "Panipat", lat: 29.3909, lng: 76.9635, elevation: 219, kind: "gateway", tier: 2, blurb: "Delhi–Ambala rail corridor city with Haryana Roadways connections.", rails: ["PNP"], station: "PNP", hub: "panipat-bs" }),
  P({ id: "karnal", name: "Karnal", state: "HR", district: "Karnal", lat: 29.6857, lng: 76.9905, elevation: 250, kind: "gateway", tier: 2, blurb: "Rail and road gateway on the Delhi–Ambala corridor.", rails: ["KUN"], station: "KUN", hub: "karnal-bs" }),
  P({ id: "hisar", name: "Hisar", state: "HR", district: "Hisar", lat: 29.1492, lng: 75.7217, elevation: 215, kind: "gateway", tier: 2, blurb: "Western Haryana railhead with bus connections towards Delhi and the north.", rails: ["HSR"], station: "HSR", hub: "hisar-bs" }),
  P({ id: "rohtak", name: "Rohtak", state: "HR", district: "Rohtak", lat: 28.8955, lng: 76.6066, elevation: 220, kind: "gateway", tier: 2, blurb: "Haryana rail and road junction southwest of Delhi.", rails: ["ROK"], station: "ROK", hub: "rohtak-bs" }),
  P({ id: "noida", name: "Noida", state: "UP", district: "Gautam Buddha Nagar", lat: 28.5355, lng: 77.391, elevation: 200, kind: "gateway", tier: 1, blurb: "NCR road and metro gateway; connect by road to Ghaziabad or Delhi long-distance rail stations.", rails: ["GZB", "NDLS"], hub: "noida-bs" }),
  P({ id: "ghaziabad", name: "Ghaziabad", state: "UP", district: "Ghaziabad", lat: 28.6692, lng: 77.4538, elevation: 213, kind: "gateway", tier: 1, blurb: "Major NCR rail junction and UPSRTC bus gateway.", rails: ["GZB"], station: "GZB", hub: "ghaziabad-bs" }),
  P({ id: "meerut", name: "Meerut", state: "UP", district: "Meerut", lat: 28.9845, lng: 77.7064, elevation: 225, kind: "gateway", tier: 1, blurb: "Meerut City railhead and UPSRTC road gateway to the Himalayan states.", rails: ["MTC"], station: "MTC", hub: "meerut-bs" }),
  P({ id: "agra", name: "Agra", state: "UP", district: "Agra", lat: 27.1767, lng: 78.0081, elevation: 171, kind: "gateway", tier: 1, blurb: "Agra Cantt rail junction with UPSRTC and interstate bus connections.", rails: ["AGC"], station: "AGC", hub: "agra-isbt" }),
  P({ id: "bareilly", name: "Bareilly", state: "UP", district: "Bareilly", lat: 28.367, lng: 79.43, elevation: 166, kind: "gateway", tier: 2, blurb: "North Indian rail junction and UPSRTC gateway to Kumaon and the Himalayan foothills.", rails: ["BE"], station: "BE", hub: "bareilly-bs" }),
  P({ id: "moradabad", name: "Moradabad", state: "UP", district: "Moradabad", lat: 28.8386, lng: 78.7733, elevation: 198, kind: "gateway", tier: 2, blurb: "Rail and UPSRTC gateway for routes towards Uttarakhand and the north.", rails: ["MB"], station: "MB", hub: "moradabad-bs" }),
  P({ id: "lucknow", name: "Lucknow", state: "UP", district: "Lucknow", lat: 26.8467, lng: 80.9462, elevation: 123, kind: "gateway", tier: 1, blurb: "Uttar Pradesh capital with major rail connections and UPSRTC interstate services.", rails: ["LKO"], station: "LKO", hub: "lucknow-bs" }),
  P({ id: "varanasi", name: "Varanasi", state: "UP", district: "Varanasi", lat: 25.3176, lng: 82.9739, elevation: 80, kind: "gateway", tier: 1, blurb: "Eastern UP rail gateway with UPSRTC and interstate road connections.", rails: ["BSB"], station: "BSB", hub: "varanasi-bs" }),

  // ───────────────────────── Himachal Pradesh ─────────────────────────
  P({ id: "shimla", name: "Shimla", state: "HP", district: "Shimla", lat: 31.1048, lng: 77.1734, elevation: 2205, kind: "hill-station", tier: 1, snow: true, season: "Dec–Feb", blurb: "Colonial Queen of Hills: the Ridge, Mall Road and the toy-train terminus.", rails: R_SHIMLA, hub: "shimla-isbt", lastMile: "local-bus" }),
  P({ id: "kufri", name: "Kufri", state: "HP", district: "Shimla", lat: 31.0978, lng: 77.2679, elevation: 2510, kind: "hill-station", tier: 2, snow: true, season: "Dec–Feb", blurb: "Snow point above Shimla, with yak rides and winter tobogganing.", rails: R_SHIMLA, hub: "shimla-isbt", lastMile: "local-bus", cost: "standard" }),
  P({ id: "mashobra", name: "Mashobra", state: "HP", district: "Shimla", lat: 31.131, lng: 77.229, elevation: 2148, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Apple orchards and cedar forests on the old Hindustan–Tibet Road.", rails: R_SHIMLA, hub: "shimla-isbt", lastMile: "local-bus" }),
  P({ id: "naldehra", name: "Naldehra", state: "HP", district: "Shimla", lat: 31.199, lng: 77.199, elevation: 2044, kind: "hill-station", tier: 3, snow: true, season: "Jan–Feb", blurb: "Deodar-ringed golf meadow that Lord Curzon adored.", rails: R_SHIMLA, hub: "shimla-isbt", lastMile: "local-bus" }),
  P({ id: "narkanda", name: "Narkanda", state: "HP", district: "Shimla", lat: 31.257, lng: 77.46, elevation: 2708, kind: "hill-station", tier: 2, snow: true, season: "Dec–Mar", blurb: "Beginner ski slopes and Hatu Peak: the snowiest stop beyond Shimla.", rails: R_SHIMLA, cost: "standard" }),
  P({ id: "theog", name: "Theog", state: "HP", district: "Shimla", lat: 31.12, lng: 77.356, elevation: 2200, kind: "town", tier: 3, snow: true, season: "Jan–Feb", blurb: "Apple-belt town on the Shimla–Narkanda highway.", rails: R_SHIMLA }),
  P({ id: "chail", name: "Chail", state: "HP", district: "Solan", lat: 30.97, lng: 77.2, elevation: 2250, kind: "hill-station", tier: 2, snow: true, season: "Jan–Feb", blurb: "Old Patiala summer capital with one of the world's highest cricket grounds.", rails: ["KLK", "CDG"] }),
  P({ id: "kasauli", name: "Kasauli", state: "HP", district: "Solan", lat: 30.901, lng: 76.965, elevation: 1927, kind: "hill-station", tier: 2, blurb: "Quiet cantonment of Monkey Point and long sunset walks.", rails: ["KLK", "CDG"] }),
  P({ id: "dagshai", name: "Dagshai", state: "HP", district: "Solan", lat: 30.885, lng: 77.053, elevation: 1750, kind: "village", tier: 3, blurb: "One of the oldest cantonments, with a haunting jail museum.", rails: ["KLK"], hub: "solan", lastMile: "local-bus" }),
  P({ id: "barog", name: "Barog", state: "HP", district: "Solan", lat: 30.892, lng: 77.048, elevation: 1560, kind: "village", tier: 3, blurb: "Toy-train halt famous for its legendary Tunnel No. 33.", rails: ["KLK"], hub: "solan", lastMile: "local-bus" }),
  P({ id: "solan", name: "Solan", state: "HP", district: "Solan", lat: 30.9045, lng: 77.0967, elevation: 1600, kind: "town", tier: 3, blurb: "Mushroom City of India on the Kalka–Shimla highway.", rails: ["KLK", "CDG"] }),
  P({ id: "nahan", name: "Nahan", state: "HP", district: "Sirmaur", lat: 30.5596, lng: 77.296, elevation: 932, kind: "town", tier: 3, blurb: "Lake-side Sirmaur capital and gateway to Renuka and Churdhar.", rails: ["KLK", "CDG"] }),
  P({ id: "rampur", name: "Rampur Bushahr", state: "HP", district: "Shimla", lat: 31.449, lng: 77.63, elevation: 1005, kind: "town", tier: 3, blurb: "Old Bushahr trading town on the roaring Sutlej.", rails: R_SHIMLA }),
  P({ id: "sarahan", name: "Sarahan", state: "HP", district: "Shimla", lat: 31.51, lng: 77.795, elevation: 2165, kind: "village", tier: 3, snow: true, season: "Dec–Feb", blurb: "Bhimakali temple village facing the Srikhand peaks.", rails: R_SHIMLA, hub: "rampur", lastMile: "local-bus" }),
  P({ id: "rohru", name: "Rohru", state: "HP", district: "Shimla", lat: 31.204, lng: 77.752, elevation: 1525, kind: "town", tier: 3, blurb: "Pabbar valley trout streams and apple orchards.", rails: R_SHIMLA }),
  P({ id: "manali", name: "Manali", state: "HP", district: "Kullu", lat: 32.2432, lng: 77.1892, elevation: 2050, kind: "hill-station", tier: 1, snow: true, season: "Dec–Feb", blurb: "The Beas valley favourite: Old Manali cafés, Hadimba temple and Solang snow.", rails: R_KULLU, hub: "manali-bs" }),
  P({ id: "solang", name: "Solang Valley", state: "HP", district: "Kullu", lat: 32.316, lng: 77.157, elevation: 2480, kind: "valley", tier: 2, snow: true, season: "Dec–Mar", blurb: "Snow-sports valley below Atal Tunnel: skiing, ropeway and paragliding.", rails: R_KULLU, hub: "manali-bs", lastMile: "cab" }),
  P({ id: "sethan", name: "Sethan", state: "HP", district: "Kullu", lat: 32.237, lng: 77.256, elevation: 2700, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Buddhist hamlet with igloo stays and powder snow above Manali.", rails: R_KULLU, hub: "manali-bs", lastMile: "cab" }),
  P({ id: "rohtang", name: "Rohtang Pass", state: "HP", district: "Kullu", lat: 32.3717, lng: 77.2467, elevation: 3978, kind: "pass", tier: 2, snow: true, season: "Nov–May", blurb: "Legendary 3,978 m pass. Permits are required and it opens roughly May–Nov.", rails: R_KULLU, hub: "manali-bs", lastMile: "cab" }),
  P({ id: "sissu", name: "Sissu", state: "HP", district: "Lahaul & Spiti", lat: 32.48, lng: 77.125, elevation: 3130, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Waterfall village just past Atal Tunnel, the snowy doorstep of Lahaul.", rails: R_KULLU, hub: "manali-bs", lastMile: "cab" }),
  P({ id: "keylong", name: "Keylong", state: "HP", district: "Lahaul & Spiti", lat: 32.5717, lng: 77.0322, elevation: 3080, kind: "town", tier: 2, snow: true, season: "Dec–Mar", blurb: "Lahaul's capital, ringed by glaciers and cliff-side monasteries.", rails: R_KULLU, cost: "remote" }),
  P({ id: "jispa", name: "Jispa", state: "HP", district: "Lahaul & Spiti", lat: 32.64, lng: 77.18, elevation: 3200, kind: "village", tier: 3, snow: true, season: "Nov–Mar", blurb: "Riverside camping village on the Manali–Leh highway.", rails: R_KULLU, hub: "keylong", lastMile: "local-bus" }),
  P({ id: "kullu", name: "Kullu", state: "HP", district: "Kullu", lat: 31.9579, lng: 77.1095, elevation: 1220, kind: "town", tier: 2, blurb: "Valley of Gods: Dussehra, river rafting and shawl weavers.", rails: R_KULLU, hub: "kullu-bs" }),
  P({ id: "naggar", name: "Naggar", state: "HP", district: "Kullu", lat: 32.116, lng: 77.168, elevation: 1800, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Castle village with the Roerich art gallery.", rails: R_KULLU, hub: "kullu-bs", lastMile: "local-bus" }),
  P({ id: "kasol", name: "Kasol", state: "HP", district: "Kullu", lat: 32.01, lng: 77.315, elevation: 1580, kind: "village", tier: 2, blurb: "Parvati valley's backpacker hub of cafés and riverside pines.", rails: R_KULLU, hub: "bhuntar-bs", lastMile: "local-bus" }),
  P({ id: "manikaran", name: "Manikaran", state: "HP", district: "Kullu", lat: 32.027, lng: 77.348, elevation: 1760, kind: "pilgrimage", tier: 3, blurb: "Hot springs and a gurudwara steaming over the Parvati.", rails: R_KULLU, hub: "bhuntar-bs", lastMile: "local-bus" }),
  P({ id: "tosh", name: "Tosh", state: "HP", district: "Kullu", lat: 32.014, lng: 77.454, elevation: 2400, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Snow-dusted village at the head of the Parvati valley.", rails: R_KULLU, hub: "bhuntar-bs", lastMile: "shared-jeep" }),
  P({ id: "malana", name: "Malana", state: "HP", district: "Kullu", lat: 32.063, lng: 77.261, elevation: 2650, kind: "village", tier: 3, snow: true, season: "Dec–Feb", blurb: "Ancient self-governing village perched above the Malana nala.", rails: R_KULLU, hub: "bhuntar-bs", lastMile: "shared-jeep" }),
  P({ id: "kheerganga", name: "Kheerganga", state: "HP", district: "Kullu", lat: 31.994, lng: 77.51, elevation: 2960, kind: "trek", tier: 3, snow: true, season: "Dec–Apr", blurb: "Trek to hot-spring meadows at 2,960 m above Barshaini.", rails: R_KULLU, hub: "tosh", lastMile: "trek" }),
  P({ id: "jibhi", name: "Jibhi", state: "HP", district: "Kullu", lat: 31.589, lng: 77.356, elevation: 1600, kind: "village", tier: 2, snow: true, season: "Jan–Feb", blurb: "Wooden-house village of waterfalls in the Banjar valley.", rails: R_KULLU, hub: "banjar-bs", lastMile: "local-bus" }),
  P({ id: "tirthan", name: "Tirthan Valley", state: "HP", district: "Kullu", lat: 31.637, lng: 77.458, elevation: 1600, kind: "valley", tier: 3, blurb: "Trout-river valley and doorway to the Great Himalayan National Park.", rails: R_KULLU, hub: "banjar-bs", lastMile: "local-bus" }),
  P({ id: "shoja", name: "Shoja", state: "HP", district: "Kullu", lat: 31.566, lng: 77.373, elevation: 2368, kind: "village", tier: 3, snow: true, season: "Dec–Feb", blurb: "Forest hamlet near Jalori Pass with Seraj valley views.", rails: R_KULLU, hub: "banjar-bs", lastMile: "local-bus" }),
  P({ id: "jalori", name: "Jalori Pass", state: "HP", district: "Kullu", lat: 31.535, lng: 77.378, elevation: 3120, kind: "pass", tier: 3, snow: true, season: "Dec–Mar", blurb: "3,120 m pass with the Serolsar lake trail. Snowbound Dec–Mar.", rails: R_KULLU, hub: "banjar-bs", lastMile: "cab" }),
  P({ id: "mandi", name: "Mandi", state: "HP", district: "Mandi", lat: 31.7088, lng: 76.932, elevation: 760, kind: "town", tier: 2, blurb: "Varanasi of the hills: 300+ temples along the Beas.", rails: R_MANDI, hub: "mandi-isbt" }),
  P({ id: "rewalsar", name: "Rewalsar", state: "HP", district: "Mandi", lat: 31.634, lng: 76.833, elevation: 1360, kind: "pilgrimage", tier: 3, blurb: "Lake sacred to Buddhists, Hindus and Sikhs alike.", rails: R_MANDI, hub: "mandi-isbt", lastMile: "local-bus" }),
  P({ id: "prashar", name: "Prashar Lake", state: "HP", district: "Mandi", lat: 31.7547, lng: 77.1003, elevation: 2730, kind: "lake", tier: 3, snow: true, season: "Dec–Mar", blurb: "Lake with a floating island at 2,730 m. Snow from December.", rails: R_MANDI, hub: "mandi-isbt", lastMile: "cab" }),
  P({ id: "janjehli", name: "Janjehli", state: "HP", district: "Mandi", lat: 31.523, lng: 77.219, elevation: 2150, kind: "valley", tier: 3, snow: true, season: "Dec–Feb", blurb: "Untouched Seraj valley with trails to Shikari Devi.", rails: R_MANDI, hub: "mandi-isbt", lastMile: "local-bus" }),
  P({ id: "barot", name: "Barot", state: "HP", district: "Mandi", lat: 32.036, lng: 76.848, elevation: 1800, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Uhl river trout hatcheries and a vintage haulage trolley.", rails: R_MANDI, hub: "mandi-isbt", lastMile: "local-bus" }),
  P({ id: "dharamshala", name: "Dharamshala", state: "HP", district: "Kangra", lat: 32.219, lng: 76.3234, elevation: 1457, kind: "town", tier: 1, blurb: "Kangra's capital, with a cricket stadium beneath the Dhauladhar.", rails: R_KANGRA, hub: "dharamshala-isbt", cost: "standard" }),
  P({ id: "mcleodganj", name: "McLeod Ganj", state: "HP", district: "Kangra", lat: 32.2426, lng: 76.3213, elevation: 2082, kind: "hill-station", tier: 1, snow: true, season: "Jan–Feb", blurb: "Little Lhasa: the Dalai Lama temple, momos and Dhauladhar sunrises.", rails: R_KANGRA, hub: "dharamshala-isbt", lastMile: "local-bus", cost: "standard" }),
  P({ id: "bhagsu", name: "Bhagsu", state: "HP", district: "Kangra", lat: 32.2445, lng: 76.3335, elevation: 2050, kind: "village", tier: 3, blurb: "Waterfall village of cafés and the Bhagsunag temple.", rails: R_KANGRA, hub: "mcleodganj", lastMile: "walk" }),
  P({ id: "dharamkot", name: "Dharamkot", state: "HP", district: "Kangra", lat: 32.2505, lng: 76.324, elevation: 2100, kind: "village", tier: 3, blurb: "Hippie-hill hamlet of yoga shalas above McLeod Ganj.", rails: R_KANGRA, hub: "mcleodganj", lastMile: "walk" }),
  P({ id: "naddi", name: "Naddi", state: "HP", district: "Kangra", lat: 32.254, lng: 76.305, elevation: 2100, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Sunset viewpoint facing the Dhauladhar wall.", rails: R_KANGRA, hub: "mcleodganj", lastMile: "local-bus" }),
  P({ id: "triund", name: "Triund", state: "HP", district: "Kangra", lat: 32.2595, lng: 76.3557, elevation: 2850, kind: "trek", tier: 2, snow: true, season: "Dec–Mar", blurb: "Classic ridge trek with the Dhauladhar close enough to touch.", rails: R_KANGRA, hub: "mcleodganj", lastMile: "trek" }),
  P({ id: "kangra", name: "Kangra", state: "HP", district: "Kangra", lat: 32.0998, lng: 76.2691, elevation: 733, kind: "town", tier: 3, blurb: "Fort town of the Katoch kings and the Brajeshwari temple.", rails: R_KANGRA }),
  P({ id: "palampur", name: "Palampur", state: "HP", district: "Kangra", lat: 32.1109, lng: 76.5363, elevation: 1472, kind: "town", tier: 2, blurb: "North India's tea-garden town against a Dhauladhar backdrop.", rails: R_KANGRA }),
  P({ id: "bir", name: "Bir Billing", state: "HP", district: "Kangra", lat: 32.044, lng: 76.721, elevation: 1525, kind: "village", tier: 2, blurb: "Paragliding capital, with take-off from Billing at 2,400 m.", rails: R_KANGRA, hub: "baijnath", lastMile: "local-bus" }),
  P({ id: "baijnath", name: "Baijnath", state: "HP", district: "Kangra", lat: 32.052, lng: 76.649, elevation: 1000, kind: "town", tier: 3, blurb: "12th-century Shiva temple town on the Kangra valley road.", rails: R_KANGRA }),
  P({ id: "dalhousie", name: "Dalhousie", state: "HP", district: "Chamba", lat: 32.5387, lng: 75.971, elevation: 1970, kind: "hill-station", tier: 1, snow: true, season: "Dec–Feb", blurb: "Five-hill colonial retreat of pine walks and Gandhi Chowk.", rails: R_CHAMBA, cost: "standard" }),
  P({ id: "khajjiar", name: "Khajjiar", state: "HP", district: "Chamba", lat: 32.5466, lng: 76.0597, elevation: 1920, kind: "valley", tier: 2, snow: true, season: "Dec–Feb", blurb: "India's 'Mini Switzerland': a meadow lake ringed by deodars.", rails: R_CHAMBA, hub: "dalhousie", lastMile: "cab" }),
  P({ id: "chamba", name: "Chamba", state: "HP", district: "Chamba", lat: 32.5534, lng: 76.1258, elevation: 996, kind: "town", tier: 2, blurb: "Ravi-side town of the Chaugan meadow and painted temples.", rails: R_CHAMBA }),
  P({ id: "bharmour", name: "Bharmour", state: "HP", district: "Chamba", lat: 32.4415, lng: 76.534, elevation: 2195, kind: "town", tier: 3, snow: true, season: "Dec–Mar", blurb: "Gaddi shepherd heartland and the 84-temple Chaurasi complex.", rails: R_CHAMBA, hub: "chamba", lastMile: "local-bus" }),
  P({ id: "kalpa", name: "Kalpa", state: "HP", district: "Kinnaur", lat: 31.537, lng: 78.256, elevation: 2960, kind: "village", tier: 2, snow: true, season: "Dec–Feb", blurb: "Apple-orchard village facing the Kinner Kailash range.", rails: R_SHIMLA, hub: "peo-bs", lastMile: "local-bus" }),
  P({ id: "reckongpeo", name: "Reckong Peo", state: "HP", district: "Kinnaur", lat: 31.5384, lng: 78.2734, elevation: 2290, kind: "town", tier: 3, snow: true, season: "Dec–Feb", blurb: "Kinnaur's district HQ and main bus junction.", rails: R_SHIMLA, hub: "peo-bs" }),
  P({ id: "sangla", name: "Sangla", state: "HP", district: "Kinnaur", lat: 31.425, lng: 78.262, elevation: 2680, kind: "valley", tier: 3, snow: true, season: "Dec–Mar", blurb: "The Baspa valley's wooden villages and Kamru fort.", rails: R_SHIMLA }),
  P({ id: "chitkul", name: "Chitkul", state: "HP", district: "Kinnaur", lat: 31.351, lng: 78.437, elevation: 3450, kind: "village", tier: 2, snow: true, season: "Nov–Mar", blurb: "Last inhabited village on the Indo-Tibet road, at 3,450 m.", rails: R_SHIMLA, hub: "sangla", lastMile: "local-bus" }),
  P({ id: "nako", name: "Nako", state: "HP", district: "Kinnaur", lat: 31.88, lng: 78.628, elevation: 3625, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "High-altitude lake village on the road to Spiti.", rails: R_SHIMLA, hub: "peo-bs", lastMile: "local-bus" }),
  P({ id: "kaza", name: "Kaza", state: "HP", district: "Lahaul & Spiti", lat: 32.2263, lng: 78.0716, elevation: 3800, kind: "town", tier: 2, snow: true, season: "Dec–Mar", blurb: "Spiti's capital of whitewashed monasteries and cold-desert light.", rails: ["CDG", "KLK"], cost: "remote" }),
  P({ id: "kibber", name: "Kibber", state: "HP", district: "Lahaul & Spiti", lat: 32.332, lng: 78.009, elevation: 4270, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "One of the highest motorable villages, in snow-leopard country.", rails: ["CDG", "KLK"], hub: "kaza", lastMile: "local-bus" }),
  P({ id: "key", name: "Key Monastery", state: "HP", district: "Lahaul & Spiti", lat: 32.2975, lng: 78.0118, elevation: 4166, kind: "pilgrimage", tier: 3, snow: true, season: "Dec–Mar", blurb: "Spiti's 1,000-year-old hilltop gompa.", rails: ["CDG", "KLK"], hub: "kaza", lastMile: "local-bus" }),
  P({ id: "langza", name: "Langza", state: "HP", district: "Lahaul & Spiti", lat: 32.271, lng: 78.079, elevation: 4400, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Fossil village beneath a giant Buddha statue.", rails: ["CDG", "KLK"], hub: "kaza", lastMile: "cab" }),
  P({ id: "hikkim", name: "Hikkim", state: "HP", district: "Lahaul & Spiti", lat: 32.245, lng: 78.095, elevation: 4400, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Home of the world's highest post office.", rails: ["CDG", "KLK"], hub: "kaza", lastMile: "cab" }),
  P({ id: "tabo", name: "Tabo", state: "HP", district: "Lahaul & Spiti", lat: 32.094, lng: 78.383, elevation: 3280, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "The 'Ajanta of the Himalaya': a mud-walled monastery from 996 AD.", rails: ["CDG", "KLK"], hub: "kaza", lastMile: "local-bus" }),
  P({ id: "dhankar", name: "Dhankar", state: "HP", district: "Lahaul & Spiti", lat: 32.088, lng: 78.217, elevation: 3894, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Cliff-top monastery above the Spiti–Pin confluence.", rails: ["CDG", "KLK"], hub: "kaza", lastMile: "cab" }),
  P({ id: "chandratal", name: "Chandratal", state: "HP", district: "Lahaul & Spiti", lat: 32.477, lng: 77.616, elevation: 4300, kind: "lake", tier: 3, snow: true, season: "Oct–Jun", blurb: "The crescent 'Moon Lake' at 4,300 m, reachable Jun–Oct.", rails: R_KULLU, hub: "manali-bs", lastMile: "cab" }),
  P({ id: "hamirpur", name: "Hamirpur", state: "HP", district: "Hamirpur", lat: 31.6862, lng: 76.5213, elevation: 738, kind: "town", tier: 3, blurb: "Hill district HQ near Sujanpur Tira's palace.", rails: ["AADR"] }),
  P({ id: "una", name: "Una", state: "HP", district: "Una", lat: 31.4685, lng: 76.2708, elevation: 369, kind: "town", tier: 3, blurb: "Foothill town on the Amb Andaura Vande Bharat line.", rails: ["AADR"] }),
  P({ id: "bilaspur", name: "Bilaspur", state: "HP", district: "Bilaspur", lat: 31.339, lng: 76.756, elevation: 670, kind: "town", tier: 3, blurb: "Gobind Sagar lake town on the Kiratpur–Manali highway.", rails: ["CDG", "KLK"] }),

  // ───────────────────────── Uttarakhand ─────────────────────────
  P({ id: "dehradun", name: "Dehradun", state: "UK", district: "Dehradun", lat: 30.3165, lng: 78.0322, elevation: 640, kind: "gateway", tier: 1, blurb: "Doon valley capital and the classic rail gateway to Mussoorie.", rails: ["DDN"], station: "DDN", hub: "dehradun-isbt" }),
  P({ id: "rishikesh", name: "Rishikesh", state: "UK", district: "Dehradun", lat: 30.0869, lng: 78.2676, elevation: 372, kind: "gateway", tier: 1, blurb: "Yoga capital on the Ganga: rafting, ashrams and Char Dham buses.", rails: ["YNRK", "HW"], station: "YNRK", hub: "rishikesh-isbt" }),
  P({ id: "haridwar", name: "Haridwar", state: "UK", district: "Haridwar", lat: 29.9457, lng: 78.1642, elevation: 314, kind: "gateway", tier: 2, blurb: "Ganga aarti at Har Ki Pauri and the first stop for Char Dham pilgrims.", rails: ["HW"], station: "HW", hub: "haridwar-bs" }),
  P({ id: "kathgodam", name: "Kathgodam", state: "UK", district: "Nainital", lat: 29.266, lng: 79.544, elevation: 554, kind: "gateway", tier: 3, blurb: "Kumaon's last railway stop, with shared taxis to the lakes.", rails: ["KGM"], station: "KGM", hub: "kathgodam-bs" }),
  P({ id: "tanakpur", name: "Tanakpur", state: "UK", district: "Champawat", lat: 29.074, lng: 80.11, elevation: 250, kind: "gateway", tier: 3, blurb: "Plains railhead for eastern Kumaon and Pithoragarh.", rails: ["TPU"], station: "TPU", hub: "tanakpur-bs" }),
  P({ id: "kotdwar", name: "Kotdwar", state: "UK", district: "Pauri Garhwal", lat: 29.746, lng: 78.523, elevation: 400, kind: "gateway", tier: 3, blurb: "Railhead for Lansdowne and Pauri.", rails: ["KTW"], station: "KTW", hub: "kotdwar-bs" }),
  P({ id: "ramnagar", name: "Ramnagar", state: "UK", district: "Nainital", lat: 29.394, lng: 79.127, elevation: 345, kind: "gateway", tier: 3, blurb: "Corbett's gateway railhead.", rails: ["RMR"], station: "RMR", hub: "ramnagar-bs" }),
  P({ id: "haldwani", name: "Haldwani", state: "UK", district: "Nainital", lat: 29.2183, lng: 79.513, elevation: 424, kind: "town", tier: 3, blurb: "Kumaon's busy gateway trade city.", rails: ["KGM"], hub: "haldwani-bs", cost: "city" }),
  P({ id: "mussoorie", name: "Mussoorie", state: "UK", district: "Dehradun", lat: 30.4598, lng: 78.0644, elevation: 2005, kind: "hill-station", tier: 1, snow: true, season: "Jan–Feb", blurb: "Queen of the Hills: Mall Road, Kempty Falls and Doon valley views.", rails: ["DDN"], hub: "mussoorie-bs" }),
  P({ id: "landour", name: "Landour", state: "UK", district: "Dehradun", lat: 30.456, lng: 78.094, elevation: 2270, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Ruskin Bond's quiet cantonment of cafés and Char Dukan.", rails: ["DDN"], hub: "mussoorie-bs", lastMile: "cab" }),
  P({ id: "dhanaulti", name: "Dhanaulti", state: "UK", district: "Tehri Garhwal", lat: 30.427, lng: 78.244, elevation: 2286, kind: "hill-station", tier: 2, snow: true, season: "Dec–Feb", blurb: "Deodar eco-parks and the snowiest drive near Mussoorie.", rails: ["DDN"], hub: "mussoorie-bs", lastMile: "shared-jeep" }),
  P({ id: "kanatal", name: "Kanatal", state: "UK", district: "Tehri Garhwal", lat: 30.419, lng: 78.342, elevation: 2590, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Camping ridge with views of Surkanda Devi temple.", rails: ["DDN"], hub: "mussoorie-bs", lastMile: "shared-jeep" }),
  P({ id: "chakrata", name: "Chakrata", state: "UK", district: "Dehradun", lat: 30.702, lng: 77.869, elevation: 2118, kind: "hill-station", tier: 2, snow: true, season: "Dec–Feb", blurb: "Cantonment forests of Tiger Falls and Lokhandi snow.", rails: ["DDN"] }),
  P({ id: "newtehri", name: "New Tehri", state: "UK", district: "Tehri Garhwal", lat: 30.38, lng: 78.43, elevation: 1750, kind: "town", tier: 3, blurb: "Planned town above the vast Tehri lake.", rails: ["YNRK", "DDN"] }),
  P({ id: "uttarkashi", name: "Uttarkashi", state: "UK", district: "Uttarkashi", lat: 30.7268, lng: 78.4354, elevation: 1158, kind: "town", tier: 2, blurb: "Bhagirathi-side temple town on the Gangotri road.", rails: R_GARHWAL }),
  P({ id: "harsil", name: "Harsil", state: "UK", district: "Uttarkashi", lat: 31.039, lng: 78.742, elevation: 2620, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Apple-orchard hamlet in the deodar woods of the upper Bhagirathi.", rails: R_GARHWAL, hub: "uttarkashi", lastMile: "shared-jeep" }),
  P({ id: "gangotri", name: "Gangotri", state: "UK", district: "Uttarkashi", lat: 30.9947, lng: 78.9398, elevation: 3100, kind: "pilgrimage", tier: 2, snow: true, season: "Nov–Apr", blurb: "Source shrine of the Ganga at 3,100 m. Open May–Nov.", rails: R_GARHWAL, hub: "uttarkashi", lastMile: "shared-jeep" }),
  P({ id: "yamunotri", name: "Yamunotri", state: "UK", district: "Uttarkashi", lat: 31.014, lng: 78.46, elevation: 3293, kind: "pilgrimage", tier: 3, snow: true, season: "Nov–Apr", blurb: "Source of the Yamuna, a 6 km trek from Janki Chatti.", rails: ["DDN", "YNRK"], hub: "barkot", lastMile: "shared-jeep" }),
  P({ id: "barkot", name: "Barkot", state: "UK", district: "Uttarkashi", lat: 30.809, lng: 78.206, elevation: 1220, kind: "town", tier: 3, blurb: "Yamuna valley base for Yamunotri.", rails: ["DDN", "YNRK"] }),
  P({ id: "sankri", name: "Sankri", state: "UK", district: "Uttarkashi", lat: 31.076, lng: 78.184, elevation: 1950, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Village base for the Kedarkantha and Har Ki Dun treks.", rails: ["DDN"] }),
  P({ id: "kedarkantha", name: "Kedarkantha", state: "UK", district: "Uttarkashi", lat: 31.023, lng: 78.17, elevation: 3810, kind: "trek", tier: 3, snow: true, season: "Dec–Apr", blurb: "India's favourite winter summit trek, at 3,810 m.", rails: ["DDN"], hub: "sankri", lastMile: "trek" }),
  P({ id: "dayara", name: "Dayara Bugyal", state: "UK", district: "Uttarkashi", lat: 30.843, lng: 78.569, elevation: 3400, kind: "trek", tier: 3, snow: true, season: "Dec–Mar", blurb: "High meadow for winter skiing and summer flowers.", rails: R_GARHWAL, hub: "uttarkashi", lastMile: "shared-jeep" }),
  P({ id: "auli", name: "Auli", state: "UK", district: "Chamoli", lat: 30.5285, lng: 79.5683, elevation: 2800, kind: "hill-station", tier: 1, snow: true, season: "Dec–Mar", blurb: "India's premier ski slopes, with Nanda Devi on the horizon.", rails: R_GARHWAL, hub: "joshimath", lastMile: "cab" }),
  P({ id: "joshimath", name: "Joshimath", state: "UK", district: "Chamoli", lat: 30.555, lng: 79.564, elevation: 1875, kind: "town", tier: 2, snow: true, season: "Dec–Feb", blurb: "Jyotirmath: gateway to Auli, Badrinath and the Valley of Flowers.", rails: R_GARHWAL }),
  P({ id: "badrinath", name: "Badrinath", state: "UK", district: "Chamoli", lat: 30.7433, lng: 79.4938, elevation: 3300, kind: "pilgrimage", tier: 2, snow: true, season: "Nov–Apr", blurb: "Char Dham shrine between the Nar and Narayan peaks. Open May–Nov.", rails: R_GARHWAL }),
  P({ id: "mana", name: "Mana", state: "UK", district: "Chamoli", lat: 30.77, lng: 79.495, elevation: 3200, kind: "village", tier: 3, snow: true, season: "Nov–Apr", blurb: "India's 'first village', on the Saraswati near the Tibet border.", rails: R_GARHWAL, hub: "badrinath", lastMile: "local-bus" }),
  P({ id: "vof", name: "Valley of Flowers", state: "UK", district: "Chamoli", lat: 30.728, lng: 79.605, elevation: 3600, kind: "valley", tier: 3, blurb: "UNESCO alpine valley, in bloom Jul–Sep.", rails: R_GARHWAL, hub: "joshimath", lastMile: "trek" }),
  P({ id: "chopta", name: "Chopta", state: "UK", district: "Rudraprayag", lat: 30.486, lng: 79.203, elevation: 2680, kind: "hill-station", tier: 2, snow: true, season: "Dec–Mar", blurb: "Uttarakhand's 'Mini Switzerland' and base for Tungnath and Chandrashila.", rails: R_GARHWAL, hub: "ukhimath-bs", lastMile: "shared-jeep" }),
  P({ id: "kedarnath", name: "Kedarnath", state: "UK", district: "Rudraprayag", lat: 30.7352, lng: 79.0669, elevation: 3583, kind: "pilgrimage", tier: 2, snow: true, season: "Nov–Apr", blurb: "Jyotirlinga at 3,583 m, a 16 km trek from Gaurikund. Open May–Nov.", rails: R_GARHWAL, hub: "sonprayag", lastMile: "trek" }),
  P({ id: "ukhimath", name: "Ukhimath", state: "UK", district: "Rudraprayag", lat: 30.517, lng: 79.094, elevation: 1311, kind: "town", tier: 3, blurb: "Winter seat of Kedarnath's deity.", rails: R_GARHWAL, hub: "ukhimath-bs" }),
  P({ id: "rudraprayag", name: "Rudraprayag", state: "UK", district: "Rudraprayag", lat: 30.2844, lng: 78.9811, elevation: 895, kind: "town", tier: 3, blurb: "Confluence of the Alaknanda and Mandakini.", rails: R_GARHWAL }),
  P({ id: "gopeshwar", name: "Gopeshwar", state: "UK", district: "Chamoli", lat: 30.404, lng: 79.32, elevation: 1550, kind: "town", tier: 3, blurb: "Chamoli's district HQ beside the Gopinath temple.", rails: R_GARHWAL }),
  P({ id: "lansdowne", name: "Lansdowne", state: "UK", district: "Pauri Garhwal", lat: 29.8377, lng: 78.6871, elevation: 1706, kind: "hill-station", tier: 2, blurb: "Garhwal Rifles cantonment of quiet oak walks.", rails: ["KTW"] }),
  P({ id: "pauri", name: "Pauri", state: "UK", district: "Pauri Garhwal", lat: 30.152, lng: 78.78, elevation: 1814, kind: "town", tier: 3, snow: true, season: "Jan–Feb", blurb: "Ridge town with a 300 km sweep of Himalayan peaks.", rails: ["KTW", "YNRK"] }),
  P({ id: "khirsu", name: "Khirsu", state: "UK", district: "Pauri Garhwal", lat: 30.17, lng: 78.865, elevation: 1700, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Oak-and-deodar hamlet facing the high Himalaya.", rails: ["KTW", "YNRK"], hub: "pauri", lastMile: "cab" }),
  P({ id: "nainital", name: "Nainital", state: "UK", district: "Nainital", lat: 29.3919, lng: 79.4542, elevation: 2084, kind: "hill-station", tier: 1, snow: true, season: "Dec–Feb", blurb: "Lake District classic: boating on Naini Tal and the Snow View point.", rails: R_KUMAON, hub: "nainital-bs" }),
  P({ id: "bhimtal", name: "Bhimtal", state: "UK", district: "Nainital", lat: 29.344, lng: 79.563, elevation: 1370, kind: "hill-station", tier: 3, blurb: "A calmer lake with an island aquarium.", rails: R_KUMAON }),
  P({ id: "sattal", name: "Sattal", state: "UK", district: "Nainital", lat: 29.356, lng: 79.537, elevation: 1370, kind: "lake", tier: 3, blurb: "Seven interconnected lakes and birding trails.", rails: R_KUMAON, hub: "bhimtal", lastMile: "cab" }),
  P({ id: "mukteshwar", name: "Mukteshwar", state: "UK", district: "Nainital", lat: 29.4722, lng: 79.6479, elevation: 2286, kind: "hill-station", tier: 2, snow: true, season: "Dec–Feb", blurb: "Orchard ridge of the Chauli ki Jali cliffs, with Nanda Devi views.", rails: R_KUMAON }),
  P({ id: "ramgarh", name: "Ramgarh", state: "UK", district: "Nainital", lat: 29.441, lng: 79.563, elevation: 1789, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Kumaon's fruit bowl, loved by Tagore.", rails: R_KUMAON, hub: "nainital-bs", lastMile: "shared-jeep" }),
  P({ id: "pangot", name: "Pangot", state: "UK", district: "Nainital", lat: 29.418, lng: 79.423, elevation: 1900, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Birdwatchers' hamlet in the oak forests near Nainital.", rails: R_KUMAON, hub: "nainital-bs", lastMile: "cab" }),
  P({ id: "ranikhet", name: "Ranikhet", state: "UK", district: "Almora", lat: 29.6434, lng: 79.4322, elevation: 1869, kind: "hill-station", tier: 2, snow: true, season: "Jan–Feb", blurb: "Cantonment of golf meadows and Kumaon Regiment pride.", rails: ["KGM", "RMR"] }),
  P({ id: "almora", name: "Almora", state: "UK", district: "Almora", lat: 29.5971, lng: 79.6591, elevation: 1642, kind: "town", tier: 2, blurb: "Cultural heart of Kumaon on a saddle-shaped ridge.", rails: R_KUMAON }),
  P({ id: "binsar", name: "Binsar", state: "UK", district: "Almora", lat: 29.698, lng: 79.756, elevation: 2420, kind: "hill-station", tier: 3, snow: true, season: "Jan–Feb", blurb: "Wildlife sanctuary where Zero Point shows 300 km of peaks.", rails: R_KUMAON, hub: "almora", lastMile: "cab" }),
  P({ id: "jageshwar", name: "Jageshwar", state: "UK", district: "Almora", lat: 29.637, lng: 79.855, elevation: 1870, kind: "pilgrimage", tier: 3, blurb: "125 stone temples in a deodar grove.", rails: R_KUMAON, hub: "almora", lastMile: "shared-jeep" }),
  P({ id: "kausani", name: "Kausani", state: "UK", district: "Bageshwar", lat: 29.8434, lng: 79.6033, elevation: 1890, kind: "hill-station", tier: 2, snow: true, season: "Jan–Feb", blurb: "Gandhi's 'Switzerland of India', facing Trishul and Nanda Devi.", rails: R_KUMAON }),
  P({ id: "bageshwar", name: "Bageshwar", state: "UK", district: "Bageshwar", lat: 29.8404, lng: 79.7694, elevation: 1004, kind: "town", tier: 3, blurb: "Temple town at the Saryu–Gomti confluence.", rails: R_KUMAON }),
  P({ id: "chaukori", name: "Chaukori", state: "UK", district: "Pithoragarh", lat: 29.84, lng: 80.014, elevation: 2010, kind: "village", tier: 3, snow: true, season: "Jan–Feb", blurb: "Tea-garden ridge facing the Panchachuli peaks.", rails: R_KUMAON, hub: "bageshwar", lastMile: "shared-jeep" }),
  P({ id: "munsiyari", name: "Munsiyari", state: "UK", district: "Pithoragarh", lat: 30.0676, lng: 80.2386, elevation: 2298, kind: "hill-station", tier: 2, snow: true, season: "Dec–Mar", blurb: "'Little Kashmir': the Panchachuli peaks and Khaliya Top snowfields.", rails: ["KGM", "TPU"], cost: "remote" }),
  P({ id: "pithoragarh", name: "Pithoragarh", state: "UK", district: "Pithoragarh", lat: 29.5829, lng: 80.2182, elevation: 1627, kind: "town", tier: 3, blurb: "Soar valley town, gateway to Munsiyari and Dharchula.", rails: ["TPU", "KGM"] }),
  P({ id: "dharchula", name: "Dharchula", state: "UK", district: "Pithoragarh", lat: 29.847, lng: 80.545, elevation: 940, kind: "town", tier: 3, blurb: "Kali river border town on the Adi Kailash route.", rails: ["TPU"] }),
  P({ id: "champawat", name: "Champawat", state: "UK", district: "Champawat", lat: 29.336, lng: 80.091, elevation: 1610, kind: "town", tier: 3, blurb: "Chand dynasty capital with carved stone temples.", rails: ["TPU"] }),
  P({ id: "lohaghat", name: "Lohaghat", state: "UK", district: "Champawat", lat: 29.404, lng: 80.089, elevation: 1706, kind: "town", tier: 3, snow: true, season: "Jan–Feb", blurb: "Rhododendron town near Abbott Mount.", rails: ["TPU"] }),

  // ───────────────────────── Jammu & Kashmir ─────────────────────────
  P({ id: "jammu", name: "Jammu", state: "JK", district: "Jammu", lat: 32.7266, lng: 74.857, elevation: 327, kind: "gateway", tier: 1, blurb: "City of Temples and the winter capital of J&K.", rails: ["JAT"], station: "JAT", hub: "jammu-bs" }),
  P({ id: "katra", name: "Katra", state: "JK", district: "Reasi", lat: 32.9915, lng: 74.9318, elevation: 875, kind: "gateway", tier: 2, blurb: "Vaishno Devi base camp and the start of the Vande Bharat to Srinagar.", rails: ["SVDK"], station: "SVDK", hub: "katra-bs" }),
  P({ id: "udhampur", name: "Udhampur", state: "JK", district: "Udhampur", lat: 32.916, lng: 75.1416, elevation: 756, kind: "gateway", tier: 3, blurb: "Rail gateway towards Patnitop and the Chenab valley.", rails: ["UHP"], station: "UHP", hub: "udhampur-bs" }),
  P({ id: "srinagar", name: "Srinagar", state: "JK", district: "Srinagar", lat: 34.0837, lng: 74.7973, elevation: 1585, kind: "hill-station", tier: 1, snow: true, season: "Dec–Feb", blurb: "Dal Lake shikaras, Mughal gardens and houseboat sunrises.", rails: R_KASHMIR, hub: "srinagar-bs" }),
  P({ id: "gulmarg", name: "Gulmarg", state: "JK", district: "Baramulla", lat: 34.0484, lng: 74.3805, elevation: 2650, kind: "hill-station", tier: 1, snow: true, season: "Dec–Mar", blurb: "Asia's famed ski bowl, with the Gondola up to Apharwat.", rails: R_KASHMIR, hub: "tangmarg", lastMile: "cab" }),
  P({ id: "tangmarg", name: "Tangmarg", state: "JK", district: "Baramulla", lat: 34.062, lng: 74.425, elevation: 2150, kind: "town", tier: 3, snow: true, season: "Dec–Mar", blurb: "Snow-boot hire town at the foot of Gulmarg.", rails: R_KASHMIR }),
  P({ id: "sonamarg", name: "Sonamarg", state: "JK", district: "Ganderbal", lat: 34.303, lng: 75.293, elevation: 2730, kind: "hill-station", tier: 2, snow: true, season: "Dec–Apr", blurb: "'Meadow of Gold' on the Sindh: glaciers and Thajiwas.", rails: R_KASHMIR, cost: "premium" }),
  P({ id: "pahalgam", name: "Pahalgam", state: "JK", district: "Anantnag", lat: 34.0161, lng: 75.315, elevation: 2130, kind: "hill-station", tier: 1, snow: true, season: "Dec–Mar", blurb: "Valley of Shepherds on the Lidder: Betaab, Aru and the Amarnath base.", rails: R_KASHMIR }),
  P({ id: "aru", name: "Aru Valley", state: "JK", district: "Anantnag", lat: 34.09, lng: 75.263, elevation: 2414, kind: "valley", tier: 3, snow: true, season: "Dec–Mar", blurb: "Meadow village and trailhead for Kolahoi and Tarsar.", rails: R_KASHMIR, hub: "pahalgam", lastMile: "cab" }),
  P({ id: "betaab", name: "Betaab Valley", state: "JK", district: "Anantnag", lat: 34.0525, lng: 75.3614, elevation: 2400, kind: "valley", tier: 3, snow: true, season: "Dec–Mar", blurb: "Riverside meadow made famous by Bollywood.", rails: R_KASHMIR, hub: "pahalgam", lastMile: "cab" }),
  P({ id: "chandanwari", name: "Chandanwari", state: "JK", district: "Anantnag", lat: 34.078, lng: 75.418, elevation: 2895, kind: "valley", tier: 3, snow: true, season: "Nov–Apr", blurb: "Snow-bridge start of the Amarnath Yatra.", rails: R_KASHMIR, hub: "pahalgam", lastMile: "cab" }),
  P({ id: "yusmarg", name: "Yusmarg", state: "JK", district: "Budgam", lat: 33.833, lng: 74.665, elevation: 2396, kind: "valley", tier: 3, snow: true, season: "Dec–Mar", blurb: "Pine-meadow valley below the Pir Panjal.", rails: R_KASHMIR, hub: "srinagar-bs", lastMile: "shared-jeep" }),
  P({ id: "doodhpathri", name: "Doodhpathri", state: "JK", district: "Budgam", lat: 33.865, lng: 74.565, elevation: 2730, kind: "valley", tier: 3, snow: true, season: "Dec–Mar", blurb: "'Valley of Milk': meadows threaded with milky streams.", rails: R_KASHMIR, hub: "srinagar-bs", lastMile: "shared-jeep" }),
  P({ id: "kokernag", name: "Kokernag", state: "JK", district: "Anantnag", lat: 33.584, lng: 75.307, elevation: 2020, kind: "village", tier: 3, snow: true, season: "Dec–Feb", blurb: "Botanical spring gardens and trout streams.", rails: R_KASHMIR, hub: "anantnag", lastMile: "local-bus" }),
  P({ id: "verinag", name: "Verinag", state: "JK", district: "Anantnag", lat: 33.542, lng: 75.249, elevation: 1876, kind: "village", tier: 3, blurb: "Octagonal Mughal spring at the source of the Jhelum.", rails: R_KASHMIR, hub: "anantnag", lastMile: "local-bus" }),
  P({ id: "anantnag", name: "Anantnag", state: "JK", district: "Anantnag", lat: 33.7311, lng: 75.1487, elevation: 1600, kind: "town", tier: 3, blurb: "South Kashmir hub on the Jammu–Srinagar highway.", rails: R_KASHMIR }),
  P({ id: "baramulla", name: "Baramulla", state: "JK", district: "Baramulla", lat: 34.198, lng: 74.3636, elevation: 1593, kind: "town", tier: 3, blurb: "Jhelum-side town on the road to Uri.", rails: R_KASHMIR }),
  P({ id: "kupwara", name: "Kupwara", state: "JK", district: "Kupwara", lat: 34.5262, lng: 74.2546, elevation: 1615, kind: "town", tier: 3, blurb: "Frontier district of the Lolab and Bangus valleys.", rails: R_KASHMIR }),
  P({ id: "lolab", name: "Lolab Valley", state: "JK", district: "Kupwara", lat: 34.55, lng: 74.35, elevation: 1700, kind: "valley", tier: 3, snow: true, season: "Dec–Feb", blurb: "'Valley of Love': orchards and springs.", rails: R_KASHMIR, hub: "kupwara", lastMile: "shared-jeep" }),
  P({ id: "gurez", name: "Gurez", state: "JK", district: "Bandipora", lat: 34.633, lng: 74.833, elevation: 2400, kind: "valley", tier: 3, snow: true, season: "Nov–Apr", blurb: "Kishanganga valley beyond Razdan Pass, snowbound in winter.", rails: R_KASHMIR, hub: "bandipora", lastMile: "shared-jeep", cost: "remote" }),
  P({ id: "bandipora", name: "Bandipora", state: "JK", district: "Bandipora", lat: 34.417, lng: 74.644, elevation: 1580, kind: "town", tier: 3, blurb: "Wular Lake town and gateway to Gurez.", rails: R_KASHMIR }),
  P({ id: "ganderbal", name: "Ganderbal", state: "JK", district: "Ganderbal", lat: 34.227, lng: 74.774, elevation: 1619, kind: "town", tier: 3, blurb: "Sindh valley district HQ.", rails: R_KASHMIR }),
  P({ id: "naranag", name: "Naranag", state: "JK", district: "Ganderbal", lat: 34.354, lng: 74.975, elevation: 2128, kind: "village", tier: 3, snow: true, season: "Dec–Mar", blurb: "Ancient temples and the trailhead for Gangabal lake.", rails: R_KASHMIR, hub: "ganderbal", lastMile: "shared-jeep" }),
  P({ id: "shopian", name: "Shopian", state: "JK", district: "Shopian", lat: 33.72, lng: 74.835, elevation: 2146, kind: "town", tier: 3, snow: true, season: "Dec–Feb", blurb: "Apple town on the historic Mughal Road.", rails: R_KASHMIR }),
  P({ id: "pirkigali", name: "Pir Ki Gali", state: "JK", district: "Shopian", lat: 33.638, lng: 74.559, elevation: 3490, kind: "pass", tier: 3, snow: true, season: "Nov–Apr", blurb: "The Mughal Road's 3,490 m Pir Panjal crossing, snowbound in winter.", rails: R_KASHMIR, hub: "shopian", lastMile: "cab" }),
  P({ id: "qazigund", name: "Qazigund", state: "JK", district: "Anantnag", lat: 33.59, lng: 75.165, elevation: 1670, kind: "town", tier: 3, snow: true, season: "Dec–Feb", blurb: "'Gateway of Kashmir', just beyond the Navyug tunnel.", rails: R_KASHMIR }),
  P({ id: "sinthan", name: "Sinthan Top", state: "JK", district: "Anantnag", lat: 33.578, lng: 75.517, elevation: 3748, kind: "pass", tier: 3, snow: true, season: "Nov–May", blurb: "3,748 m pass linking Kashmir and Kishtwar. Open in summer only.", rails: R_KASHMIR, hub: "anantnag", lastMile: "cab" }),
  P({ id: "patnitop", name: "Patnitop", state: "JK", district: "Udhampur", lat: 33.087, lng: 75.333, elevation: 2024, kind: "hill-station", tier: 2, snow: true, season: "Dec–Feb", blurb: "Pine plateau for sledging and skiing on the Jammu–Srinagar road.", rails: R_JAMMU_HILLS }),
  P({ id: "sanasar", name: "Sanasar", state: "JK", district: "Ramban", lat: 33.147, lng: 75.247, elevation: 2079, kind: "valley", tier: 3, snow: true, season: "Dec–Feb", blurb: "Cup-shaped meadow for paragliding and snow play.", rails: R_JAMMU_HILLS, hub: "patnitop", lastMile: "cab" }),
  P({ id: "bhaderwah", name: "Bhaderwah", state: "JK", district: "Doda", lat: 32.98, lng: 75.713, elevation: 1613, kind: "hill-station", tier: 3, snow: true, season: "Dec–Mar", blurb: "Doda's 'Mini Kashmir', with the Padri pass snowfields.", rails: R_JAMMU_HILLS }),
  P({ id: "doda", name: "Doda", state: "JK", district: "Doda", lat: 33.145, lng: 75.548, elevation: 1107, kind: "town", tier: 3, blurb: "Chenab valley district HQ.", rails: R_JAMMU_HILLS }),
  P({ id: "kishtwar", name: "Kishtwar", state: "JK", district: "Kishtwar", lat: 33.3116, lng: 75.7662, elevation: 1638, kind: "town", tier: 3, snow: true, season: "Dec–Mar", blurb: "Saffron fields and the wild Warwan and Paddar valleys.", rails: R_JAMMU_HILLS }),
  P({ id: "banihal", name: "Banihal", state: "JK", district: "Ramban", lat: 33.436, lng: 75.195, elevation: 1676, kind: "town", tier: 3, snow: true, season: "Dec–Feb", blurb: "Jawahar Tunnel town, where the Pir Panjal meets the railway.", rails: R_JAMMU_HILLS }),
  P({ id: "ramban", name: "Ramban", state: "JK", district: "Ramban", lat: 33.242, lng: 75.237, elevation: 1156, kind: "town", tier: 3, blurb: "Chenab gorge town on NH-44.", rails: R_JAMMU_HILLS }),
  P({ id: "poonch", name: "Poonch", state: "JK", district: "Poonch", lat: 33.77, lng: 74.093, elevation: 981, kind: "town", tier: 3, blurb: "Pir Panjal frontier town at the end of the Mughal Road.", rails: ["JAT"] }),
  P({ id: "rajouri", name: "Rajouri", state: "JK", district: "Rajouri", lat: 33.378, lng: 74.308, elevation: 915, kind: "town", tier: 3, blurb: "Old Mughal halting town below the Pir Panjal.", rails: ["JAT"] }),

  // ───────────────────────── Ladakh ─────────────────────────
  P({ id: "leh", name: "Leh", state: "LA", district: "Leh", lat: 34.1526, lng: 77.5771, elevation: 3500, kind: "hill-station", tier: 1, snow: true, season: "Dec–Feb", blurb: "Cold-desert capital of palaces, gompas and high passes.", rails: R_KASHMIR, hub: "leh-bs" }),
  P({ id: "nubra", name: "Nubra (Diskit)", state: "LA", district: "Leh", lat: 34.544, lng: 77.559, elevation: 3144, kind: "valley", tier: 2, blurb: "Diskit's giant Buddha and double-humped camels.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "shared-jeep" }),
  P({ id: "hunder", name: "Hunder", state: "LA", district: "Leh", lat: 34.583, lng: 77.483, elevation: 3080, kind: "village", tier: 3, blurb: "Sand dunes between snow peaks.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "shared-jeep", cost: "remote" }),
  P({ id: "turtuk", name: "Turtuk", state: "LA", district: "Leh", lat: 34.847, lng: 76.827, elevation: 2900, kind: "village", tier: 3, blurb: "Balti apricot village near the Line of Control.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "shared-jeep" }),
  P({ id: "pangong", name: "Pangong Tso", state: "LA", district: "Leh", lat: 33.97, lng: 78.35, elevation: 4350, kind: "lake", tier: 2, snow: true, season: "Nov–Mar", blurb: "Ever-shifting blue lake at 4,350 m that freezes in winter.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "shared-jeep" }),
  P({ id: "tsomoriri", name: "Tso Moriri", state: "LA", district: "Leh", lat: 32.967, lng: 78.265, elevation: 4522, kind: "lake", tier: 3, snow: true, season: "Nov–Apr", blurb: "Remote high lake of the nomadic Changpa herders.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "cab" }),
  P({ id: "hanle", name: "Hanle", state: "LA", district: "Leh", lat: 32.7794, lng: 78.9643, elevation: 4500, kind: "village", tier: 3, snow: true, season: "Nov–Mar", blurb: "India's first Dark Sky Reserve, at 4,500 m.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "cab" }),
  P({ id: "khardungla", name: "Khardung La", state: "LA", district: "Leh", lat: 34.278, lng: 77.604, elevation: 5359, kind: "pass", tier: 3, snow: true, season: "Oct–May", blurb: "Iconic 5,359 m motorable pass on the road to Nubra.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "cab" }),
  P({ id: "lamayuru", name: "Lamayuru", state: "LA", district: "Leh", lat: 34.283, lng: 76.774, elevation: 3510, kind: "pilgrimage", tier: 3, blurb: "'Moonland' monastery on the Srinagar–Leh highway.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "shared-jeep" }),
  P({ id: "alchi", name: "Alchi", state: "LA", district: "Leh", lat: 34.224, lng: 77.173, elevation: 3150, kind: "village", tier: 3, blurb: "11th-century murals in a riverside monastery.", rails: R_KASHMIR, hub: "leh-bs", lastMile: "shared-jeep" }),
  P({ id: "kargil", name: "Kargil", state: "LA", district: "Kargil", lat: 34.5539, lng: 76.1349, elevation: 2676, kind: "town", tier: 2, snow: true, season: "Dec–Feb", blurb: "Suru valley town and Kargil War memorial country.", rails: R_KASHMIR }),
  P({ id: "drass", name: "Drass", state: "LA", district: "Kargil", lat: 34.429, lng: 75.757, elevation: 3280, kind: "town", tier: 3, snow: true, season: "Nov–Apr", blurb: "One of the coldest inhabited places on Earth.", rails: R_KASHMIR, cost: "remote" }),
  P({ id: "padum", name: "Padum (Zanskar)", state: "LA", district: "Kargil", lat: 33.466, lng: 76.883, elevation: 3657, kind: "town", tier: 3, snow: true, season: "Nov–Apr", blurb: "Zanskar's capital and home of the frozen-river Chadar trek.", rails: R_KASHMIR, hub: "kargil", lastMile: "shared-jeep", cost: "remote" }),
];

const existingPlaceIds = new Set(BASE_PLACES.map((place) => place.id));
export const PLACES: Place[] = [
  ...BASE_PLACES,
  ...CITY_DIRECTORY.filter((entry) => !existingPlaceIds.has(entry.id)).map((entry) =>
    P({ ...entry, kind: "gateway", tier: 1, rails: [] }),
  ),
];

export const CITY_DIRECTORY_BY_ID = Object.fromEntries(CITY_DIRECTORY.map((entry) => [entry.id, entry]));
export const PLACE_BY_ID: Record<string, Place> = Object.fromEntries(PLACES.map((p) => [p.id, p]));

export const GATEWAY_CITY_IDS = PLACES.filter((place) => place.kind === "gateway").map((place) => place.id);

export const KIND_LABEL: Record<PlaceKind, string> = {
  gateway: "Gateway city",
  "hill-station": "Hill station",
  town: "Town / district HQ",
  village: "Village",
  valley: "Valley / meadow",
  pass: "Mountain pass",
  lake: "High-altitude lake",
  trek: "Trek",
  pilgrimage: "Pilgrimage",
};

export function searchPlaces(query: string, limit = 7): Place[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return PLACES.map((p) => {
    const name = p.name.toLowerCase();
    const score = name.startsWith(q)
      ? 0
      : name.includes(q)
        ? 1
        : p.district.toLowerCase().includes(q) || STATES[p.state].name.toLowerCase().includes(q)
          ? 2
          : 9;
    return { p, score };
  })
    .filter((x) => x.score < 9)
    .sort((a, b) => a.score - b.score || a.p.tier - b.p.tier || a.p.name.localeCompare(b.p.name))
    .slice(0, limit)
    .map((x) => x.p);
}
