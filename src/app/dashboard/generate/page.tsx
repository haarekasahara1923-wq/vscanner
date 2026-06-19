"use client";

import { useState } from "react";
import DashboardNav from "@/components/DashboardNav";
import QRCode from "react-qr-code";
import type { QrCode } from "@/db/schema";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export default function GeneratePage() {
  const [quantity, setQuantity] = useState(10);
  const [batchId, setBatchId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ codes: QrCode[]; batch_id: string } | null>(null);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/admin/qr-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity, batch_id: batchId || undefined }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to generate");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadPDF() {
    if (!result) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    const cols = 3;
    const rows = 4;
    const perPage = cols * rows;
    const cellW = 60;
    const cellH = 68;
    const marginX = 15;
    const marginY = 15;

    result.codes.forEach((code, i) => {
      if (i > 0 && i % perPage === 0) {
        doc.addPage();
      }

      const idx = i % perPage;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = marginX + col * cellW;
      const y = marginY + row * cellH;

      // Draw border
      doc.setDrawColor(200, 200, 220);
      doc.roundedRect(x, y, 55, 63, 3, 3);

      // QR code as SVG string → we'll use a placeholder text for now
      // (actual QR image would need canvas2image; we label with code instead)
      doc.setFontSize(7);
      doc.setTextColor(100, 100, 120);
      doc.text("VehicleQR", x + 27.5, y + 6, { align: "center" });

      doc.setFontSize(9);
      doc.setTextColor(40, 40, 60);
      doc.text(code.code, x + 27.5, y + 55, { align: "center" });

      doc.setFontSize(6);
      doc.setTextColor(100, 100, 120);
      doc.text(`Scan at: ${APP_URL}/v/${code.code}`, x + 27.5, y + 60, { align: "center" });
    });

    doc.save(`VehicleQR-${result.batch_id}.pdf`);
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0f0f1a" }}>
      <DashboardNav />

      <main style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#f1f5f9" }}>Generate QR Codes</h1>
          <p style={{ color: "#64748b", marginTop: "4px" }}>Batch generate VQR-XXXXXX codes for sticker printing</p>
        </div>

        {/* Form */}
        <div className="card" style={{ maxWidth: "500px", marginBottom: "32px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div>
              <label className="label" htmlFor="gen-qty">Quantity (1–500)</label>
              <input
                id="gen-qty"
                type="number"
                className="input"
                min={1}
                max={500}
                value={quantity}
                onChange={(e) => setQuantity(Math.min(500, Math.max(1, Number(e.target.value))))}
              />
            </div>

            <div>
              <label className="label" htmlFor="gen-batch">Batch ID (optional)</label>
              <input
                id="gen-batch"
                className="input"
                placeholder="e.g. JUNE-2025"
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
              />
              <p style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>Leave blank to auto-generate</p>
            </div>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "12px", color: "#fca5a5", fontSize: "14px" }}>
                ⚠️ {error}
              </div>
            )}

            <button className="btn-primary" onClick={handleGenerate} disabled={loading}>
              {loading ? <span className="spinner" /> : "⚡"}
              {loading ? "Generating..." : `Generate ${quantity} QR Codes`}
            </button>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="animate-fade-in">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#f1f5f9" }}>
                  ✅ Generated {result.codes.length} codes
                </h2>
                <p style={{ color: "#64748b", fontSize: "14px" }}>Batch: {result.batch_id}</p>
              </div>
              <button className="btn-secondary" onClick={handleDownloadPDF}>
                📄 Download PDF
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: "16px",
              }}
            >
              {result.codes.map((code) => (
                <div
                  key={code.id}
                  className="card"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "12px",
                    padding: "20px",
                  }}
                >
                  <div style={{ background: "white", padding: "10px", borderRadius: "8px" }}>
                    <QRCode
                      value={`${APP_URL}/v/${code.code}`}
                      size={100}
                    />
                  </div>
                  <span style={{ fontFamily: "monospace", fontSize: "13px", color: "#818cf8", fontWeight: "700" }}>
                    {code.code}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
