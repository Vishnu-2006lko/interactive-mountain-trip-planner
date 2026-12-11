import { integer, jsonb, pgTable, primaryKey, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";
import type { Hub, Place, Station, TripPlan, TravelStyle } from "@/lib/types";

export interface GatewayNetwork {
  place: Place;
  railheads: Station[];
  hubs: Hub[];
}

export interface SavedBreakdown {
  transport: number;
  stay: number;
  food: number;
  subtotal: number;
  emergency: number;
  total: number;
  nights: number;
  oneWayTransport: number;
  stayPerNight: number;
  foodPerDay: number;
  summary: string;
}

export const savedTrips = pgTable("saved_trips", {
  id: serial("id").primaryKey(),
  fromId: varchar("from_id", { length: 64 }).notNull(),
  toId: varchar("to_id", { length: 64 }).notNull(),
  fromName: text("from_name").notNull(),
  toName: text("to_name").notNull(),
  days: integer("days").notNull(),
  travelStyle: varchar("travel_style", { length: 16 }).notNull(),
  totalCost: integer("total_cost").notNull(),
  oneWayMinutes: integer("one_way_minutes").notNull(),
  breakdown: jsonb("breakdown").$type<SavedBreakdown>().notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const routeEstimates = pgTable(
  "route_estimates",
  {
    fromId: varchar("from_id", { length: 64 }).notNull(),
    toId: varchar("to_id", { length: 64 }).notNull(),
    travelStyle: varchar("travel_style", { length: 16 }).$type<TravelStyle>().notNull(),
    plan: jsonb("plan").$type<TripPlan>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.fromId, table.toId, table.travelStyle] })],
);

export const transportGateways = pgTable("transport_gateways", {
  id: varchar("id", { length: 64 }).primaryKey(),
  network: jsonb("network").$type<GatewayNetwork>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type SavedTrip = typeof savedTrips.$inferSelect;
export type NewSavedTrip = typeof savedTrips.$inferInsert;
