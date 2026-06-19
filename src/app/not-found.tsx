import { notFound } from "next/navigation";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f0f1a, #1a1a2e)",
        padding: "24px",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "80px", marginBottom: "20px" }}>🔍</div>
        <h1
          style={{
            fontSize: "48px",
            fontWeight: "900",
            background: "linear-gradient(135deg, #818cf8, #06b6d4)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            marginBottom: "12px",
          }}
        >
          404
        </h1>
        <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#f1f5f9", marginBottom: "12px" }}>
          Page Not Found
        </h2>
        <p style={{ color: "#64748b", marginBottom: "32px", maxWidth: "400px" }}>
          The QR code or page you&apos;re looking for doesn&apos;t exist. Make sure you scanned the right sticker.
        </p>
        <a
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "14px 28px",
            background: "linear-gradient(135deg, #6366f1, #4f46e5)",
            color: "white",
            borderRadius: "10px",
            textDecoration: "none",
            fontWeight: "600",
            fontSize: "15px",
          }}
        >
          🏠 Go Home
        </a>
      </div>
    </main>
  );
}
