"use client";

import { useEffect, useRef, useState } from "react";
import { BedDouble, BookmarkCheck, Bookmark, LoaderCircle, ShieldPlus, TrainFront, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { inr } from "@/lib/format";
import { PLACE_BY_ID } from "@/lib/places";
import type { CostBreakdown, TravelStyle, TripPlan } from "@/lib/types";
import StayOptions from "./StayOptions";

function useAnimatedNumber(value: number, ms = 700) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const from = fromRef.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      const v = from + (value - from) * e;
      fromRef.current = v;
      setDisplay(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return Math.round(display);
}

interface Row {
  key: string;
  label: string;
  value: number;
  sub: string;
  icon: LucideIcon;
  color: string;
}

interface Props {
  plan: TripPlan | null;
  cost: CostBreakdown | null;
  style: TravelStyle;
  saving: boolean;
  justSaved: boolean;
  onSave: () => void;
  planLoading: boolean;
  planNotice: string | null;
}

export default function CostCard({ plan, cost, style, saving, justSaved, onSave, planLoading, planNotice }: Props) {
  const total = useAnimatedNumber(cost?.total ?? 0);

  if (!plan || !cost) {
    return (
      <section className="glass-strong reveal rounded-[30px] p-6">
        <p className="eyebrow">Indicative route estimate</p>
        <h2 className="mt-1.5 font-serif text-2xl text-ink">Total Expected Trip Cost</h2>
        <p className="mt-3 text-sm text-ink-soft">
          {planNotice ?? (planLoading
            ? "Loading the route estimate from the database…"
            : "Choose a From and a To on the map and the round-trip budget will build itself here.")}
        </p>
      </section>
    );
  }

  const destination = PLACE_BY_ID[plan.toId];
  const rows: Row[] = [
    {
      key: "transport",
      label: "Round-trip Transport",
      value: cost.transport,
      sub: `${inr(plan.oneWayTransport)} one-way × 2, incl. transfers`,
      icon: TrainFront,
      color: "var(--accent)",
    },
    {
      key: "stay",
      label: `Stay · ${cost.nights} night${cost.nights === 1 ? "" : "s"}`,
      value: cost.stay,
      sub: cost.nights ? `${cost.nights} × ${inr(plan.stay.perNight)} · ${plan.stay.label}` : "Day trip: no overnight stay",
      icon: BedDouble,
      color: "var(--sage)",
    },
    {
      key: "food",
      label: "Daily Food & Local buffer",
      value: cost.food,
      sub: `${cost.days} day${cost.days === 1 ? "" : "s"} × ${inr(plan.food.perDay)} · ${plan.food.label}`,
      icon: UtensilsCrossed,
      color: "var(--glacier)",
    },
    {
      key: "emergency",
      label: "Emergency buffer (10%)",
      value: cost.emergency,
      sub: "Landslide detours, missed buses, medicines",
      icon: ShieldPlus,
      color: "var(--rose)",
    },
  ];

  return (
    <section className="glass-strong reveal overflow-hidden rounded-[30px]" style={{ ["--d" as string]: "100ms" }}>
      <div className="relative p-6 pb-5">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full opacity-60 blur-3xl"
          style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--accent) 35%, transparent), transparent 70%)" }}
        />
        <p className="eyebrow relative">Indicative estimate · per person</p>
        <h2 className="relative mt-1.5 font-serif text-2xl text-ink">Total Expected Trip Cost</h2>
        <p className="relative mt-1 text-[13px] text-ink-soft">
          {plan.fromName} → {plan.toName} · {cost.days} day{cost.days === 1 ? "" : "s"} · {cost.nights} night{cost.nights === 1 ? "" : "s"} ·{" "}
          {style === "budget" ? "Backpacker" : "Comfort"}
        </p>
        {planNotice && <p className="relative mt-2 text-[11px] text-rose" role="status">{planNotice}</p>}
        <div className="relative mt-4 flex items-end gap-3">
          <span className="font-serif text-5xl leading-none tracking-tight text-ink tabular-nums">{inr(total)}</span>
          <span className="pb-1 text-xs text-ink-faint">≈ {inr(cost.perDay)}/day</span>
        </div>

        <div className="relative mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--ink)_8%,transparent)]">
          {rows.map((r) => (
            <span
              key={r.key}
              title={`${r.label}: ${inr(r.value)}`}
              className="h-full transition-[width] duration-700 ease-out"
              style={{ width: `${cost.total ? (r.value / cost.total) * 100 : 0}%`, background: `color-mix(in oklab, ${r.color} 80%, transparent)` }}
            />
          ))}
        </div>
      </div>

      <dl className="divide-y divide-[var(--line)] border-t border-line px-6">
        {rows.map((r, i) => {
          const Icon = r.icon;
          return (
            <div key={r.key} className="flex items-start gap-3 py-3.5">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl" style={{ background: `color-mix(in oklab, ${r.color} 16%, transparent)`, color: r.color }}>
                <Icon className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <div className="min-w-0 flex-1">
                <dt className="text-[13px] font-semibold text-ink">{r.label}</dt>
                <dd className="text-[11.5px] leading-snug text-ink-faint">{r.sub}</dd>
              </div>
              <dd className="font-serif text-base text-ink tabular-nums">{inr(r.value)}</dd>
              {i === 2 && <span className="sr-only">Subtotal {inr(cost.subtotal)}</span>}
            </div>
          );
        })}
        <div className="flex items-center justify-between py-3 text-[12px] text-ink-soft">
          <span>Subtotal before buffer</span>
          <span className="tabular-nums">{inr(cost.subtotal)}</span>
        </div>
      </dl>

      {cost.nights > 0 && destination && <StayOptions place={destination} />}

      <div className="border-t border-line bg-[color-mix(in_oklab,var(--accent)_7%,transparent)] px-6 py-4">
        <p className="text-[11px] leading-relaxed text-ink-faint">
          Transport × 2 + Stay × (Days − 1) + Food & local × Days + 10% emergency buffer. Route times and fares are estimates, not live schedules or ticket prices.
        </p>
        <button type="button" onClick={onSave} disabled={saving} className="btn-primary mt-3 w-full" data-fx-strong>
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : justSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          {saving ? "Saving…" : justSaved ? "Saved to your journeys" : "Save this trip"}
        </button>
      </div>
    </section>
  );
}
