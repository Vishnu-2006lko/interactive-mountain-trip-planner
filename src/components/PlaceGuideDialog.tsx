"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, MapPin, Mountain, Utensils, X } from "lucide-react";
import { PLACES, STATE_CUISINE, STATES } from "@/lib/places";
import { TREK_ROUTES_BY_PLACE_ID } from "@/lib/treks";
import type { Place } from "@/lib/types";
import PlaceWeather from "./PlaceWeather";
import StayOptions from "./StayOptions";

interface GuideArticle {
  title: string;
  intro: string;
  highlights: string;
  transport: string;
  food: string;
  sourceUrl: string;
}

interface GuidePhoto {
  url: string;
  title: string;
  description: string;
  credit: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  isRegional: boolean;
}

interface Props {
  place: Place;
  onClose: () => void;
}

function distanceKm(a: Place, b: Place) {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const value = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(value)));
}

export default function PlaceGuideDialog({ place, onClose }: Props) {
  const [article, setArticle] = useState<GuideArticle | null>(null);
  const [photo, setPhoto] = useState<GuidePhoto | null>(null);
  const [warning, setWarning] = useState("");
  const [photoWarning, setPhotoWarning] = useState("");
  const [loading, setLoading] = useState(true);

  const nearby = useMemo(
    () =>
      PLACES.filter((candidate) => candidate.id !== place.id)
        .map((candidate) => ({ place: candidate, distance: distanceKm(place, candidate) }))
        .filter((entry) => entry.distance <= 75)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 5),
    [place],
  );
  const treks = TREK_ROUTES_BY_PLACE_ID[place.id] ?? [];
  const aboutText = article?.intro || place.blurb;

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/place-guide?id=${encodeURIComponent(place.id)}`, { signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as {
          article?: GuideArticle | null;
          image?: GuidePhoto | null;
          imageWarning?: string;
          warning?: string;
          error?: string;
        };
        if (!response.ok) throw new Error(result.error ?? "Could not load the external guide.");
        setArticle(result.article ?? null);
        setPhoto(result.image ?? null);
        setPhotoWarning(result.imageWarning ?? "");
        setWarning(result.warning ?? "");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setWarning(error instanceof Error ? error.message : "The external guide is unavailable.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [place.id]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-[30] grid place-items-center bg-black/20 p-2 backdrop-blur-[2px] sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="place-guide-title"
        aria-busy={loading}
        className="glass-strong flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border border-line shadow-2xl"
        style={{ backgroundColor: "color-mix(in oklab, var(--panel-strong) 95%, transparent)" }}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="eyebrow">{STATES[place.state].name} · {place.district}</p>
            <h2 id="place-guide-title" className="mt-1 font-serif text-2xl text-ink sm:text-3xl">{place.name}</h2>
            <p className="mt-1 text-xs text-ink-faint">
              {place.kind.replace("-", " ")} · {place.elevation.toLocaleString("en-IN")} m elevation
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close place guide" className="rounded-full p-2 text-ink-soft transition hover:bg-line">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:space-y-4 sm:p-5">
          {loading && <p role="status" className="text-xs text-ink">Looking for a travel guide; local place information is below.</p>}
          {warning && <p className="rounded-xl bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] px-3 py-2 text-xs text-ink">{warning} Showing local place data where available.</p>}
          {photoWarning && <p className="rounded-xl bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] px-3 py-2 text-xs text-ink">{photoWarning}</p>}

          <section aria-labelledby="about-place-heading" className="overflow-hidden rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-3 sm:p-4">
            <h3 id="about-place-heading" className="mb-3 font-serif text-lg text-ink">About this place</h3>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-stretch sm:gap-4">
              <figure className="relative min-h-[175px] overflow-hidden rounded-xl bg-[linear-gradient(145deg,color-mix(in_oklab,var(--sage)_35%,transparent),color-mix(in_oklab,var(--accent)_28%,transparent))] sm:min-h-[205px]">
                {photo ? (
                  <>
                    <Image
                      src={photo.url}
                      alt={photo.description || photo.title}
                      fill
                      sizes="(max-width: 640px) 90vw, 360px"
                      unoptimized
                      className="object-cover"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-black/60 px-2.5 py-2 text-[10px] leading-snug text-white">
                      <span className="block truncate font-semibold">
                        {photo.isRegional ? `Regional view · ${STATES[place.state].short}` : photo.title}
                      </span>
                      <span className="block truncate">
                        Photo:{" "}
                        <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                          {photo.credit}
                        </a>{" "}
                        ·{" "}
                        <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                          {photo.license}
                        </a>
                      </span>
                    </figcaption>
                  </>
                ) : (
                  <div className="absolute inset-0 grid place-items-center p-4 text-center">
                    <div className="flex flex-col items-center gap-2 text-ink">
                      <Mountain className="h-8 w-8" strokeWidth={1.4} />
                      <span className="text-xs">A place photo isn’t available right now.</span>
                    </div>
                  </div>
                )}
              </figure>
              <div className="flex flex-col justify-center">
                <p className="line-clamp-6 text-xs leading-5 text-ink">{aboutText}</p>
                {article && (
                  <a
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-fit items-center gap-1 text-xs text-accent underline underline-offset-2"
                  >
                    Read the Wikivoyage guide <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </section>

          <details className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
            <summary className="cursor-pointer font-serif text-lg text-ink">Top sights &amp; activities</summary>
            {article?.highlights ? (
              <p className="mt-2 whitespace-pre-line text-xs leading-5 text-ink">{article.highlights}</p>
            ) : (
              <p className="mt-2 text-xs leading-5 text-ink">{place.blurb}</p>
            )}
          </details>

          {nearby.length > 0 && (
            <details className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
              <summary className="cursor-pointer font-serif text-lg text-ink">Nearby places</summary>
              <ul className="mt-2 space-y-2">
                {nearby.map(({ place: item, distance }) => (
                  <li key={item.id} className="flex items-start gap-2 text-xs leading-5 text-ink">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span><strong className="font-semibold text-ink">{item.name}</strong> · {distance.toFixed(1)} km · {item.blurb}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <details className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
            <summary className="cursor-pointer font-serif text-lg text-ink">Getting around</summary>
            {article?.transport ? (
              <p className="mt-2 whitespace-pre-line text-xs leading-5 text-ink">{article.transport}</p>
            ) : (
              <p className="mt-2 text-xs leading-5 text-ink">
                Regional buses use {STATES[place.state].operator}. Confirm schedules and fares with the operator.
              </p>
            )}
            {article?.transport && (
              <p className="mt-2 text-[11px] text-ink-faint">Guidebook transport notes are not live schedules, fares, or service alerts.</p>
            )}
          </details>

          <PlaceWeather place={place} />

          <details className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 font-serif text-lg text-ink">
              <Utensils className="h-4 w-4 text-accent" /> Local food
            </summary>
            <p className="mt-2 text-xs leading-5 text-ink">
              <strong className="font-semibold text-ink">Regional specialties:</strong> {STATE_CUISINE[place.state].join(" · ")}
            </p>
            <p className="mt-1 text-[11px] text-ink-faint">Regional dishes; availability varies by town and season.</p>
            {article?.food && (
              <p className="mt-3 whitespace-pre-line border-t border-line pt-3 text-xs leading-5 text-ink">
                <strong className="font-semibold text-ink">Guidebook dining notes:</strong> {article.food}
              </p>
            )}
          </details>

          <StayOptions place={place} showFood />

          {treks.length > 0 && (
            <details className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
              <summary className="flex cursor-pointer list-none items-center gap-2 font-serif text-lg text-ink">
                <Mountain className="h-4 w-4 text-accent" /> Trek distances
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-ink-faint">
                Published route figures, not GPS measurements. Distances vary by trailhead, route choice, and current access.
              </p>
              <ul className="mt-3 space-y-3">
                {treks.map((trek) => (
                  <li key={trek.id} className="rounded-xl border border-line px-3 py-3">
                    <h3 className="font-semibold text-ink">{trek.name}</h3>
                    <p className="mt-1 text-xs text-ink-soft">{trek.trailhead} → {trek.destination}</p>
                    <p className="mt-1 text-sm font-semibold text-accent">{trek.distance}</p>
                    {trek.note && <p className="mt-1 text-xs leading-relaxed text-ink-faint">{trek.note}</p>}
                    <a
                      href={trek.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs text-ink-soft underline underline-offset-2"
                    >
                      Source: {trek.sourceName} <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
                Check current local administration, forest, and pilgrimage advisories before setting out; closures and trail conditions can change.
              </p>
            </details>
          )}

          {article && (
            <p className="flex flex-wrap items-center gap-1 text-[11px] text-ink-faint">
              Guide text: Wikivoyage contributors, CC BY-SA 3.0 ·{" "}
              <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
                {article.title} <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          )}

          <details className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
            <summary className="cursor-pointer font-serif text-base text-ink">Data sources and limits</summary>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-ink-soft">
              <li>Weather is a forecast model estimate, not an on-site observation or a road/trail condition report.</li>
              <li>OpenStreetMap stay and food entries can be incomplete or out of date; it does not provide room prices, availability, restaurant prices, or ratings.</li>
              <li>Transport guide text and route estimates are not live schedules, fares, or service alerts. Confirm details with the relevant operator.</li>
              <li>This planner has no dependable free public live feed for road closures or trek conditions. Check local administration and forest advisories.</li>
              <li>Public traveler reviews and verified ratings are not integrated; no review scores are displayed.</li>
            </ul>
          </details>
        </div>
      </section>
    </div>
  );
}
