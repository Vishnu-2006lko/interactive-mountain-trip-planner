"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, MountainSnow, Snowflake, TrainFront } from "lucide-react";
import Scenery from "./Scenery";
import CursorAura from "./CursorAura";
import ClickEffects from "./ClickEffects";
import Header, { type SectionId } from "./Header";
import SearchBar from "./SearchBar";
import MapPanel from "./MapPanel";
import RouteTimeline from "./RouteTimeline";
import CostCard from "./CostCard";
import ExploreSection from "./ExploreSection";
import SavedTrips, { type SavedTripDTO } from "./SavedTrips";
import type { MapMode, PickRole } from "./TripMap";
import { PLACES, PLACE_BY_ID } from "@/lib/places";
import { CURATED } from "@/lib/curated";
import { clampDays, computeCost, isTravelStyle, planTrip } from "@/lib/planner";
import type { TravelStyle, TripPlan } from "@/lib/types";

type PlanRequestState =
  | { key: string; status: "loading" }
  | { key: string; status: "loaded"; plan: TripPlan; notice: string | null }
  | { key: string; status: "error"; message: string };

const QUICK_ROUTES: [string, string][] = [
  ["jalandhar", "mcleodganj"],
  ["jalandhar", "dalhousie"],
  ["jalandhar", "shimla"],
  ["chandigarh", "mcleodganj"],
  ["chandigarh", "manali"],
  ["delhi", "auli"],
  ["jammu", "gulmarg"],
  ["delhi", "nainital"],
];

const SNOW_COUNT = PLACES.filter((p) => p.snow).length;

type SearchParams = Record<string, string | string[] | undefined>;

function firstSearchParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function PlannerApp({ searchParams }: { searchParams: SearchParams }) {
  const initialFromId = firstSearchParam(searchParams.from);
  const initialToId = firstSearchParam(searchParams.to);
  const initialDays = firstSearchParam(searchParams.days);
  const initialStyle = firstSearchParam(searchParams.style);
  const [fromId, setFromId] = useState<string | null>(
    initialFromId && PLACE_BY_ID[initialFromId] ? initialFromId : "jalandhar",
  );
  const [toId, setToId] = useState<string | null>(
    initialToId && PLACE_BY_ID[initialToId] ? initialToId : "mcleodganj",
  );
  const [days, setDays] = useState(initialDays ? clampDays(Number(initialDays)) : 3);
  const [style, setStyle] = useState<TravelStyle>(isTravelStyle(initialStyle) ? initialStyle : "budget");
  const [planRequest, setPlanRequest] = useState<PlanRequestState>({ key: "", status: "loading" });
  const [mapMode, setMapMode] = useState<MapMode>("satellite");
  const [pickRole, setPickRole] = useState<PickRole>("to");
  const [section, setSection] = useState<SectionId>("plan");
  const [trips, setTrips] = useState<SavedTripDTO[]>([]);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripsError, setTripsError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedTripKey, setSavedTripKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const planKey = `${fromId ?? ""}>${toId ?? ""}:${style}`;
  const tripKey = `${planKey}:${days}`;
  const justSaved = savedTripKey === tripKey;
  const currentPlanRequest = planRequest.key === planKey ? planRequest : null;
  const plan = currentPlanRequest?.status === "loaded" ? currentPlanRequest.plan : null;
  const planLoading = Boolean(fromId && toId && fromId !== toId) && (!currentPlanRequest || currentPlanRequest.status === "loading");
  const planNotice =
    currentPlanRequest?.status === "loaded"
      ? currentPlanRequest.notice
      : currentPlanRequest?.status === "error"
        ? currentPlanRequest.message
        : null;
  const cost = useMemo(() => (plan ? computeCost(plan, days) : null), [plan, days]);
  const routeKey = `${fromId ?? ""}>${toId ?? ""}`;
  const emptyReason: "missing" | "same" = fromId && toId && fromId === toId ? "same" : "missing";

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    if (!fromId || !toId || fromId === toId) return;

    const controller = new AbortController();
    const params = new URLSearchParams({ from: fromId, to: toId, style });

    fetch(`/api/plan?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as { plan?: TripPlan; error?: string };
        if (!response.ok || !result.plan) {
          if (response.status < 500) {
            setPlanRequest({ key: planKey, status: "error", message: result.error ?? "Could not load route estimates." });
            return;
          }
          const fallback = planTrip(fromId, toId, style);
          if (!fallback) throw new Error(result.error ?? "Could not load route estimates.");
          setPlanRequest({
            key: planKey,
            status: "loaded",
            plan: fallback,
            notice: `${result.error ?? "The database is unavailable."} Showing a local estimate instead.`,
          });
          return;
        }
        setPlanRequest({ key: planKey, status: "loaded", plan: result.plan, notice: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const fallback = planTrip(fromId, toId, style);
        if (fallback) {
          setPlanRequest({
            key: planKey,
            status: "loaded",
            plan: fallback,
            notice: `${error instanceof Error ? error.message : "Route database unavailable."} Showing a local estimate instead.`,
          });
          return;
        }
        setPlanRequest({
          key: planKey,
          status: "error",
          message: error instanceof Error ? error.message : "Could not load route estimates.",
        });
      });

    return () => controller.abort();
  }, [fromId, toId, style, planKey]);

  /* keep URL in sync */
  useEffect(() => {
    const q = new URLSearchParams();
    if (fromId) q.set("from", fromId);
    if (toId) q.set("to", toId);
    q.set("days", String(days));
    q.set("style", style);
    window.history.replaceState(null, "", `${window.location.pathname}?${q.toString()}${window.location.hash}`);
  }, [fromId, toId, days, style]);

  /* saved trips */
  useEffect(() => {
    let alive = true;
    fetch("/api/trips", { cache: "no-store" })
      .then(async (r) => {
        const j = (await r.json()) as { trips?: SavedTripDTO[]; error?: string };
        if (!alive) return;
        if (!r.ok) throw new Error(j.error ?? "Could not load saved trips");
        setTrips(j.trips ?? []);
      })
      .catch((e: unknown) => alive && setTripsError(e instanceof Error ? e.message : "Could not load saved trips"))
      .finally(() => alive && setTripsLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  /* active section for the header tabs */
  useEffect(() => {
    const ids: SectionId[] = ["plan", "route", "explore", "saved"];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setSection(vis.target.id as SectionId);
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: [0, 0.2, 0.6] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const scrollTo = useCallback((id: string, block: "start" | "center" = "start") => {
    const element = document.getElementById(id);
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const scrollMargin = block === "start" ? Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0 : 0;
    const targetY = Math.max(
      0,
      window.scrollY + rect.top - (block === "center" ? (window.innerHeight - rect.height) / 2 : scrollMargin),
    );
    const startY = window.scrollY;
    const distance = targetY - startY;
    if (Math.abs(distance) < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: targetY, behavior: "instant" });
      return;
    }

    const duration = Math.min(560, Math.max(280, Math.abs(distance) * 0.36));
    const startedAt = performance.now();
    let raf = 0;
    const cleanup = () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("pointerdown", interrupt);
      window.removeEventListener("keydown", interrupt);
    };
    const interrupt = () => cleanup();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 3;
      window.scrollTo({ top: startY + distance * eased, behavior: "instant" });
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        cleanup();
      }
    };

    window.addEventListener("wheel", interrupt, { passive: true });
    window.addEventListener("touchstart", interrupt, { passive: true });
    window.addEventListener("pointerdown", interrupt, { passive: true });
    window.addEventListener("keydown", interrupt);
    raf = requestAnimationFrame(tick);
  }, []);

  const handlePick = useCallback(
    (role: PickRole, id: string) => {
      const name = PLACE_BY_ID[id]?.name ?? id;
      if (role === "from") {
        setFromId(id);
        setToId((t) => (t === id ? null : t));
        setPickRole("to");
        showToast(`Starting from ${name}`);
      } else {
        setToId(id);
        setFromId((f) => (f === id ? null : f));
        showToast(`Heading to ${name}`);
      }
    },
    [setFromId, setPickRole, setToId, showToast],
  );

  const pickFromExplore = useCallback(
    (role: PickRole, id: string) => {
      handlePick(role, id);
      scrollTo(role === "to" ? "route" : "plan");
    },
    [handlePick, scrollTo],
  );

  const swap = () => {
    const f = fromId;
    setFromId(toId);
    setToId(f);
  };

  const saveTrip = async () => {
    if (!plan || !fromId || !toId) return;
    setSaving(true);
    try {
      const r = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromId, toId, days, style }),
      });
      const j = (await r.json()) as { trip?: SavedTripDTO; error?: string };
      if (!r.ok || !j.trip) throw new Error(j.error ?? "Could not save trip");
      setTrips((t) => [j.trip as SavedTripDTO, ...t]);
      setTripsError(null);
      setSavedTripKey(tripKey);
      showToast("Trip saved to your journeys");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not save trip");
    } finally {
      setSaving(false);
    }
  };

  const deleteTrip = async (id: number) => {
    const prev = trips;
    setTrips((t) => t.filter((x) => x.id !== id));
    try {
      const r = await fetch(`/api/trips/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error();
      showToast("Removed from saved journeys");
    } catch {
      setTrips(prev);
      showToast("Could not delete that trip");
    }
  };

  const loadTrip = (t: SavedTripDTO) => {
    if (PLACE_BY_ID[t.fromId]) setFromId(t.fromId);
    if (PLACE_BY_ID[t.toId]) setToId(t.toId);
    setDays(clampDays(t.days));
    if (isTravelStyle(t.travelStyle)) setStyle(t.travelStyle);
    showToast(`Loaded ${t.fromName} → ${t.toName}`);
    scrollTo("route");
  };

  return (
    <>
      <Scenery />
      <CursorAura />
      <ClickEffects />

      <div className="relative z-[2]">
        <Header
          active={section}
          onNav={(id) => {
            setSection(id);
            scrollTo(id);
          }}
        />

        <main className="mx-auto max-w-7xl px-3 pb-24 sm:px-6 lg:px-8">
          {/* hero */}
          <section id="top" className="scroll-mt-28 pb-8 pt-12 sm:pt-20">
            <p className="eyebrow reveal">Himachal · Uttarakhand · Jammu &amp; Kashmir · Ladakh</p>
            <h1 className="reveal mt-4 max-w-4xl font-serif text-[2.6rem] font-normal leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-7xl" style={{ ["--d" as string]: "80ms" }}>
              Plan the Himalaya <em className="font-light text-accent">the way locals travel.</em>
            </h1>
            <p className="reveal mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg" style={{ ["--d" as string]: "160ms" }}>
              Take the train to the foothills, an HRTC or state bus up the ghats and a last-mile cab to the village. Every route comes with indicative costs in ₹ and a ground-reality tip for each station-to-bus-stand transfer.
            </p>
            <div className="reveal mt-6 flex flex-wrap items-center gap-2" style={{ ["--d" as string]: "240ms" }}>
              <span className="chip">
                <MountainSnow className="h-3.5 w-3.5" /> {PLACES.length} places
              </span>
              <span className="chip">
                <Snowflake className="h-3.5 w-3.5" /> {SNOW_COUNT} snowfall spots
              </span>
              <span className="chip">
                <TrainFront className="h-3.5 w-3.5" /> {CURATED.length} curated routes + a smart planner
              </span>
            </div>
            <div className="reveal mt-5 flex flex-wrap gap-2" style={{ ["--d" as string]: "320ms" }}>
              {QUICK_ROUTES.map(([f, t]) => {
                const active = f === fromId && t === toId;
                return (
                  <button
                    key={`${f}-${t}`}
                    type="button"
                    onClick={() => {
                      setFromId(f);
                      setToId(t);
                      setPickRole("to");
                    }}
                    className={`btn-ghost !py-1.5 !text-[12px] ${active ? "!border-[color-mix(in_oklab,var(--accent)_55%,transparent)] !text-ink" : ""}`}
                  >
                    {PLACE_BY_ID[f].name} <ArrowRight className="h-3 w-3 opacity-60" /> {PLACE_BY_ID[t].name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* plan: search bar + map */}
          <section id="plan" className="scroll-mt-28">
            <SearchBar
              fromId={fromId}
              toId={toId}
              days={days}
              style={style}
              pickRole={pickRole}
              total={cost?.total ?? null}
              oneWayMin={plan?.totalMin ?? null}
              onPickRole={(r) => {
                setPickRole(r);
                scrollTo("map", "center");
              }}
              onSwap={swap}
              onDays={setDays}
              onStyle={setStyle}
            />
            <div id="map" className="scroll-mt-28">
              <MapPanel
                fromId={fromId}
                toId={toId}
                mode={mapMode}
                onModeChange={setMapMode}
                path={plan?.path ?? []}
                routeKey={routeKey}
                pickRole={pickRole}
                onPick={handlePick}
              />
            </div>
          </section>

          {/* route + cost */}
          <section id="route" className="scroll-mt-28 pt-12">
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px]">
              <RouteTimeline plan={plan} style={style} reason={emptyReason} />
              <aside className="lg:sticky lg:top-24">
                <CostCard
                  plan={plan}
                  cost={cost}
                  style={style}
                  planLoading={planLoading}
                  planNotice={planNotice}
                  saving={saving}
                  justSaved={justSaved}
                  onSave={saveTrip}
                />
              </aside>
            </div>
          </section>

          <ExploreSection onPick={pickFromExplore} fromId={fromId} toId={toId} />

          <SavedTrips trips={trips} loading={tripsLoading} error={tripsError} onLoad={loadTrip} onDelete={deleteTrip} />
        </main>

        <footer className="relative border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-[11.5px] text-ink-faint sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
            <p>
              <span className="font-serif text-sm text-ink-soft">Pahadi</span> · made for the mountains. Fare figures are estimates; verify current tickets with the operator.
            </p>
            <p>
              Dhauladhar photo by{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Dhauladhar_Range_from_Naddi_Village.jpg" target="_blank" rel="noreferrer">
                Sitikantha Kheti
              </a>{" "}
              (
              <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
                CC BY 3.0
              </a>
              ). Map tiles © Esri · OpenTopoMap · CARTO · OpenRailwayMap · © OpenStreetMap contributors. State boundaries ©{" "}
              <a href="https://github.com/datameet/maps/tree/master/States" target="_blank" rel="noreferrer">
                DataMeet India community
              </a>{" "}
              (
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
                CC BY 4.0
              </a>
              ).
            </p>
          </div>
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-1 border-t border-line px-4 py-5 text-center sm:px-6 lg:px-8">
            <span className="font-serif text-sm italic text-ink-soft">by Vishnu</span>
            <a
              href="https://www.instagram.com/vishnuxint/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold tracking-wide text-accent transition-colors hover:text-ink"
              aria-label="Instagram: @vishnuxint"
            >
              @vishnuxint
            </a>
          </div>
        </footer>
      </div>

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
          <div key={toast} className="glass-strong toast rounded-full px-5 py-2.5 text-sm font-semibold text-ink">
            {toast}
          </div>
        </div>
      )}
    </>
  );
}
