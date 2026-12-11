"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Mountain, Snowflake } from "lucide-react";
import SegmentedTabs from "./SegmentedTabs";
import type { PickRole } from "./TripMap";
import { KIND_LABEL, PLACES, STATES } from "@/lib/places";
import type { StateCode } from "@/lib/types";

type HillState = Extract<StateCode, "HP" | "UK" | "JK" | "LA">;

const TABS: { value: HillState; label: string }[] = [
  { value: "HP", label: "Himachal" },
  { value: "UK", label: "Uttarakhand" },
  { value: "JK", label: "J&K" },
  { value: "LA", label: "Ladakh" },
];

const MAX_ELEV = 5400;

export default function ExploreSection({ onPick, fromId, toId }: { onPick: (role: PickRole, id: string) => void; fromId: string | null; toId: string | null }) {
  const [state, setState] = useState<HillState>("HP");
  const [snowOnly, setSnowOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const list = useMemo(
    () =>
      PLACES.filter((p) => p.state === state && p.kind !== "gateway" && (!snowOnly || p.snow)).sort(
        (a, b) => a.tier - b.tier || b.elevation - a.elevation,
      ),
    [state, snowOnly],
  );
  const shown = showAll ? list : list.slice(0, 9);
  const snowCount = PLACES.filter((p) => p.state === state && p.snow).length;

  return (
    <section id="explore" className="scroll-mt-28 pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Explore</p>
          <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">Snowfall towns, hill stations &amp; high villages</h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">
            {list.length} places in {STATES[state].name}, {snowCount} with reliable snow. Pick one and the planner builds the route from your start point.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedTabs
            options={TABS}
            value={state}
            onChange={(v) => {
              setState(v);
              setShowAll(false);
            }}
            ariaLabel="Region"
            className="region-tabs"
          />
          <button
            type="button"
            role="tab"
            aria-selected={snowOnly}
            onClick={() => setSnowOnly((s) => !s)}
            className={`btn-ghost ${snowOnly ? "!border-[color-mix(in_oklab,var(--glacier)_60%,transparent)] !text-ink" : ""}`}
          >
            <Snowflake className={`h-3.5 w-3.5 ${snowOnly ? "text-glacier" : ""}`} /> Snowfall only
          </button>
        </div>
      </div>

      <div key={`${state}-${snowOnly}`} className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, i) => {
          const isFrom = p.id === fromId;
          const isTo = p.id === toId;
          return (
            <article
              key={p.id}
              className="glass reveal group relative flex flex-col overflow-hidden rounded-[26px] p-5 transition duration-300 hover:-translate-y-1"
              style={{ ["--d" as string]: `${Math.min(i, 10) * 45}ms` }}
            >
              <div
                className="pointer-events-none absolute -bottom-10 -right-8 h-32 w-48 opacity-[0.12] transition-opacity duration-500 group-hover:opacity-25"
                style={{
                  background: "linear-gradient(135deg, transparent 45%, var(--ink) 45%, var(--ink) 55%, transparent 55%)",
                  clipPath: "polygon(0 100%, 30% 35%, 45% 60%, 65% 10%, 100% 100%)",
                }}
              />
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="eyebrow !text-[9.5px]">
                    {p.district} · {KIND_LABEL[p.kind]}
                  </p>
                  <h3 className="mt-1 font-serif text-[1.4rem] leading-tight text-ink">{p.name}</h3>
                </div>
                {p.snow && (
                  <span className="chip shrink-0 !text-[color-mix(in_oklab,var(--glacier)_85%,var(--ink))]">
                    <Snowflake className="h-3 w-3" /> {p.season}
                  </span>
                )}
              </div>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-soft">{p.blurb}</p>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-ink-faint">
                <Mountain className="h-3.5 w-3.5" />
                <span className="tabular-nums">{p.elevation.toLocaleString("en-IN")} m</span>
                <span className="relative ml-1 h-1 flex-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--ink)_8%,transparent)]">
                  <span
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ width: `${Math.min(100, (p.elevation / MAX_ELEV) * 100)}%`, background: "linear-gradient(90deg, var(--sage), var(--glacier))" }}
                  />
                </span>
              </div>
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={() => onPick("from", p.id)} className={`btn-ghost flex-1 ${isFrom ? "!text-sage" : ""}`}>
                  {isFrom ? "Starting here" : "Start here"}
                </button>
                <button type="button" onClick={() => onPick("to", p.id)} className="btn-primary flex-1 !py-2 !text-xs">
                  {isTo ? "Your destination" : "Plan trip here"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {list.length > 9 && (
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={() => setShowAll((s) => !s)} className="btn-ghost">
            {showAll ? "Show fewer" : `Show all ${list.length} places`}
            <ChevronDown className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} />
          </button>
        </div>
      )}
    </section>
  );
}
