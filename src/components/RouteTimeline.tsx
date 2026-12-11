"use client";

import type { CSSProperties } from "react";
import {
  ArrowRight,
  Bus,
  CableCar,
  Car,
  CarTaxiFront,
  Clock,
  Compass,
  Flag,
  Footprints,
  Lightbulb,
  Moon,
  Mountain,
  Navigation,
  Route,
  Ruler,
  Sparkles,
  Ticket,
  Timer,
  TrainFront,
  type LucideIcon,
} from "lucide-react";
import { clock, duration, inr, km } from "@/lib/format";
import type { LegIcon, PlanLeg, PlanTransfer, TravelStyle, TripPlan } from "@/lib/types";
import BusFareDetails from "./BusFareDetails";

const ICONS: Record<LegIcon, LucideIcon> = {
  train: TrainFront,
  bus: Bus,
  cab: CarTaxiFront,
  jeep: Car,
  trek: Mountain,
  walk: Footprints,
  lift: CableCar,
};

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function TimeChip({ depart, arrive }: { depart: number; arrive: number }) {
  const d = clock(depart);
  const a = clock(arrive);
  return (
    <span className="chip">
      <Clock className="h-3 w-3" />
      {d.time}
      {d.day > 0 && <sup className="text-[9px]">+{d.day}</sup>}
      <ArrowRight className="h-3 w-3 opacity-60" />
      {a.time}
      {a.day > 0 && <sup className="text-[9px]">+{a.day}</sup>}
    </span>
  );
}

function LegItem({ leg, i }: { leg: PlanLeg; i: number }) {
  const Icon = ICONS[leg.icon];
  return (
    <li className="tl-item" style={delay(90 + i * 70)}>
      <span className="tl-icon" data-kind={leg.kind}>
        <Icon className="h-5 w-5" strokeWidth={1.7} />
      </span>
      <div className="tl-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="eyebrow !text-[9.5px]">
              {leg.modeLabel} · {leg.operator}
            </p>
            <h3 className="mt-1 font-serif text-[1.08rem] leading-snug text-ink">
              {leg.from.name} <ArrowRight className="mx-0.5 inline h-3.5 w-3.5 text-ink-faint" /> {leg.to.name}
            </h3>
            <p className="mt-0.5 text-sm text-ink-soft">{leg.service}</p>
          </div>
          <div className="shrink-0 text-right">
            <div className="font-serif text-2xl leading-none text-ink">{leg.fare === 0 ? "Free" : inr(leg.fare)}</div>
            <div className="mt-1 text-[10.5px] uppercase tracking-wider text-ink-faint">ticket</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <TimeChip depart={leg.departMin} arrive={leg.arriveMin} />
          <span className="chip">
            <Timer className="h-3 w-3" /> {duration(leg.durationMin)}
          </span>
          <span className="chip">
            <Ruler className="h-3 w-3" /> {km(leg.distanceKm)}
          </span>
        </div>
        {(leg.kind === "bus" || leg.icon === "bus") && <BusFareDetails leg={leg} />}
        {leg.note && (
          <p className="mt-3 flex gap-2 text-[12.5px] leading-relaxed text-ink-soft">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" /> {leg.note}
          </p>
        )}
      </div>
    </li>
  );
}

function TipItem({ t, i }: { t: PlanTransfer; i: number }) {
  const halt = t.label === "Night halt";
  return (
    <li className="tl-item" style={delay(90 + i * 70)}>
      <span className="tl-icon tl-icon--tip">{halt ? <Moon className="h-5 w-5" strokeWidth={1.7} /> : <Lightbulb className="h-5 w-5" strokeWidth={1.7} />}</span>
      <div className="tip-box">
        <div className="relative flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[color-mix(in_oklab,var(--accent)_22%,transparent)] px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[color-mix(in_oklab,var(--accent)_70%,var(--ink))]">
            Ground Reality Tip
          </span>
          <span className="text-[11px] font-semibold text-ink-faint">{t.label}</span>
        </div>
        <h4 className="relative mt-2 font-serif text-[1.02rem] text-ink">{t.title}</h4>
        <div className="relative mt-2 flex flex-wrap gap-2">
          {t.km > 0 && <span className="chip">{km(t.km)}</span>}
          <span className="chip">
            <Timer className="h-3 w-3" /> ~{duration(t.minutes)}
          </span>
          <span className="chip">
            {t.cost ? inr(t.cost) : "₹0"} · {t.mode}
          </span>
        </div>
        <p className="relative mt-2.5 text-[13px] leading-relaxed text-ink-soft">{t.tip}</p>
      </div>
    </li>
  );
}

