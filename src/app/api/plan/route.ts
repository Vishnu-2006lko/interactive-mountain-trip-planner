import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { routeEstimates, transportGateways } from "@/db/schema";
import { computeCost, isTravelStyle, planTrip } from "@/lib/planner";
import { GATEWAY_CITY_IDS } from "@/lib/places";

export const dynamic = "force-dynamic";

/** GET /api/plan?from=jalandhar&to=mcleodganj&days=3&style=budget */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const daysParam = params.get("days");
  const days = daysParam === null ? 3 : Number(daysParam);
  const styleParam = params.get("style") ?? "budget";

  if (!from || !to) return NextResponse.json({ error: "from and to are required" }, { status: 400 });
  if (!Number.isFinite(days) || days < 1 || days > 30) {
    return NextResponse.json({ error: "days must be between 1 and 30" }, { status: 400 });
  }
  if (!isTravelStyle(styleParam)) {
    return NextResponse.json({ error: "style must be 'budget' or 'comfort'" }, { status: 400 });
  }

  const style = styleParam;
  const plan = planTrip(from, to, style);
  if (!plan) return NextResponse.json({ error: "Unknown places, or From and To are identical" }, { status: 400 });

  try {
    if (GATEWAY_CITY_IDS.includes(from)) {
      const [gateway] = await db
        .select({ id: transportGateways.id })
        .from(transportGateways)
        .where(eq(transportGateways.id, from))
        .limit(1);
      if (!gateway) {
        return NextResponse.json({ error: "Gateway data is not seeded. Run npm run db:migrate and npm run db:seed:routes." }, { status: 503 });
      }
    }

    const [cached] = await db
      .select({ plan: routeEstimates.plan })
      .from(routeEstimates)
      .where(
        and(
          eq(routeEstimates.fromId, from),
          eq(routeEstimates.toId, to),
          eq(routeEstimates.travelStyle, style),
        ),
      )
      .limit(1);
    const routePlan = cached?.plan ?? plan;

    if (!cached) {
      await db
        .insert(routeEstimates)
        .values({ fromId: from, toId: to, travelStyle: style, plan: routePlan })
        .onConflictDoUpdate({
          target: [routeEstimates.fromId, routeEstimates.toId, routeEstimates.travelStyle],
          set: { plan: routePlan, updatedAt: new Date() },
        });
    }

    return NextResponse.json({ plan: routePlan, cost: computeCost(routePlan, days) });
  } catch (error) {
    console.error("GET /api/plan failed", error);
    return NextResponse.json({ error: "Could not load route estimates from the database" }, { status: 500 });
  }
}
