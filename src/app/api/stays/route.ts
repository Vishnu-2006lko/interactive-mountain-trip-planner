const STAY_TYPES = {
  hostel: { label: "Hostel", budgetRank: 1 },
  guest_house: { label: "Guest house", budgetRank: 2 },
  camp_site: { label: "Campsite", budgetRank: 3 },
  alpine_hut: { label: "Alpine hut", budgetRank: 3 },
  apartment: { label: "Apartment", budgetRank: 4 },
  motel: { label: "Motel", budgetRank: 5 },
  chalet: { label: "Chalet", budgetRank: 5 },
  hotel: { label: "Hotel", budgetRank: 6 },
} as const;

const FOOD_TYPES = {
  restaurant: "Restaurant",
  cafe: "Cafe",
  fast_food: "Fast food",
  food_court: "Food court",
  ice_cream: "Ice cream",
} as const;

const RADIUS_METERS = 20_000;
const FOOD_RADIUS_METERS = 5_000;

interface Stay {
  id: string;
  name: string;
  type: string;
  category: string;
  distanceKm: number;
  website?: string;
}

interface FoodPlace {
  id: string;
  name: string;
  category: string;
  distanceKm: number;
  cuisine?: string;
  openingHours?: string;
  website?: string;
}

interface OverpassElement {
  type?: unknown;
  id?: unknown;
  lat?: unknown;
  lon?: unknown;
  center?: { lat?: unknown; lon?: unknown };
  tags?: Record<string, unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getWebsite(tags: Record<string, unknown>) {
  const value = tags.website ?? tags["contact:website"];
  if (typeof value !== "string" || !value.trim()) return undefined;

  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function toStay(value: unknown, origin: { lat: number; lon: number }): (Stay & { budgetRank: number }) | null {
  if (!isRecord(value)) return null;
  const element = value as OverpassElement;
  const tags = element.tags;
  if (!tags || !isRecord(tags)) return null;

  const name = typeof tags.name === "string" ? tags.name.trim() : "";
  const tourism = typeof tags.tourism === "string" ? tags.tourism : "";
  const category = STAY_TYPES[tourism as keyof typeof STAY_TYPES];
  const center = isRecord(element.center) ? element.center : undefined;
  const lat = typeof element.lat === "number" ? element.lat : center?.lat;
  const lon = typeof element.lon === "number" ? element.lon : center?.lon;

  if (
    !name ||
    !category ||
    typeof element.type !== "string" ||
    typeof element.id !== "number" ||
    typeof lat !== "number" ||
    typeof lon !== "number"
  ) {
    return null;
  }

  return {
    id: `${element.type}/${element.id}`,
    name,
    type: tourism,
    category: category.label,
    budgetRank: category.budgetRank,
    distanceKm: haversineKm(origin.lat, origin.lon, lat, lon),
    website: getWebsite(tags),
  };
}

function toFoodPlace(value: unknown, origin: { lat: number; lon: number }): FoodPlace | null {
  if (!isRecord(value)) return null;
  const element = value as OverpassElement;
  const tags = element.tags;
  if (!tags || !isRecord(tags)) return null;

  const name = typeof tags.name === "string" ? tags.name.trim() : "";
  const amenity = typeof tags.amenity === "string" ? tags.amenity : "";
  const category = FOOD_TYPES[amenity as keyof typeof FOOD_TYPES];
  const center = isRecord(element.center) ? element.center : undefined;
  const lat = typeof element.lat === "number" ? element.lat : center?.lat;
  const lon = typeof element.lon === "number" ? element.lon : center?.lon;

  if (
    !name ||
    !category ||
    typeof element.type !== "string" ||
    typeof element.id !== "number" ||
    typeof lat !== "number" ||
    typeof lon !== "number"
  ) {
    return null;
  }

  return {
    id: `${element.type}/${element.id}`,
    name,
    category,
    distanceKm: haversineKm(origin.lat, origin.lon, lat, lon),
    cuisine: typeof tags.cuisine === "string" ? tags.cuisine : undefined,
    openingHours: typeof tags.opening_hours === "string" ? tags.opening_hours : undefined,
    website: getWebsite(tags),
  };
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const latParam = params.get("lat");
  const lonParam = params.get("lon");
  const lat = Number(latParam);
  const lon = Number(lonParam);

  if (
    !latParam?.trim() ||
    !lonParam?.trim() ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return Response.json({ error: "A valid destination latitude and longitude are required." }, { status: 400 });
  }

  const stayFilter = '["tourism"~"^(hotel|hostel|guest_house|motel|chalet|alpine_hut|camp_site|apartment)$"]';
  const foodFilter = '["amenity"~"^(restaurant|cafe|fast_food|food_court|ice_cream)$"]';
  const query = `[out:json][timeout:20];(node${stayFilter}(around:${RADIUS_METERS},${lat},${lon});way${stayFilter}(around:${RADIUS_METERS},${lat},${lon});relation${stayFilter}(around:${RADIUS_METERS},${lat},${lon});node${foodFilter}(around:${FOOD_RADIUS_METERS},${lat},${lon});way${foodFilter}(around:${FOOD_RADIUS_METERS},${lat},${lon});relation${foodFilter}(around:${FOOD_RADIUS_METERS},${lat},${lon}););out center tags;`;
  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "PahadiTripPlanner/1.0" },
      signal: AbortSignal.timeout(20_000),
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      console.error("OpenStreetMap stay search failed with status:", response.status);
      return Response.json(
        {
          stays: [],
          foodPlaces: [],
          notice: "Nearby listing data is temporarily unavailable.",
        },
        {
          status: 200,
          headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900" },
        },
      );
    }

    const data: unknown = await response.json();
    if (!isRecord(data) || !Array.isArray(data.elements)) {
      console.error("OpenStreetMap returned an unexpected stay search response.");
      return Response.json({ error: "Nearby OpenStreetMap listings returned an unexpected response." }, { status: 502 });
    }

    const stays = (data.elements as unknown[])
      .map((element) => toStay(element, { lat, lon }))
      .filter((stay): stay is Stay & { budgetRank: number } => stay !== null)
      .sort((a, b) => a.budgetRank - b.budgetRank || a.distanceKm - b.distanceKm || a.name.localeCompare(b.name))
      .map(({ budgetRank: _budgetRank, ...stay }) => ({
        ...stay,
        distanceKm: Math.round(stay.distanceKm * 10) / 10,
      }));

    const foodPlaces = (data.elements as unknown[])
      .map((element) => toFoodPlace(element, { lat, lon }))
      .filter((place): place is FoodPlace => place !== null)
      .sort((a, b) => a.distanceKm - b.distanceKm || a.name.localeCompare(b.name))
      .map((place) => ({ ...place, distanceKm: Math.round(place.distanceKm * 10) / 10 }));

    return Response.json({ stays, foodPlaces });
  } catch (error) {
    console.error("OpenStreetMap stay search failed:", error);
    return Response.json(
      {
        stays: [],
        foodPlaces: [],
        notice: "Nearby listing data is temporarily unavailable.",
      },
      {
        status: 200,
        headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900" },
      },
    );
  }
}
