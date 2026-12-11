"use client";

import { ArrowRight, Bookmark, Clock, RotateCcw, Trash2 } from "lucide-react";
import type { SavedTrip } from "@/db/schema";
import { duration, inr, timeAgo } from "@/lib/format";

export type SavedTripDTO = Omit<SavedTrip, "createdAt"> & { createdAt: string };

interface Props {
  trips: SavedTripDTO[];
  loading: boolean;
  error: string | null;
  onLoad: (t: SavedTripDTO) => void;
  onDelete: (id: number) => void;
}

export default function SavedTrips({ trips, loading, error, onLoad, onDelete }: Props) {
  return (
    <section id="saved" className="scroll-mt-28 pt-20">
      <p className="eyebrow">Saved journeys</p>
      <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">Your mountain shortlist</h2>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">Saved trips are stored in the database with their cost breakdown, so you can compare budgets across valleys.</p>

      <div className="mt-7">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass h-36 animate-pulse rounded-[26px]" />
            ))}
          </div>
        ) : error ? (
          <div className="glass rounded-[26px] p-6 text-sm text-ink-soft">{error}</div>
        ) : trips.length === 0 ? (
          <div className="glass flex flex-col items-center rounded-[26px] p-10 text-center">
            <Bookmark className="h-7 w-7 text-ink-faint" strokeWidth={1.5} />
            <p className="mt-3 font-serif text-xl text-ink">No saved trips yet</p>
            <p className="mt-1 text-sm text-ink-soft">Plan a route and press “Save this trip” on the cost card.</p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((t, i) => (
              <li key={t.id} className="glass reveal flex flex-col rounded-[26px] p-5" style={{ ["--d" as string]: `${Math.min(i, 8) * 50}ms` }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="eyebrow !text-[9.5px]">
                      {t.travelStyle === "budget" ? "Backpacker" : "Comfort"} · {t.days} day{t.days === 1 ? "" : "s"}
                    </p>
                    <h3 className="mt-1 truncate font-serif text-xl text-ink">
                      {t.fromName} <ArrowRight className="inline h-4 w-4 text-ink-faint" /> {t.toName}
                    </h3>
                  </div>
                  <span className="font-serif text-xl text-ink tabular-nums">{inr(t.totalCost)}</span>
                </div>
                <p className="mt-1 truncate text-[12px] text-ink-faint">{t.breakdown.summary}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="chip">
                    <Clock className="h-3 w-3" /> {duration(t.oneWayMinutes)} one-way
                  </span>
                  <span className="chip">Transport {inr(t.breakdown.transport)}</span>
                  <span className="chip">Stay {inr(t.breakdown.stay)}</span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-ink-faint">Saved {timeAgo(t.createdAt)}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => onLoad(t)} className="btn-ghost !px-3 !py-1.5">
                      <RotateCcw className="h-3.5 w-3.5" /> Load
                    </button>
                    <button type="button" onClick={() => onDelete(t.id)} aria-label={`Delete ${t.fromName} to ${t.toName}`} className="btn-ghost !px-2.5 !py-1.5 hover:!text-[color-mix(in_oklab,var(--rose)_90%,var(--ink))]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
