import { NextResponse } from "next/server";
import { db } from "@/db";
import { qr_codes } from "@/db/schema";
import { auth } from "@/auth";
import { eq, desc, like, sql } from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

function generateQrCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "VQR-";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// GET /api/admin/qr-codes - list all QR codes
export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const batch_id = searchParams.get("batch_id");

  let query = db.select().from(qr_codes).orderBy(desc(qr_codes.created_at));

  const conditions = [];
  if (status) conditions.push(eq(qr_codes.status, status));
  if (batch_id) conditions.push(eq(qr_codes.batch_id, batch_id));

  const results = conditions.length > 0
    ? await db.select().from(qr_codes)
        .where(conditions.length === 1 ? conditions[0] : sql`${conditions[0]} AND ${conditions[1]}`)
        .orderBy(desc(qr_codes.created_at))
    : await query;

  return NextResponse.json(results);
}

// POST /api/admin/qr-codes - generate batch of QR codes
export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const schema = z.object({
    quantity: z.number().int().min(1).max(500),
    batch_id: z.string().optional(),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { quantity, batch_id } = parsed.data;
  const batchId = batch_id || `BATCH-${Date.now()}`;

  const generatedCodes: string[] = [];
  const newCodes: { code: string; batch_id: string }[] = [];

  // Generate unique codes
  let attempts = 0;
  while (generatedCodes.length < quantity && attempts < quantity * 3) {
    const code = generateQrCode();
    if (!generatedCodes.includes(code)) {
      generatedCodes.push(code);
      newCodes.push({ code, batch_id: batchId });
    }
    attempts++;
  }

  try {
    const inserted = await db
      .insert(qr_codes)
      .values(newCodes)
      .onConflictDoNothing()
      .returning();

    return NextResponse.json(
      { success: true, count: inserted.length, batch_id: batchId, codes: inserted },
      { status: 201 }
    );
  } catch (error) {
    console.error("QR generation error:", error);
    return NextResponse.json({ error: "Failed to generate QR codes" }, { status: 500 });
  }
}
