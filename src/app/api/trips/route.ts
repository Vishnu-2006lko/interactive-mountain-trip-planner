import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { savedTrips } from "@/db/schema";
import { clampDays, computeCost, isTravelStyle, planTrip } from "@/lib/planner";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const trips = await db.select().from(savedTrips).orderBy(desc(savedTrips.createdAt)).limit(24);
    return NextResponse.json({ trips });
  } catch (err) {
    console.error("GET /api/trips failed", err);
    return NextResponse.json(
      { trips: [], notice: "Saved trips are temporarily unavailable because the database is not reachable." },
      { status: 200 },
    );
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const b = (body ?? {}) as Record<string, unknown>;
  const fromId = typeof b.fromId === "string" ? b.fromId : "";
  const toId = typeof b.toId === "string" ? b.toId : "";
  const days = typeof b.days === "number" ? b.days : Number(b.days);
  const style = b.style;
  const note = typeof b.note === "string" ? b.note.trim().slice(0, 140) : null;

  if (!fromId || !toId) return NextResponse.json({ error: "fromId and toId are required" }, { status: 400 });
  if (!Number.isFinite(days) || days < 1 || days > 30) return NextResponse.json({ error: "days must be between 1 and 30" }, { status: 400 });
  if (!isTravelStyle(style)) return NextResponse.json({ error: "style must be 'budget' or 'comfort'" }, { status: 400 });

  // Never trust client totals: recompute the plan and cost server-side.
  const plan = planTrip(fromId, toId, style);
  if (!plan) return NextResponse.json({ error: "Unknown places, or From and To are identical" }, { status: 400 });
  const d = clampDays(days);
  const cost = computeCost(plan, d);

  try {
    const [trip] = await db
      .insert(savedTrips)
      .values({
        fromId,
        toId,
        fromName: plan.fromName,
        toName: plan.toName,
        days: d,
        travelStyle: style,
        totalCost: cost.total,
        oneWayMinutes: plan.totalMin,
        note: note || null,
        breakdown: {
          transport: cost.transport,
          stay: cost.stay,
          food: cost.food,
          subtotal: cost.subtotal,
          emergency: cost.emergency,
          total: cost.total,
          nights: cost.nights,
          oneWayTransport: plan.oneWayTransport,
          stayPerNight: plan.stay.perNight,
          foodPerDay: plan.food.perDay,
          summary: plan.summary,
        },
      })
      .returning();
    return NextResponse.json({ trip }, { status: 201 });
  } catch (err) {
    console.error("POST /api/trips failed", err);
    return NextResponse.json({ error: "Could not save trip because the database is temporarily unavailable." }, { status: 503 });
  }
}
