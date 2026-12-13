import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const HARYANA_TARIFF_URL = "https://hartrans.gov.in/fare-structur/";

interface FareResult {
  method: "official-rate-table" | "range-midpoint" | "lowest-advertised" | "unavailable";
  amount: number | null;
  minimum: number | null;
  maximum: number | null;
  sourceName: string | null;
  sourceUrl: string | null;
  operatorPortal: string | null;
  checkedAt: string;
  note: string;
}

const PORTALS: Array<{ match: RegExp; url: string }> = [
  { match: /HRTC/i, url: "https://online.hrtchp.com/oprs-web/" },
  { match: /Uttarakhand Roadways|UTC/i, url: "https://utconline.uk.gov.in/" },
  { match: /JKRTC/i, url: "https://starbus.jk.gov.in/" },
  { match: /Punbus|PRTC/i, url: "https://punbusonline.com/" },
  { match: /CTU/i, url: "https://chdctu.gov.in/" },
  { match: /Haryana Roadways/i, url: "https://ebooking.hrtransport.gov.in/" },
  { match: /UPSRTC/i, url: "https://www.onlineupsrtc.co.in/" },
  { match: /DTC/i, url: "https://dtc.delhi.gov.in/" },
];

function citySlug(label: string) {
  const cleaned = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(?:isbt|bus stand|bus stop|bus terminal|railway station|junction|jn|cantt|cantonment|depot|station|main square|sector\s+\d+)\b/gi, " ")
    .replace(/\s+city$/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  const aliases: Record<string, string> = {
    "new delhi": "delhi",
    "gurugram": "gurgaon",
    "jammu tawi": "jammu",
    "kashmere gate": "delhi",
    "delhi kashmere gate": "delhi",
    "amb andaura": "amb",
  };
  const normalized = aliases[cleaned] ?? cleaned;
  const slug = normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 60 ? slug : "";
}

function parseAmount(value: string) {
  const amount = Number(value.replace(/,/g, ""));
  return Number.isFinite(amount) && amount > 0 && amount <= 100_000 ? amount : null;
}

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(x[\da-f]+|\d+);/gi, (_, code: string) => {
      const number = code[0].toLowerCase() === "x" ? Number.parseInt(code.slice(1), 16) : Number.parseInt(code, 10);
      return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : "";
    });
}

function readableText(html: string) {
  return decodeEntities(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function unavailable(
  operatorPortal: string | null,
  sourceUrl: string | null,
  note = "No public route fare summary is available. The ticket amount in the planner remains an estimate.",
): FareResult {
  return {
    method: "unavailable",
    amount: null,
    minimum: null,
    maximum: null,
    sourceName: null,
    sourceUrl,
    operatorPortal,
    checkedAt: new Date().toISOString(),
    note,
  };
}

/** GET /api/bus-fare?from=Delhi&to=Shimla&km=346&operator=HRTC&service=HRTC%20Ordinary */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const from = (params.get("from") ?? "").slice(0, 100);
  const to = (params.get("to") ?? "").slice(0, 100);
  const operator = (params.get("operator") ?? "").slice(0, 100);
  const service = (params.get("service") ?? "").slice(0, 100);
  const distanceKm = Number(params.get("km"));

  if (!from || !to || !Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 5000) {
    return NextResponse.json({ error: "Valid from, to and km values are required." }, { status: 400 });
  }

  const operatorPortal = PORTALS.find(({ match }) => match.test(operator))?.url ?? null;
  const fromSlug = citySlug(from);
  const toSlug = citySlug(to);
  const redBusUrl = fromSlug && toSlug ? `https://www.redbus.in/bus-tickets/${fromSlug}-to-${toSlug}` : null;
  const checkedAt = new Date().toISOString();

  if (/Haryana Roadways/i.test(operator)) {
    const distance = Math.floor(distanceKm * 2) / 2;
    const airConditioned = /\bAC\b|HVAC/i.test(service);
    const fare =
      airConditioned
        ? distance * 1.5
        : Math.min(distance, 100) + Math.max(0, distance - 100) * 1.05;
    return NextResponse.json({
      method: "official-rate-table",
      amount: Math.max(5, Math.ceil(fare)),
      minimum: null,
      maximum: null,
      sourceName: "Haryana Transport Department fare structure",
      sourceUrl: HARYANA_TARIFF_URL,
      operatorPortal,
      checkedAt,
      note: `Calculated from the published per-kilometre tariff (effective 15 May 2020) using the planner's estimated distance; tolls and route-specific adjustments may apply.`,
    } satisfies FareResult);
  }

  if (!redBusUrl || fromSlug === toSlug) {
    return NextResponse.json(unavailable(operatorPortal, null));
  }

  try {
    const response = await fetch(redBusUrl, {
      headers: { Accept: "text/html" },
      next: { revalidate: 21_600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return NextResponse.json(unavailable(operatorPortal, redBusUrl));

    const text = readableText(await response.text());
    const rangeMatch = text.match(
      /(?:ticket price|tickets? (?:starting|from))[\s\S]{0,250}?(?:INR|₹)\s*([\d,]+(?:\.\d{1,2})?)\s*(?:-|–|to)\s*(?:INR|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    );
    if (rangeMatch) {
      const minimum = parseAmount(rangeMatch[1]);
      const maximum = parseAmount(rangeMatch[2]);
      if (minimum !== null && maximum !== null && maximum >= minimum) {
        return NextResponse.json({
          method: "range-midpoint",
          amount: Math.round((minimum + maximum) / 2),
          minimum,
          maximum,
          sourceName: "RedBus public route summary",
          sourceUrl: redBusUrl,
          operatorPortal,
          checkedAt,
          note: "Midpoint of the public route-level fare range, not an average of date-specific available tickets. Verify the fare for your travel date.",
        } satisfies FareResult);
      }
    }

    const lowestMatch = text.match(/Cheapest Bus Ticket Price\s*:\s*(?:INR|₹)\s*([\d,]+(?:\.\d{1,2})?)/i);
    const minimum = lowestMatch ? parseAmount(lowestMatch[1]) : null;
    if (minimum !== null) {
      return NextResponse.json({
        method: "lowest-advertised",
        amount: minimum,
        minimum,
        maximum: null,
        sourceName: "RedBus public route summary",
        sourceUrl: redBusUrl,
        operatorPortal,
        checkedAt,
        note: "Lowest advertised route fare, not an average or a date-specific quote. Verify the fare for your travel date.",
      } satisfies FareResult);
    }

    return NextResponse.json(unavailable(operatorPortal, redBusUrl));
  } catch (error) {
    console.warn("Public bus fare lookup failed", error);
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return NextResponse.json(
      unavailable(
        operatorPortal,
        redBusUrl,
        timedOut
          ? "The public fare page timed out. The ticket amount in the planner remains an estimate."
          : "The public fare page could not be reached. The ticket amount in the planner remains an estimate.",
      ),
    );
  }
}
