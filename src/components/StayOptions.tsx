"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import type { Place } from "@/lib/types";

interface Stay {
  id: string;
  name: string;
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

type SearchState =
  | { key: string; status: "loading" }
  | { key: string; status: "loaded"; stays: Stay[]; foodPlaces: FoodPlace[] }
  | { key: string; status: "error"; message: string };

interface Props {
  place: Pick<Place, "name" | "lat" | "lng">;
  showFood?: boolean;
}

export default function StayOptions({ place, showFood = false }: Props) {
  const key = `${place.lat},${place.lng}`;
  const bookingSearch = new URL("https://www.booking.com/searchresults.html");
  bookingSearch.searchParams.set("ss", place.name);
  bookingSearch.searchParams.set("order", "price");
  const [state, setState] = useState<SearchState>({ key: "", status: "loading" });
  const current = state.key === key ? state : { key, status: "loading" as const };

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ lat: String(place.lat), lon: String(place.lng) });

    fetch(`/api/stays?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as { stays?: Stay[]; foodPlaces?: FoodPlace[]; error?: string };
        if (!response.ok)         throw new Error(result.error ?? "Could not load nearby listings.");
        if (!Array.isArray(result.stays) || !Array.isArray(result.foodPlaces)) {
          throw new Error("Nearby listings returned an invalid response.");
        }
        setState({ key, status: "loaded", stays: result.stays, foodPlaces: result.foodPlaces });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "error",
          message: error instanceof Error ? error.message : "Could not load nearby listings.",
        });
      });

    return () => controller.abort();
  }, [key, place.lat, place.lng]);

  return (
    <section className="border-t border-line px-6 py-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-serif text-lg text-ink">Nearby stays</h3>
        <a
          href={bookingSearch.toString()}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-semibold text-accent underline underline-offset-2"
        >
          Compare stay rates
        </a>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">
        Mapped stays within 20 km are ordered by stay type, not verified prices. OpenStreetMap has no rates or availability; check the booking search for current offers.
      </p>

      {current.status === "loading" && (
        <p className="mt-3 text-xs text-ink-soft" role="status">
          {showFood ? "Searching nearby stays and food…" : "Searching nearby stays…"}
        </p>
      )}
      {current.status === "error" && <p className="mt-3 text-xs text-rose" role="alert">{current.message}</p>}
      {current.status === "loaded" && current.stays.length === 0 && (
        <p className="mt-3 text-xs text-ink-soft">No mapped stays found nearby.</p>
      )}
      {current.status === "loaded" && current.stays.length > 0 && (
        <ul className="mt-3 divide-y divide-[var(--line)]">
          {current.stays.map((stay) => {
            const bookingUrl = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(`${stay.name}, ${place.name}`)}`;
            return (
              <li key={stay.id} className="flex flex-col gap-2 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{stay.name}</p>
                  <p className="text-[11px] text-ink-faint">{stay.category} · {stay.distanceKm.toFixed(1)} km away</p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs">
                  {stay.website && (
                    <a href={stay.website} target="_blank" rel="noopener noreferrer" className="text-ink-soft underline underline-offset-2">
                      Website
                    </a>
                  )}
                  <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-accent"
                  >
                    Check prices <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {showFood && current.status === "loaded" && (
        <div className="mt-5 border-t border-line pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-serif text-base text-ink">Nearby food</h4>
            <a
              href={`https://www.openstreetmap.org/#map=14/${place.lat}/${place.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-accent underline underline-offset-2"
            >
              Explore map
            </a>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">
            Mapped eateries within 5 km. Listings may be incomplete; prices and ratings are not provided.
          </p>
          {current.foodPlaces.length === 0 ? (
            <p className="mt-3 text-xs text-ink-soft">No mapped food places found nearby.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[var(--line)]">
              {current.foodPlaces.slice(0, 8).map((food) => (
                <li key={food.id} className="flex flex-col gap-1 py-2.5 first:pt-1 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <a
                      href={`https://www.openstreetmap.org/${food.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-ink underline decoration-line underline-offset-2"
                    >
                      {food.name}
                    </a>
                    <p className="text-[11px] text-ink-faint">
                      {food.category} · {food.distanceKm.toFixed(1)} km
                      {food.cuisine ? ` · ${food.cuisine}` : ""}
                    </p>
                    {food.openingHours && <p className="text-[10px] text-ink-faint">Hours as mapped: {food.openingHours}</p>}
                  </div>
                  {food.website && (
                    <a href={food.website} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[11px] text-ink-soft underline underline-offset-2">
                      Website
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className="mt-2 text-[10px] text-ink-faint">
        Listings © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">OpenStreetMap contributors</a>.
      </p>
    </section>
  );
}
