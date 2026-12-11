"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { inr } from "@/lib/format";
import type { PlanLeg } from "@/lib/types";

interface FareCheck {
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

type State =
  | { key: string; status: "loading" }
  | { key: string; status: "loaded"; result: FareCheck }
  | { key: string; status: "error"; message: string };

export default function BusFareDetails({ leg }: { leg: PlanLeg }) {
  const key = `${leg.from.name}|${leg.to.name}|${leg.distanceKm}|${leg.operator}|${leg.service}`;
  const [state, setState] = useState<State>({ key: "", status: "loading" });
  const current = state.key === key ? state : { key, status: "loading" as const };

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      from: leg.from.name,
      to: leg.to.name,
      km: String(leg.distanceKm),
      operator: leg.operator,
      service: leg.service,
    });

    fetch(`/api/bus-fare?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as FareCheck & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Could not check public bus fares.");
        setState({ key, status: "loaded", result });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ key, status: "error", message: error instanceof Error ? error.message : "Could not check public bus fares." });
      });

    return () => controller.abort();
  }, [key, leg.distanceKm, leg.from.name, leg.operator, leg.service, leg.to.name]);

  return (
    <div className="mt-3 rounded-xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] px-3 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-faint">Fare source check</p>
      {current.status === "loading" && <p role="status" className="mt-1 text-xs text-ink-soft">Checking published fares…</p>}
      {current.status === "error" && <p role="alert" className="mt-1 text-xs text-rose">{current.message}</p>}
      {current.status === "loaded" && (
        <>
          {current.result.amount !== null && (
            <p className="mt-1 text-sm font-semibold text-ink">
              {current.result.method === "official-rate-table"
                ? "Official rate-table estimate"
                : current.result.method === "range-midpoint"
                  ? "Public fare-range midpoint"
                  : current.result.method === "lowest-advertised"
                    ? "Lowest advertised fare"
                    : "Fare estimate"}
              : {inr(current.result.amount)}
              {current.result.minimum !== null && current.result.maximum !== null && (
                <span className="ml-1 font-normal text-ink-soft">({inr(current.result.minimum)}–{inr(current.result.maximum)})</span>
              )}
            </p>
          )}
          {current.result.method === "unavailable" && <p className="mt-1 text-xs text-ink-soft">{current.result.note}</p>}
          {current.result.method !== "unavailable" && <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">{current.result.note}</p>}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
            {current.result.sourceUrl && current.result.sourceName && (
              <a href={current.result.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-accent underline underline-offset-2">
                {current.result.sourceName} <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {current.result.operatorPortal && (
              <a href={current.result.operatorPortal} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink-soft underline underline-offset-2">
                Official booking portal <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <p className="mt-1 text-[10px] text-ink-faint">Checked {current.result.checkedAt.slice(0, 10)} · planner ticket amount above remains indicative.</p>
        </>
      )}
    </div>
  );
}
