"use client";

import { ArrowLeftRight, Backpack, CalendarDays, Clock, MapPin, Minus, Navigation, Plus, Sofa, Wallet } from "lucide-react";
import SegmentedTabs from "./SegmentedTabs";
import type { PickRole } from "./TripMap";
import { PLACE_BY_ID, STATES } from "@/lib/places";
import { MAX_DAYS, MIN_DAYS } from "@/lib/planner";
import { duration, inr } from "@/lib/format";
import type { TravelStyle } from "@/lib/types";

interface Props {
  fromId: string | null;
  toId: string | null;
  days: number;
  style: TravelStyle;
  pickRole: PickRole;
  total: number | null;
  oneWayMin: number | null;
  onPickRole: (role: PickRole) => void;
  onSwap: () => void;
  onDays: (d: number) => void;
  onStyle: (s: TravelStyle) => void;
}

const STYLES = [
  { value: "budget" as const, label: "Budget (Backpacker)", icon: <Backpack className="h-3.5 w-3.5" strokeWidth={1.9} /> },
  { value: "comfort" as const, label: "Comfort", icon: <Sofa className="h-3.5 w-3.5" strokeWidth={1.9} /> },
];

function PlaceField({ role, id, active, onClick }: { role: PickRole; id: string | null; active: boolean; onClick: () => void }) {
  const p = id ? PLACE_BY_ID[id] : null;
  const Icon = role === "from" ? Navigation : MapPin;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group flex min-w-0 flex-1 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
        active
          ? "border-[color-mix(in_oklab,var(--accent)_45%,transparent)] bg-[color-mix(in_oklab,var(--accent)_9%,var(--panel-strong))]"
          : "border-line bg-[color-mix(in_oklab,var(--panel-strong)_70%,transparent)] hover:border-[color-mix(in_oklab,var(--accent)_30%,transparent)]"
      }`}
    >
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
          role === "from" ? "bg-[color-mix(in_oklab,var(--sage)_18%,transparent)] text-sage" : "bg-[color-mix(in_oklab,var(--accent)_16%,transparent)] text-accent"
        }`}
      >
        <Icon className="h-4 w-4" strokeWidth={1.9} />
      </span>
      <span className="min-w-0">
        <span className="eyebrow block !text-[9.5px]">{role === "from" ? "From" : "To"} · pick on map</span>
        <span className="block truncate font-serif text-lg leading-tight text-ink">{p ? p.name : role === "from" ? "Choose a start" : "Choose a destination"}</span>
        <span className="block truncate text-[11px] text-ink-faint">
          {p ? `${p.district}, ${STATES[p.state].short} · ${p.elevation.toLocaleString("en-IN")} m` : "Tap a place on the map below"}
        </span>
      </span>
    </button>
  );
}

export default function SearchBar(props: Props) {
  const { fromId, toId, days, style, pickRole, total, oneWayMin, onPickRole, onSwap, onDays, onStyle } = props;
  const clamp = (n: number) => Math.min(MAX_DAYS, Math.max(MIN_DAYS, n));

  return (
    <div className="glass-strong reveal rounded-[28px] p-3 sm:p-4" style={{ ["--d" as string]: "60ms" }}>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-stretch">
        <div className="flex min-w-0 flex-1 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <PlaceField role="from" id={fromId} active={pickRole === "from"} onClick={() => onPickRole("from")} />
          <button
            type="button"
            onClick={onSwap}
            aria-label="Swap From and To"
            title="Swap"
            className="mx-auto grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-[color-mix(in_oklab,var(--panel-strong)_58%,transparent)] text-ink-soft backdrop-blur-md transition hover:rotate-180 hover:text-ink sm:mx-0"
            style={{ transitionDuration: "500ms" }}
          >
            <ArrowLeftRight className="h-4 w-4" strokeWidth={1.9} />
          </button>
          <PlaceField role="to" id={toId} active={pickRole === "to"} onClick={() => onPickRole("to")} />
        </div>

        <div className="flex flex-wrap items-center gap-3 xl:flex-nowrap">
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_70%,transparent)] px-3 py-2">
            <CalendarDays className="h-4 w-4 text-ink-faint" strokeWidth={1.9} />
            <div>
              <label htmlFor="days" className="eyebrow block !text-[9.5px]">
                Number of days
              </label>
              <div className="flex items-center gap-1.5">
                <button type="button" aria-label="Fewer days" onClick={() => onDays(clamp(days - 1))} className="grid h-7 w-7 place-items-center rounded-full text-ink-soft transition hover:bg-[color-mix(in_oklab,var(--ink)_8%,transparent)] hover:text-ink">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  id="days"
                  type="number"
                  inputMode="numeric"
                  min={MIN_DAYS}
                  max={MAX_DAYS}
                  value={days}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    if (!Number.isNaN(n)) onDays(clamp(n));
                  }}
                  className="w-10 bg-transparent text-center font-serif text-xl text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button type="button" aria-label="More days" onClick={() => onDays(clamp(days + 1))} className="grid h-7 w-7 place-items-center rounded-full text-ink-soft transition hover:bg-[color-mix(in_oklab,var(--ink)_8%,transparent)] hover:text-ink">
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <span className="eyebrow pl-2 !text-[9.5px]">Travel style</span>
            <SegmentedTabs options={STYLES} value={style} onChange={onStyle} ariaLabel="Travel style" className="travel-style-tabs" />
          </div>

          <div className="ml-auto flex items-center gap-3 rounded-2xl bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] px-4 py-2.5 xl:ml-0">
            <Wallet className="h-4 w-4 text-accent" strokeWidth={1.9} />
            <div className="leading-tight">
              <div className="eyebrow !text-[9.5px]">Route estimate</div>
              <div className="font-serif text-lg text-ink">{total != null ? inr(total) : "—"}</div>
              <div className="flex items-center gap-1 text-[11px] text-ink-faint">
                <Clock className="h-3 w-3" /> {oneWayMin != null ? `${duration(oneWayMin)} one-way` : "pick a route"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
