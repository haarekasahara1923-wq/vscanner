import { NextResponse } from "next/server";
import { db } from "@/db";
import { vehicle_profiles, qr_codes, scan_logs } from "@/db/schema";
import { sql, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

// GET /api/v/[code] - get vehicle contact card + log scan (non-blocking)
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

  if (qr.status !== "activated") {
    return NextResponse.json({ error: "QR code not activated" }, { status: 404 });
  }

  const [profile] = await db
    .select()
    .from(vehicle_profiles)
    .where(eq(vehicle_profiles.qr_code_id, qr.id))
    .limit(1);

  if (!profile) {
    return NextResponse.json({ error: "Vehicle profile not found" }, { status: 404 });
  }

  // Non-blocking scan log — fire and forget
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";

  // Fire and forget - don't await
  db.insert(scan_logs)
    .values({ qr_code_id: qr.id, ip_address: ip, user_agent: userAgent })
    .then(() => {})
    .catch((e) => console.error("Scan log error:", e));

  return NextResponse.json({
    owner_name: profile.owner_name,
    vehicle_number: profile.vehicle_number,
    mobile: profile.mobile,
    whatsapp: profile.whatsapp,
    vehicle_photo_url: profile.vehicle_photo_url,
    code: qr.code,
  });
}
