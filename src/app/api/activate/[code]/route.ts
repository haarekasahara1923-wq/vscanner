import { NextResponse } from "next/server";
import { db } from "@/db";
import { vehicle_profiles, qr_codes } from "@/db/schema";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

// GET /api/activate/[code] - check QR code status
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const upperCode = code.toUpperCase();

  const [qr] = await db
    .select()
    .from(qr_codes)
    .where(sql`UPPER(${qr_codes.code}) = ${upperCode}`)
    .limit(1);

  if (!qr) {
    return NextResponse.json({ error: "QR code not found" }, { status: 404 });
  }

  return NextResponse.json({ status: qr.status, code: qr.code, id: qr.id });
}

// POST /api/activate/[code] - register vehicle profile
export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const upperCode = code.toUpperCase();

  try {
    const body = await request.json();

    const [qr] = await db
      .select()
      .from(qr_codes)
      .where(sql`UPPER(${qr_codes.code}) = ${upperCode}`)
      .limit(1);

    if (!qr) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    if (qr.status === "activated") {
      return NextResponse.json(
        { error: "QR code already activated" },
        { status: 409 }
      );
    }

    // Validate mobile
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(body.mobile)) {
      return NextResponse.json(
        { error: "Invalid mobile number. Must be 10 digits starting with 6-9." },
        { status: 400 }
      );
    }

    // Use transaction to create vehicle profile and update QR status atomically
    const result = await db.transaction(async (tx) => {
      const [profile] = await tx
        .insert(vehicle_profiles)
        .values({
          qr_code_id: qr.id,
          owner_name: body.owner_name,
          vehicle_number: body.vehicle_number.toUpperCase(),
          mobile: body.mobile,
          whatsapp: body.whatsapp || null,
          vehicle_photo_url: body.vehicle_photo_url || null,
        })
        .returning();

      await tx
        .update(qr_codes)
        .set({ status: "activated", activated_at: new Date() })
        .where(sql`id = ${qr.id}`);

      return profile;
    });

    return NextResponse.json({ success: true, profile: result }, { status: 201 });
  } catch (error) {
    console.error("Activation error:", error);
    return NextResponse.json({ error: "Failed to activate QR code" }, { status: 500 });
  }
}
