import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { savedTrips } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  try {
    const rows = await db.delete(savedTrips).where(eq(savedTrips.id, n)).returning({ id: savedTrips.id });
    if (!rows.length) return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    return NextResponse.json({ ok: true, id: n });
  } catch (err) {
    console.error("DELETE /api/trips/[id] failed", err);
    return NextResponse.json({ error: "Could not delete trip" }, { status: 500 });
  }
}
