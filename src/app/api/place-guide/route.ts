import { NextResponse } from "next/server";
import { PLACE_BY_ID, STATES } from "@/lib/places";
import type { Place } from "@/lib/types";

export const dynamic = "force-dynamic";

interface SearchResponse {
  query?: {
    search?: Array<{ title: string; snippet: string }>;
  };
}

interface ExtractResponse {
  query?: {
    pages?: Record<string, { title: string; extract?: string }>;
  };
}

interface CommonsImageInfo {
  thumburl?: string;
  descriptionurl?: string;
  extmetadata?: Record<string, { value?: string }>;
}

interface CommonsSearchResponse {
  query?: {
    pages?: Record<string, { title: string; imageinfo?: CommonsImageInfo[] }>;
  };
}

interface PlacePhoto {
  url: string;
  title: string;
  description: string;
  credit: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  isRegional: boolean;
}

function normalize(value: string) {
  return value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function plainText(value: string | undefined) {
  return (value ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

async function loadPlacePhoto(place: Place): Promise<PlacePhoto | null> {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `${place.name} ${place.district} ${STATES[place.state].name}`,
    gsrnamespace: "6",
    gsrlimit: "8",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "1200",
    format: "json",
  });
  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 43_200 },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Wikimedia Commons returned HTTP ${response.status}`);

  const result = (await response.json()) as CommonsSearchResponse;
  const placeName = normalize(place.name);
  const candidates: Array<PlacePhoto & { score: number }> = [];
  for (const page of Object.values(result.query?.pages ?? {})) {
    const info = page.imageinfo?.[0];
    if (!info?.thumburl || !info.descriptionurl) continue;
    const metadata = info.extmetadata ?? {};
    const description = plainText(metadata.ImageDescription?.value);
    const categories = plainText(metadata.Categories?.value);
    const searchableText = normalize(`${page.title} ${description} ${categories}`);
    const titleMatch = normalize(page.title).includes(placeName);
    const placeMatch = searchableText.includes(placeName);
    const regionalMatch = searchableText.includes(normalize(place.district)) || searchableText.includes("himalaya");
    if (!placeMatch && !regionalMatch) continue;
    candidates.push({
        url: info.thumburl,
        title: page.title.replace(/^File:/, "").replace(/\.[^.]+$/, "").replace(/_/g, " "),
        description,
        credit: plainText(metadata.Artist?.value) || "Wikimedia Commons contributor",
        license: plainText(metadata.LicenseShortName?.value) || "See source page",
        licenseUrl: metadata.LicenseUrl?.value ?? info.descriptionurl,
        sourceUrl: info.descriptionurl,
        isRegional: !titleMatch && !normalize(description).includes(placeName),
        score: (titleMatch ? 4 : 0) + (placeMatch ? 2 : 0) + (regionalMatch ? 1 : 0),
    });
  }
  candidates.sort((a, b) => b.score - a.score);

  const best = candidates[0];
  if (!best) return null;
  const { score: _score, ...photo } = best;
  return photo;
}

function getSection(text: string, names: string[]) {
  const sections = text.split(/^\s*={2,}\s*(.*?)\s*={2,}\s*$/m);
  for (let i = 1; i < sections.length; i += 2) {
    if (names.includes(normalize(sections[i]))) {
      return sections[i + 1]?.trim() ?? "";
    }
  }
  return "";
}

function excerpt(value: string, maximum: number) {
  const text = value.trim();
  if (text.length <= maximum) return text;
  const prefix = text.slice(0, maximum);
  const boundary = Math.max(prefix.lastIndexOf(". "), prefix.lastIndexOf("\n"));
  return `${prefix.slice(0, boundary > maximum * 0.65 ? boundary + 1 : maximum).trimEnd()}…`;
}

async function wikiJson<T>(params: URLSearchParams): Promise<T> {
  const response = await fetch(`https://en.wikivoyage.org/w/api.php?${params}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 43_200 },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Wikivoyage returned HTTP ${response.status}`);
  return (await response.json()) as T;
}

/** GET /api/place-guide?id=manali */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const place = PLACE_BY_ID[id];
  if (!place) return NextResponse.json({ error: "Unknown mapped place" }, { status: 404 });

  const photoPromise = loadPlacePhoto(place).catch((error: unknown) => {
    console.error("GET /api/place-guide photo lookup failed", error);
    return null;
  });

  try {
    const searchParams = new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: place.name,
      srlimit: "5",
      format: "json",
      origin: "*",
    });
    const search = await wikiJson<SearchResponse>(searchParams);
    const results = search.query?.search ?? [];
    const queryName = normalize(place.name);
    const match =
      results.find((result) => normalize(result.title) === queryName) ??
      results.find((result) => normalize(result.snippet.replace(/<[^>]*>/g, "")).includes(queryName));

    if (!match) {
      const image = await photoPromise;
      return NextResponse.json({
        article: null,
        image,
        imageWarning: image ? undefined : "No openly licensed place photo could be matched right now.",
        warning: "No matching Wikivoyage article was found.",
      });
    }

    const extractParams = new URLSearchParams({
      action: "query",
      prop: "extracts",
      explaintext: "1",
      titles: match.title,
      format: "json",
      redirects: "1",
      origin: "*",
    });
    const extracted = await wikiJson<ExtractResponse>(extractParams);
    const page = Object.values(extracted.query?.pages ?? {})[0];
    if (!page?.extract) {
      const image = await photoPromise;
      return NextResponse.json({
        article: null,
        image,
        imageWarning: image ? undefined : "No openly licensed place photo could be matched right now.",
        warning: "The matching article has no published guide text.",
      });
    }

    const text = page.extract;
    const firstSection = text.search(/^\s*={2,}\s*.*?\s*={2,}\s*$/m);
    const intro = excerpt(firstSection < 0 ? text : text.slice(0, firstSection), 500);
    const highlights = excerpt([getSection(text, ["see"]), getSection(text, ["do"])].filter(Boolean).join("\n\n"), 900);
    const transport = excerpt([getSection(text, ["get in"]), getSection(text, ["get around"])].filter(Boolean).join("\n\n"), 800);
    const food = excerpt([getSection(text, ["eat"]), getSection(text, ["drink"])].filter(Boolean).join("\n\n"), 600);
    const title = page.title;

    const image = await photoPromise;
    return NextResponse.json({
      image,
      imageWarning: image ? undefined : "No openly licensed place photo could be matched right now.",
      article: {
        title,
        intro,
        highlights,
        transport,
        food,
        sourceUrl: `https://en.wikivoyage.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
      },
    });
  } catch (error) {
    console.error("GET /api/place-guide failed", error);
    return NextResponse.json({ error: "The external city guide is temporarily unavailable." }, { status: 502 });
  }
}
