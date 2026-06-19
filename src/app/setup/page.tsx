"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SetupPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", setupKey: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [checking, setChecking] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/setup")
      .then((r) => r.json())
      .then((data) => {
        if (data.disabled || !data.setupRequired) {
          setDisabled(true);
        }
        setChecking(false);
      })
      .catch(() => setChecking(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Setup failed");
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/login"), 2000);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f0f1a" }}>
        <div className="spinner" style={{ width: "40px", height: "40px" }} />
      </main>
    );
  }

  if (disabled) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f0f1a", padding: "24px" }}>
        <div className="glass" style={{ padding: "48px", textAlign: "center", maxWidth: "400px" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔒</div>
          <h1 style={{ fontSize: "24px", fontWeight: "700", color: "#f1f5f9", marginBottom: "12px" }}>
            Setup Disabled
          </h1>
          <p style={{ color: "#94a3b8", marginBottom: "24px" }}>
            Admin account has already been created. This setup page is permanently disabled.
          </p>
          <a href="/login" className="btn-primary" style={{ textDecoration: "none", display: "inline-flex" }}>
            Go to Login →
          </a>
        </div>
      </main>
    );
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
      <div className="glass animate-fade-in" style={{ width: "100%", maxWidth: "460px", padding: "40px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>⚙️</div>
          <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#f1f5f9" }}>First-Time Setup</h1>
          <p style={{ fontSize: "14px", color: "#64748b", marginTop: "6px" }}>
            Create the initial admin account for VehicleQR
          </p>
        </div>

        {success ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>✅</div>
            <h2 style={{ color: "#10b981", fontWeight: "700", marginBottom: "8px" }}>Setup Complete!</h2>
            <p style={{ color: "#94a3b8" }}>Redirecting to login...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label className="label" htmlFor="name">Full Name</label>
              <input id="name" className="input" placeholder="Admin Name" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label" htmlFor="setup-email">Email</label>
              <input id="setup-email" type="email" className="input" placeholder="admin@example.com" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="label" htmlFor="setup-password">Password (min 8 chars)</label>
              <input id="setup-password" type="password" className="input" placeholder="••••••••" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
            </div>
            <div>
              <label className="label" htmlFor="setup-key">Setup Key</label>
              <input id="setup-key" type="password" className="input" placeholder="From your .env SETUP_KEY" value={form.setupKey}
                onChange={(e) => setForm({ ...form, setupKey: e.target.value })} required />
              <p style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
                Set SETUP_KEY in your environment variables
              </p>
            </div>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "12px", color: "#fca5a5", fontSize: "14px" }}>
                ⚠️ {error}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading}
              style={{ width: "100%", justifyContent: "center", padding: "14px" }}>
              {loading ? <span className="spinner" /> : null}
              {loading ? "Creating..." : "Create Admin Account"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
