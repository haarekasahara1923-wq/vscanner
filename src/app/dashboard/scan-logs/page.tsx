"use client";

import { useState, useEffect } from "react";
import DashboardNav from "@/components/DashboardNav";

interface ScanLog {
  id: string;
  qr_code_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  scanned_at: string | null;
  code: string | null;
}

export default function ScanLogsPage() {
  const [logs, setLogs] = useState<ScanLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/scan-logs")
      .then((r) => r.json())
      .then((data) => {
        setLogs(data);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0f0f1a" }}>
      <DashboardNav />

      <main style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#f1f5f9" }}>Scan Logs</h1>
          <p style={{ color: "#64748b", marginTop: "4px" }}>{logs.length} recent scans</p>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center" }}>
              <div className="spinner" style={{ width: "36px", height: "36px", margin: "0 auto" }} />
            </div>
          ) : logs.length === 0 ? (
            <div style={{ padding: "60px", textAlign: "center", color: "#64748b" }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>📡</div>
              <p>No scan activity yet.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>QR Code</th>
                  <th>IP Address</th>
                  <th>User Agent</th>
                  <th>Scanned At</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      {log.code ? (
                        <span style={{ fontFamily: "monospace", color: "#818cf8", fontWeight: "600" }}>
                          {log.code}
                        </span>
                      ) : (
                        <span style={{ color: "#64748b" }}>—</span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontFamily: "monospace", fontSize: "13px", color: "#94a3b8" }}>
                        {log.ip_address || "—"}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#64748b",
                          maxWidth: "300px",
                          display: "block",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={log.user_agent || ""}
                      >
                        {log.user_agent || "—"}
                      </span>
                    </td>
                    <td style={{ color: "#94a3b8", fontSize: "13px" }}>
                      {log.scanned_at
                        ? new Date(log.scanned_at).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : "—"}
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
