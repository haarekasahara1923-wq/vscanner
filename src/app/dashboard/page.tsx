import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { qr_codes, orders, scan_logs, vehicle_profiles } from "@/db/schema";
import { eq, count, sql } from "drizzle-orm";
import DashboardNav from "@/components/DashboardNav";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getStats() {
  const [totalQR] = await db.select({ count: count() }).from(qr_codes);
  const [activated] = await db.select({ count: count() }).from(qr_codes).where(eq(qr_codes.status, "activated"));
  const [totalOrders] = await db.select({ count: count() }).from(orders);
  const [paidOrders] = await db.select({ count: count() }).from(orders).where(eq(orders.status, "paid"));
  const [totalScans] = await db.select({ count: count() }).from(scan_logs);
  const [revenue] = await db
    .select({ total: sql<number>`COALESCE(SUM(amount_paise), 0)` })
    .from(orders)
    .where(eq(orders.status, "paid"));

  return {
    totalQR: totalQR.count,
    activated: activated.count,
    unactivated: totalQR.count - activated.count,
    totalOrders: totalOrders.count,
    paidOrders: paidOrders.count,
    totalScans: totalScans.count,
    revenue: (Number(revenue.total) / 100).toFixed(2),
  };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const stats = await getStats();

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0f0f1a" }}>
      <DashboardNav active="dashboard" />

      <main style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#f1f5f9" }}>
            Dashboard
          </h1>
          <p style={{ color: "#64748b", marginTop: "4px" }}>
            Welcome back, {session.user?.name} 👋
          </p>
        </div>

        {/* Stats grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
            marginBottom: "40px",
          }}
        >
          {[
            { label: "Total QR Codes", value: stats.totalQR, icon: "🔲", color: "#6366f1" },
            { label: "Activated", value: stats.activated, icon: "✅", color: "#10b981" },
            { label: "Unactivated", value: stats.unactivated, icon: "⏳", color: "#f59e0b" },
            { label: "Total Orders", value: stats.totalOrders, icon: "🛒", color: "#06b6d4" },
            { label: "Paid Orders", value: stats.paidOrders, icon: "💳", color: "#10b981" },
            { label: "Total Scans", value: stats.totalScans, icon: "📡", color: "#8b5cf6" },
            { label: "Revenue", value: `₹${stats.revenue}`, icon: "💰", color: "#f59e0b" },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: "28px" }}>{s.icon}</div>
              <div style={{ fontSize: "28px", fontWeight: "800", color: s.color }}>
                {s.value}
              </div>
              <div style={{ fontSize: "13px", color: "#64748b", fontWeight: "500" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px", color: "#f1f5f9" }}>
            Quick Actions
          </h2>
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            <Link href="/dashboard/qr-codes" style={{ textDecoration: "none" }}>
              <button className="btn-primary">🔲 Manage QR Codes</button>
            </Link>
            <Link href="/dashboard/generate" style={{ textDecoration: "none" }}>
              <button className="btn-primary">⚡ Generate Batch</button>
            </Link>
            <Link href="/dashboard/orders" style={{ textDecoration: "none" }}>
              <button className="btn-secondary">📦 View Orders</button>
            </Link>
            <Link href="/dashboard/scan-logs" style={{ textDecoration: "none" }}>
              <button className="btn-secondary">📊 Scan Logs</button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
