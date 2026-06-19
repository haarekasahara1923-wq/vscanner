import { redirect } from "next/navigation";
import { db } from "@/db";
import { qr_codes } from "@/db/schema";
import { sql } from "drizzle-orm";
import ActivateForm from "./ActivateForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Activate Your VehicleQR Sticker",
  description: "Register your vehicle details to activate your QR sticker.",
};

export default async function ActivatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const upperCode = code.toUpperCase();

  // Server-side check before rendering
  const [qr] = await db
    .select()
    .from(qr_codes)
    .where(sql`UPPER(${qr_codes.code}) = ${upperCode}`)
    .limit(1);

  if (!qr) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f0f1a", padding: "24px" }}>
        <div className="glass" style={{ padding: "48px", textAlign: "center", maxWidth: "400px" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>❌</div>
          <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#f1f5f9", marginBottom: "12px" }}>
            QR Code Not Found
          </h1>
          <p style={{ color: "#94a3b8" }}>
            The QR code <strong style={{ color: "#818cf8", fontFamily: "monospace" }}>{upperCode}</strong> does not exist in our system.
          </p>
        </div>
      </main>
    );
  }

  // Already activated — redirect immediately without showing form
  if (qr.status === "activated") {
    redirect(`/v/${qr.code}`);
  }

  return <ActivateForm code={qr.code} />;
}
