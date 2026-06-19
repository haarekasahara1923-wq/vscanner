import Link from "next/link";

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Background orbs */}
      <div
        style={{
          position: "fixed",
          top: "10%",
          left: "5%",
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: "10%",
          right: "5%",
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: "900px" }}>
        {/* Logo */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              background: "linear-gradient(135deg, #6366f1, #06b6d4)",
              borderRadius: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              boxShadow: "0 8px 30px rgba(99,102,241,0.4)",
            }}
          >
            📱
          </div>
          <span
            style={{
              fontSize: "28px",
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

        {/* Hero heading */}
        <h1
          style={{
            fontSize: "clamp(40px, 7vw, 72px)",
            fontWeight: "800",
            lineHeight: 1.1,
            marginBottom: "24px",
            color: "#f1f5f9",
          }}
        >
          Smart QR Stickers
          <br />
          <span
            style={{
              background: "linear-gradient(135deg, #818cf8, #06b6d4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            for Every Vehicle
          </span>
        </h1>

        <p
          style={{
            fontSize: "18px",
            color: "#94a3b8",
            maxWidth: "600px",
            margin: "0 auto 48px",
            lineHeight: 1.7,
          }}
        >
          Place a VehicleQR sticker on your car. Anyone who needs to reach you — wrong parking, lights left on, emergency — can scan and contact you <strong style={{ color: "#f1f5f9" }}>instantly</strong>, without ever seeing your number publicly.
        </p>

        {/* CTA Buttons */}
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap", marginBottom: "64px" }}>
          <Link href="/order" style={{ textDecoration: "none" }}>
            <button className="btn-primary" style={{ fontSize: "17px", padding: "16px 36px" }}>
              🛒 Buy QR Stickers — ₹199 each
            </button>
          </Link>
          <Link href="/activate/demo" style={{ textDecoration: "none" }}>
            <button className="btn-secondary" style={{ fontSize: "17px", padding: "16px 36px" }}>
              🔗 Activate My Sticker
            </button>
          </Link>
        </div>

        {/* Feature cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "20px",
            marginBottom: "48px",
          }}
        >
          {[
            { icon: "🔍", title: "Instant Scan", desc: "Anyone can scan your sticker — no app needed, just a camera." },
            { icon: "🔒", title: "Privacy First", desc: "Your number is shown only when someone scans. No public listing." },
            { icon: "💬", title: "WhatsApp & Call", desc: "Contact owners via direct call or WhatsApp in one tap." },
            { icon: "📊", title: "Scan Analytics", desc: "Track every time your sticker is scanned in your dashboard." },
          ].map((f) => (
            <div key={f.title} className="glass" style={{ padding: "24px", textAlign: "left" }}>
              <div style={{ fontSize: "32px", marginBottom: "12px" }}>{f.icon}</div>
              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#f1f5f9", marginBottom: "8px" }}>
                {f.title}
              </h3>
              <p style={{ fontSize: "14px", color: "#94a3b8", lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Steps */}
        <div className="card" style={{ textAlign: "left" }}>
          <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "24px", textAlign: "center" }}>
            How it works
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {[
              { step: "1", label: "Order your VehicleQR sticker online" },
              { step: "2", label: "Receive the sticker & activate it with your vehicle details" },
              { step: "3", label: "Stick it on your windshield or bumper" },
              { step: "4", label: "Anyone who needs to reach you just scans and contacts instantly" },
            ].map((s) => (
              <div key={s.step} style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    background: "linear-gradient(135deg, #6366f1, #4f46e5)",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "700",
                    fontSize: "14px",
                    flexShrink: 0,
                  }}
                >
                  {s.step}
                </div>
                <span style={{ fontSize: "15px", color: "#e2e8f0" }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Admin link */}
        <div style={{ marginTop: "32px" }}>
          <Link
            href="/login"
            style={{ fontSize: "13px", color: "#64748b", textDecoration: "none" }}
          >
            Admin Login →
          </Link>
        </div>
      </div>
    </main>
  );
}
