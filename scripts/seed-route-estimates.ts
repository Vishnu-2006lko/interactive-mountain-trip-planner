import { sql } from "drizzle-orm";
import { db, pool } from "../src/db";
import { routeEstimates, transportGateways } from "../src/db/schema";
import { HUBS, STATIONS } from "../src/lib/network";
import { GATEWAY_CITY_IDS, PLACE_BY_ID, PLACES } from "../src/lib/places";
import { hubOf, planTrip } from "../src/lib/planner";
import type { TravelStyle } from "../src/lib/types";

const STYLES: TravelStyle[] = ["budget", "comfort"];
const BATCH_SIZE = 200;

async function seedRouteEstimates() {
  const gatewayRows = GATEWAY_CITY_IDS.map((id) => {
    const place = PLACE_BY_ID[id];
    if (!place) throw new Error(`Unknown gateway city: ${id}`);
    const railheads = place.rails.map((code) => {
      const station = STATIONS[code];
      if (!station) throw new Error(`Missing station metadata for ${id}: ${code}`);
      return station;
    });
    const hubIds = new Set([place.hub, ...railheads.map((station) => station.stand)]);
    const hubs = [...hubIds].map((hubId) => {
      const hub = HUBS[hubId];
      return hub ?? hubOf(hubId);
    });
    return { id, network: { place, railheads, hubs } };
  });

  await db
    .insert(transportGateways)
    .values(gatewayRows)
    .onConflictDoUpdate({
      target: transportGateways.id,
      set: { network: sql`excluded.network`, updatedAt: new Date() },
    });

  let batch: Array<typeof routeEstimates.$inferInsert> = [];
  let inserted = 0;

  const flush = async () => {
    if (!batch.length) return;
    await db
      .insert(routeEstimates)
      .values(batch)
      .onConflictDoUpdate({
        target: [routeEstimates.fromId, routeEstimates.toId, routeEstimates.travelStyle],
        set: { plan: sql`excluded.plan`, updatedAt: new Date() },
      });
    inserted += batch.length;
    batch = [];
  };

  for (const fromId of GATEWAY_CITY_IDS) {
    for (const destination of PLACES) {
      if (fromId === destination.id) continue;

      for (const style of STYLES) {
        const plan = planTrip(fromId, destination.id, style);
        if (!plan) throw new Error(`Could not create route estimate: ${fromId} → ${destination.id}`);
        batch.push({ fromId, toId: destination.id, travelStyle: style, plan });
        if (batch.length >= BATCH_SIZE) await flush();
      }
    }
  }

  await flush();
  console.log(`Seeded ${inserted} route estimates for ${GATEWAY_CITY_IDS.length} gateway cities.`);
}

seedRouteEstimates()
  .catch((error: unknown) => {
    console.error("Route estimate seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
