"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Globe2, LocateFixed, Minus, Mountain, Plus, Satellite, Search, Snowflake, TramFront, X } from "lucide-react";
import SegmentedTabs from "./SegmentedTabs";
import PlaceGuideDialog from "./PlaceGuideDialog";
import type { MapApi, MapMode, PickRole } from "./TripMap";
import { PLACE_BY_ID, STATES, searchPlaces } from "@/lib/places";
import type { PathSegment, Place } from "@/lib/types";

const TripMap = dynamic(() => import("./TripMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <div className="flex flex-col items-center gap-3 text-ink-soft">
        <Mountain className="h-8 w-8 animate-pulse" strokeWidth={1.4} />
        <span className="text-sm">Unfolding the Himalayan map…</span>
      </div>
    </div>
  ),
});

interface Props {
  fromId: string | null;
  toId: string | null;
  mode: MapMode;
  onModeChange: (m: MapMode) => void;
  path: PathSegment[];
  routeKey: string;
  pickRole: PickRole;
  onPick: (role: PickRole, id: string) => void;
}

const MODES = [
  { value: "satellite" as const, label: "Satellite", icon: <Satellite className="h-3.5 w-3.5" strokeWidth={1.9} /> },
  { value: "terrain" as const, label: "Terrain", icon: <Mountain className="h-3.5 w-3.5" strokeWidth={1.9} /> },
  { value: "transit" as const, label: "Transit", icon: <TramFront className="h-3.5 w-3.5" strokeWidth={1.9} /> },
];

export default function MapPanel({ fromId, toId, mode, onModeChange, path, routeKey, pickRole, onPick }: Props) {
  const apiRef = useRef<MapApi | null>(null);
  const mapViewportRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [wheel, setWheel] = useState(false);
  const [guidePlace, setGuidePlace] = useState<Place | null>(null);
  const [mapVisible, setMapVisible] = useState(false);
  const results = useMemo(() => searchPlaces(query), [query]);

  useEffect(() => {
    const viewport = mapViewportRef.current;
    if (!viewport) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = window.requestAnimationFrame(() => setMapVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMapVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px" },
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  const handleReady = useCallback((api: MapApi) => {
    apiRef.current = api;
  }, []);

  const choose = (id: string) => {
    apiRef.current?.focusPlace(id);
    setQuery("");
  };
  const hint = !fromId
    ? "Tap any place, then choose “Start here”"
    : !toId
      ? "Now tap your destination, then choose “Go here”"
      : wheel
        ? "Scroll to zoom · tap a city for transport, travel and food details"
        : "Search or tap mapped cities · use the globe to view all India";

  return (
    <div className="glass reveal relative mt-5 rounded-[30px] p-1.5" style={{ ["--d" as string]: "120ms" }}>
      <div ref={mapViewportRef} className="relative h-[420px] overflow-hidden rounded-[24px] sm:h-[560px] lg:h-[620px]">
        {mapVisible ? (
          <TripMap
            fromId={fromId}
            toId={toId}
            mode={mode}
            path={path}
            routeKey={routeKey}
            pickRole={pickRole}
            onPick={onPick}
            onLearn={(id) => setGuidePlace(PLACE_BY_ID[id] ?? null)}
            onReady={handleReady}
            onWheelChange={setWheel}
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-sm text-ink-soft">
            The map loads as you get closer.
          </div>
        )}
        <div className="map-vignette pointer-events-none absolute inset-0 z-[5]" />

        {/* search */}
        <div className="absolute left-3 top-3 z-10 w-[min(300px,calc(100%-24px))]">
          <div className="glass-strong flex items-center gap-2 rounded-full px-3.5 py-2">
            <Search className="h-4 w-4 shrink-0 text-ink-faint" strokeWidth={1.9} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) choose(results[0].id);
                if (e.key === "Escape") setQuery("");
              }}
              placeholder="Find a city, hill station, village, district…"
              aria-label="Search places on the map"
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-ink-faint hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {results.length > 0 && (
            <ul className="glass-strong toast mt-2 max-h-72 overflow-auto rounded-2xl p-1.5">
              {results.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => choose(p.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-ink">{p.name}</span>
                      <span className="block text-[11px] text-ink-faint">
                        {p.district} · {STATES[p.state].short} · {p.elevation.toLocaleString("en-IN")} m
                      </span>
                    </span>
                    {p.snow && <Snowflake className="h-3.5 w-3.5 shrink-0 text-glacier" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* mode switcher */}
        <div className="absolute right-3 top-3 z-10 hidden sm:block">
          <SegmentedTabs options={MODES} value={mode} onChange={onModeChange} ariaLabel="Map style" size="sm" className="map-mode-tabs" />
        </div>
        <div className="absolute right-3 top-[62px] z-10 sm:hidden">
          <SegmentedTabs
            options={MODES.map((m) => ({ ...m, label: m.label.slice(0, 3) }))}
            value={mode}
            onChange={onModeChange}
            ariaLabel="Map style"
            size="sm"
            className="map-mode-tabs"
          />
        </div>

        {/* legend */}
        <div className="glass-strong absolute bottom-3 left-3 z-10 hidden rounded-2xl px-3.5 py-3 text-[11px] text-ink-soft md:block">
          <div className="eyebrow mb-2 !text-[9px]">Legend</div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-1.5">
            <span className="flex items-center gap-2">
              <i className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#efe0cc] ring-2 ring-[#62483466]" /> Gateway city
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-4 w-[18px] border-t-2 border-dashed border-[#c99a6f]" /> Train
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#fffaf3] ring-2 ring-[#46342880]" /> Hill town
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-4 w-[18px] border-t-2 border-dashed border-[#7fa392]" /> State bus
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#f5faff] ring-2 ring-[#56748c99]" /> Snowfall spot
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-4 w-[18px] border-t-2 border-dotted border-[#7d98ad]" /> Last mile
            </span>
          </div>
        </div>

        {/* zoom */}
        <div className="absolute bottom-10 right-3 z-10 flex flex-col gap-2">
          {[
            { label: "Zoom in", icon: <Plus className="h-4 w-4" />, action: "zoomIn" },
            { label: "Zoom out", icon: <Minus className="h-4 w-4" />, action: "zoomOut" },
            { label: "Reset view", icon: <LocateFixed className="h-4 w-4" />, action: "reset" },
            { label: "View all India", icon: <Globe2 className="h-4 w-4" />, action: "showIndia" },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => {
                if (b.action === "zoomIn") apiRef.current?.zoomIn();
                else if (b.action === "zoomOut") apiRef.current?.zoomOut();
                else if (b.action === "reset") apiRef.current?.reset();
                else apiRef.current?.showIndia();
              }}
              aria-label={b.label}
              title={b.label}
              className="glass-strong grid h-10 w-10 place-items-center rounded-full text-ink transition hover:-translate-y-0.5"
            >
              {b.icon}
            </button>
          ))}
        </div>

        {/* hint */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 hidden -translate-x-1/2 sm:block md:bottom-4">
          <div key={hint} className="glass-strong toast whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold text-ink-soft">
            <span className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${pickRole === "from" ? "bg-sage" : "bg-accent"}`} />
            {hint}
          </div>
        </div>
        {guidePlace && <PlaceGuideDialog key={guidePlace.id} place={guidePlace} onClose={() => setGuidePlace(null)} />}
      </div>
    </div>
  );
}
