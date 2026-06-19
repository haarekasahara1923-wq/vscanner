import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { auth } from "@/auth";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

// GET /api/admin/orders - list all orders
export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const results = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.created_at));

  return NextResponse.json(results);
}
