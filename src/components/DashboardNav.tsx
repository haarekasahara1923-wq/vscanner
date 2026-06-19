"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: "📊" },
  { href: "/dashboard/qr-codes", label: "QR Codes", icon: "🔲" },
  { href: "/dashboard/generate", label: "Generate Batch", icon: "⚡" },
  { href: "/dashboard/orders", label: "Orders", icon: "📦" },
  { href: "/dashboard/scan-logs", label: "Scan Logs", icon: "📡" },
];

export default function DashboardNav({ active }: { active?: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    await signOut({ redirect: false });
    router.push("/login");
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 16px", marginBottom: "16px" }}>
        <div
          style={{
            width: "36px",
            height: "36px",
            background: "linear-gradient(135deg, #6366f1, #06b6d4)",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            flexShrink: 0,
          }}
        >
          📱
        </div>
        <span
          style={{
            fontSize: "18px",
            fontWeight: "800",
            background: "linear-gradient(135deg, #818cf8, #06b6d4)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          VehicleQR
        </span>
      </div>

      <div style={{ height: "1px", background: "rgba(99,102,241,0.2)", margin: "8px 0 16px" }} />

      {/* Nav items */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? "active" : ""}`}
              style={{ textDecoration: "none" }}
            >
              <span style={{ fontSize: "18px" }}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div style={{ height: "1px", background: "rgba(99,102,241,0.2)", margin: "16px 0 8px" }} />

      {/* External links */}
      <Link href="/" className="nav-item" style={{ textDecoration: "none" }}>
        <span>🌐</span>
        <span>Public Site</span>
      </Link>

      {/* Sign out */}
      <button
        onClick={handleSignOut}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "12px 16px",
          borderRadius: "10px",
          color: "#ef4444",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          fontSize: "14px",
          fontWeight: "500",
          width: "100%",
          transition: "background 0.2s ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.1)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <span>🚪</span>
        <span>Sign Out</span>
      </button>
    </aside>
  );
}
