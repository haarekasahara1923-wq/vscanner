import { notFound } from "next/navigation";
import { db } from "@/db";
import { qr_codes, vehicle_profiles, scan_logs } from "@/db/schema";
import { sql, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";

interface Props {
  params: Promise<{ code: string }>;
}

async function getVehicle(code: string) {
  const upperCode = code.toUpperCase();

  const [qr] = await db
    .select()
    .from(qr_codes)
    .where(sql`UPPER(${qr_codes.code}) = ${upperCode}`)
    .limit(1);

  if (!qr || qr.status !== "activated") return null;

  const [profile] = await db
    .select()
    .from(vehicle_profiles)
    .where(eq(vehicle_profiles.qr_code_id, qr.id))
    .limit(1);

  return profile ? { ...profile, code: qr.code, qr_id: qr.id } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const vehicle = await getVehicle(code);
  if (!vehicle) return { title: "Vehicle Not Found — VehicleQR" };
  return {
    title: `Contact Owner of ${vehicle.vehicle_number} — VehicleQR`,
    description: `Scan this QR to contact the owner of vehicle ${vehicle.vehicle_number}.`,
  };
}

export default async function VehicleCardPage({ params }: Props) {
  const { code } = await params;
  const vehicle = await getVehicle(code);

  if (!vehicle) notFound();

  // Non-blocking scan log
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const userAgent = headersList.get("user-agent") || "unknown";

  db.insert(scan_logs)
    .values({ qr_code_id: vehicle.qr_id, ip_address: ip, user_agent: userAgent })
    .then(() => {})
    .catch(() => {});

  const whatsappNum = vehicle.whatsapp || vehicle.mobile;
  const whatsappUrl = `https://wa.me/91${whatsappNum}?text=${encodeURIComponent(
    `Hi! I found your vehicle ${vehicle.vehicle_number} and wanted to contact you via VehicleQR.`
  )}`;
  const callUrl = `tel:${vehicle.mobile}`;

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%)",
        padding: "24px",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Background glow */}
      <div style={{ position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)", width: "600px", height: "400px", background: "radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div
        className="glass animate-fade-in animate-pulse-glow"
        style={{ width: "100%", maxWidth: "420px", padding: "40px", textAlign: "center" }}
      >
        {/* Logo */}
        <div style={{ marginBottom: "28px" }}>
          <span style={{ fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            VehicleQR Contact Card
          </span>
        </div>

        {/* Vehicle Photo */}
        {vehicle.vehicle_photo_url && (
          <div style={{ marginBottom: "24px" }}>
            <img
              src={vehicle.vehicle_photo_url}
              alt={`Vehicle ${vehicle.vehicle_number}`}
              style={{
                width: "100%",
                maxHeight: "200px",
                objectFit: "cover",
                borderRadius: "12px",
                border: "1px solid rgba(99,102,241,0.2)",
              }}
            />
          </div>
        )}

        {/* Vehicle number plate */}
        <div
          style={{
            display: "inline-block",
            background: "white",
            border: "3px solid #1a1a2e",
            borderRadius: "8px",
            padding: "10px 24px",
            marginBottom: "24px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
          }}
        >
          <span
            style={{
              fontFamily: "monospace",
              fontSize: "26px",
              fontWeight: "900",
              color: "#1a1a2e",
              letterSpacing: "0.12em",
            }}
          >
            {vehicle.vehicle_number}
          </span>
        </div>

        {/* Owner name */}
        <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#f1f5f9", marginBottom: "8px" }}>
          {vehicle.owner_name}
        </h1>
        <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "32px" }}>
          Vehicle owner is reachable via the buttons below
        </p>

        {/* Contact buttons */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {/* WhatsApp */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              padding: "16px",
              background: "linear-gradient(135deg, #25d366, #128c7e)",
              borderRadius: "12px",
              textDecoration: "none",
              color: "white",
              fontWeight: "700",
              fontSize: "16px",
              transition: "transform 0.2s, box-shadow 0.2s",
              boxShadow: "0 4px 20px rgba(37,211,102,0.3)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 8px 30px rgba(37,211,102,0.4)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 4px 20px rgba(37,211,102,0.3)";
            }}
          >
            <span style={{ fontSize: "22px" }}>💬</span>
            Message on WhatsApp
          </a>

          {/* Call */}
          <a
            href={callUrl}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              padding: "16px",
              background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              borderRadius: "12px",
              textDecoration: "none",
              color: "white",
              fontWeight: "700",
              fontSize: "16px",
              transition: "transform 0.2s, box-shadow 0.2s",
              boxShadow: "0 4px 20px rgba(99,102,241,0.3)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 8px 30px rgba(99,102,241,0.4)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 4px 20px rgba(99,102,241,0.3)";
            }}
          >
            <span style={{ fontSize: "22px" }}>📞</span>
            Call Owner
          </a>
        </div>

        {/* QR Code info */}
        <div style={{ marginTop: "32px", paddingTop: "24px", borderTop: "1px solid rgba(99,102,241,0.15)" }}>
          <p style={{ fontSize: "12px", color: "#475569" }}>
            Code: <span style={{ fontFamily: "monospace", color: "#818cf8" }}>{vehicle.code}</span>
          </p>
          <p style={{ fontSize: "11px", color: "#334155", marginTop: "4px" }}>
            Powered by{" "}
            <Link href="/" style={{ color: "#6366f1", textDecoration: "none" }}>
              VehicleQR
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
