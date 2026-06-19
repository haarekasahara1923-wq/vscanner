"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

interface Props {
  code: string;
}

export default function ActivateForm({ code }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    owner_name: "",
    vehicle_number: "",
    mobile: "",
    whatsapp: "",
    vehicle_photo_url: "",
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function handleVehicleNumberChange(val: string) {
    setForm({ ...form, vehicle_number: val.toUpperCase() });
  }

  async function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));

    // Upload immediately
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setForm((prev) => ({ ...prev, vehicle_photo_url: data.url }));
      }
    } catch {
      setError("Photo upload failed. You can still continue without a photo.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Validate mobile
    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      setError("Mobile number must be 10 digits and start with 6, 7, 8, or 9.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/activate/${code}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Activation failed.");
      } else {
        router.push(`/v/${code}`);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%)",
        padding: "24px",
      }}
    >
      {/* Background glow */}
      <div style={{ position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)", width: "500px", height: "300px", background: "radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div className="glass animate-fade-in" style={{ width: "100%", maxWidth: "500px", padding: "40px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔗</div>
          <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#f1f5f9" }}>Activate Your Sticker</h1>
          <p style={{ color: "#64748b", marginTop: "6px" }}>
            Code: <span style={{ fontFamily: "monospace", color: "#818cf8", fontWeight: "700" }}>{code}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Owner Name */}
          <div>
            <label className="label" htmlFor="owner-name">Owner Name *</label>
            <input
              id="owner-name"
              className="input"
              placeholder="Your full name"
              value={form.owner_name}
              onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              required
            />
          </div>

          {/* Vehicle Number */}
          <div>
            <label className="label" htmlFor="vehicle-num">Vehicle Number *</label>
            <input
              id="vehicle-num"
              className="input"
              placeholder="e.g. MH01AB1234"
              value={form.vehicle_number}
              onChange={(e) => handleVehicleNumberChange(e.target.value)}
              required
              style={{ textTransform: "uppercase" }}
            />
          </div>

          {/* Mobile */}
          <div>
            <label className="label" htmlFor="mobile">Mobile Number *</label>
            <input
              id="mobile"
              type="tel"
              className="input"
              placeholder="10-digit mobile number"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              required
              maxLength={10}
            />
            <p style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
              Must start with 6, 7, 8, or 9 — shown only to scanner
            </p>
          </div>

          {/* WhatsApp */}
          <div>
            <label className="label" htmlFor="whatsapp">WhatsApp Number (optional)</label>
            <input
              id="whatsapp"
              type="tel"
              className="input"
              placeholder="WhatsApp number if different"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              maxLength={10}
            />
          </div>

          {/* Vehicle Photo */}
          <div>
            <label className="label">Vehicle Photo (optional)</label>
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border: "2px dashed rgba(99,102,241,0.3)",
                borderRadius: "10px",
                padding: "20px",
                textAlign: "center",
                cursor: "pointer",
                transition: "border-color 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.6)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)")}
            >
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" style={{ maxHeight: "120px", borderRadius: "8px", objectFit: "cover" }} />
              ) : (
                <>
                  <div style={{ fontSize: "32px", marginBottom: "8px" }}>📸</div>
                  <p style={{ color: "#64748b", fontSize: "14px" }}>Click to upload vehicle photo</p>
                  <p style={{ color: "#475569", fontSize: "12px" }}>Max 5MB · JPG, PNG, WebP</p>
                </>
              )}
              {uploadingPhoto && <p style={{ color: "#818cf8", fontSize: "13px", marginTop: "8px" }}>Uploading...</p>}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handlePhotoSelect}
            />
          </div>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "12px", color: "#fca5a5", fontSize: "14px" }}>
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading || uploadingPhoto}
            style={{ width: "100%", justifyContent: "center", padding: "14px", fontSize: "16px" }}
          >
            {loading ? <span className="spinner" /> : "✅"}
            {loading ? "Activating..." : "Activate Sticker"}
          </button>
        </form>
      </div>
    </main>
  );
}