function EmptyState({ reason }: { reason: "missing" | "same" }) {
  return (
    <article className="glass reveal flex min-h-[420px] flex-col items-center justify-center rounded-[30px] p-8 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-3xl bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-accent">
        <Compass className="h-8 w-8" strokeWidth={1.4} />
      </div>
      <h2 className="mt-5 font-serif text-2xl text-ink">{reason === "same" ? "From and To are the same place" : "Pick your mountains on the map"}</h2>
      <p className="mt-2 max-w-md text-sm text-ink-soft">
        {reason === "same"
          ? "Choose a different destination and your route timeline will appear here."
          : "Tap any place on the map and choose “Start here” or “Go here”. Your train, bus and last-mile legs will appear here with indicative costs."}
      </p>
    </article>
  );
}

export default function RouteTimeline({ plan, style, reason }: { plan: TripPlan | null; style: TravelStyle; reason: "missing" | "same" }) {
  if (!plan) return <EmptyState reason={reason} />;
  const dep = clock(plan.departMin);
  const arr = clock(plan.arriveMin);
  const n = plan.steps.length;

  return (
    <article className="glass reveal rounded-[30px] p-5 sm:p-7">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">Route timeline · {style === "budget" ? "Budget (Backpacker)" : "Comfort"}</p>
          <h2 className="mt-1.5 font-serif text-2xl leading-tight text-ink sm:text-[2rem]">
            {plan.fromName} <span className="font-light text-ink-faint">→</span> {plan.toName}
          </h2>
          <p className="mt-1.5 text-sm text-ink-soft">{plan.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="chip">
            <Clock className="h-3 w-3" /> {duration(plan.totalMin)} one-way
          </span>
          <span className="chip">
            <Ticket className="h-3 w-3" /> {inr(plan.oneWayTransport)} one-way
          </span>
          <span className="chip">
            {plan.curated ? <Sparkles className="h-3 w-3 text-accent" /> : <Route className="h-3 w-3" />}
            {plan.curated ? "Curated route" : "Estimated route"}
          </span>
        </div>
      </header>

      <ol key={`${plan.fromId}-${plan.toId}-${plan.style}`} className="tl mt-7 space-y-4">
        <li className="tl-item" style={delay(0)}>
          <span className="tl-icon tl-icon--node text-sage">
            <Navigation className="h-5 w-5" strokeWidth={1.7} />
          </span>
          <div className="pt-1.5">
            <p className="eyebrow !text-[9.5px]">Depart · {dep.time}</p>
            <p className="font-serif text-lg text-ink">{plan.fromName}</p>
          </div>
        </li>
        {plan.steps.map((s, i) => (s.type === "leg" ? <LegItem key={s.id} leg={s} i={i} /> : <TipItem key={s.id} t={s} i={i} />))}
        <li className="tl-item" style={delay(90 + n * 70)}>
          <span className="tl-icon tl-icon--node text-accent">
            <Flag className="h-5 w-5" strokeWidth={1.7} />
          </span>
          <div className="pt-1.5">
            <p className="eyebrow !text-[9.5px]">
              Arrive · {arr.time}
              {arr.day > 0 ? ` (day ${arr.day + 1})` : ""}
            </p>
            <p className="font-serif text-lg text-ink">{plan.toName}</p>
          </div>
        </li>
      </ol>

      {(plan.alternatives.length > 0 || plan.insights.length > 0) && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {plan.alternatives.length > 0 && (
            <section className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
              <h3 className="eyebrow">Also consider</h3>
              <ul className="mt-2.5 space-y-2">
                {plan.alternatives.map((a) => (
                  <li key={a} className="flex gap-2 text-[13px] leading-relaxed text-ink-soft">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" /> {a}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
            <h3 className="eyebrow">Mountain sense</h3>
            <ul className="mt-2.5 space-y-2">
              {plan.insights.map((a) => (
                <li key={a} className="flex gap-2 text-[13px] leading-relaxed text-ink-soft">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-glacier" /> {a}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      <p className="mt-6 text-[11.5px] leading-relaxed text-ink-faint">
        Indicative sample data for planning. Train names, fares and timings are not live schedules. Bus fare cross-checks use published Haryana tariffs where applicable or a public route-level fare range; they are not date-specific ticket quotes. Verify on the operator booking portal before you travel.
      </p>
    </article>
  );
}
