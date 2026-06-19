import { NextResponse } from "next/server";
import { db } from "@/db";
import { scan_logs, qr_codes } from "@/db/schema";
import { auth } from "@/auth";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

// GET /api/admin/scan-logs - list all scan logs
export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const qr_code_id = searchParams.get("qr_code_id");

  const results = qr_code_id
    ? await db
        .select({
          id: scan_logs.id,
          qr_code_id: scan_logs.qr_code_id,
          ip_address: scan_logs.ip_address,
          user_agent: scan_logs.user_agent,
          scanned_at: scan_logs.scanned_at,
          code: qr_codes.code,
        })
        .from(scan_logs)
        .leftJoin(qr_codes, eq(scan_logs.qr_code_id, qr_codes.id))
        .where(eq(scan_logs.qr_code_id, qr_code_id))
        .orderBy(desc(scan_logs.scanned_at))
    : await db
        .select({
          id: scan_logs.id,
          qr_code_id: scan_logs.qr_code_id,
          ip_address: scan_logs.ip_address,
          user_agent: scan_logs.user_agent,
          scanned_at: scan_logs.scanned_at,
          code: qr_codes.code,
        })
        .from(scan_logs)
        .leftJoin(qr_codes, eq(scan_logs.qr_code_id, qr_codes.id))
        .orderBy(desc(scan_logs.scanned_at))
        .limit(200);

  return NextResponse.json(results);
}
