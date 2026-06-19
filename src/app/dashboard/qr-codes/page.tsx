"use client";

import { useState, useEffect } from "react";
import DashboardNav from "@/components/DashboardNav";
import type { QrCode } from "@/db/schema";
import Link from "next/link";

export default function QRCodesPage() {
  const [codes, setCodes] = useState<QrCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCodes();
  }, [filter]);

  async function fetchCodes() {
    setLoading(true);
    const params = filter !== "all" ? `?status=${filter}` : "";
    const res = await fetch(`/api/admin/qr-codes${params}`);
    const data = await res.json();
    setCodes(data);
    setLoading(false);
  }

  const filtered = codes.filter((c) =>
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    (c.batch_id || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0f0f1a" }}>
      <DashboardNav />

      <main style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#f1f5f9" }}>QR Codes</h1>
            <p style={{ color: "#64748b", marginTop: "4px" }}>{codes.length} total codes</p>
          </div>
          <Link href="/dashboard/generate" style={{ textDecoration: "none" }}>
            <button className="btn-primary">⚡ Generate New Batch</button>
          </Link>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
          <input
            className="input"
            placeholder="🔍 Search by code or batch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: "300px" }}
          />
          {["all", "unactivated", "activated"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: filter === f ? "#6366f1" : "rgba(99,102,241,0.2)",
                background: filter === f ? "rgba(99,102,241,0.15)" : "transparent",
                color: filter === f ? "#818cf8" : "#64748b",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
                transition: "all 0.2s",
                textTransform: "capitalize",
              }}
            >
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center" }}>
              <div className="spinner" style={{ width: "36px", height: "36px", margin: "0 auto" }} />
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: "60px", textAlign: "center", color: "#64748b" }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔲</div>
              <p>No QR codes found. Generate a batch to get started.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Status</th>
                  <th>Batch ID</th>
                  <th>Created</th>
                  <th>Activated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((code) => (
                  <tr key={code.id}>
                    <td>
                      <span style={{ fontFamily: "monospace", fontSize: "14px", color: "#818cf8", fontWeight: "600" }}>
                        {code.code}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${code.status}`}>
                        {code.status === "activated" ? "✓" : "○"} {code.status}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: "12px", color: "#64748b", fontFamily: "monospace" }}>
                        {code.batch_id || "—"}
                      </span>
                    </td>
                    <td style={{ color: "#94a3b8", fontSize: "13px" }}>
                      {code.created_at ? new Date(code.created_at).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td style={{ color: "#94a3b8", fontSize: "13px" }}>
                      {code.activated_at ? new Date(code.activated_at).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        {code.status === "activated" && (
                          <a
                            href={`/v/${code.code}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: "12px",
                              color: "#818cf8",
                              textDecoration: "none",
                              padding: "4px 10px",
                              border: "1px solid rgba(99,102,241,0.3)",
                              borderRadius: "6px",
                            }}
                          >
                            View Card
                          </a>
                        )}
                        {code.status === "unactivated" && (
                          <a
                            href={`/activate/${code.code}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: "12px",
                              color: "#10b981",
                              textDecoration: "none",
                              padding: "4px 10px",
                              border: "1px solid rgba(16,185,129,0.3)",
                              borderRadius: "6px",
                            }}
                          >
                            Activate
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
