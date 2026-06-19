"use client";

import { useState } from "react";
import Link from "next/link";

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpayResponse) => void;
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open: () => void;
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

const PRICE_PER_QR = 199;

export default function OrderPage() {
  const [step, setStep] = useState<"form" | "processing" | "success">("form");
  const [form, setForm] = useState({
    buyer_name: "",
    buyer_email: "",
    buyer_mobile: "",
    quantity: 1,
  });
  const [error, setError] = useState("");
  const [orderRef, setOrderRef] = useState("");

  const total = form.quantity * PRICE_PER_QR;

  function loadRazorpay(): Promise<boolean> {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!/^[6-9]\d{9}$/.test(form.buyer_mobile)) {
      setError("Mobile number must be 10 digits starting with 6, 7, 8, or 9.");
      return;
    }

    const loaded = await loadRazorpay();
    if (!loaded) {
      setError("Failed to load payment gateway. Check your internet connection.");
      return;
    }

    try {
      // Create order
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create order.");
        return;
      }

      setStep("processing");

      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: data.amount,
        currency: data.currency,
        name: "VehicleQR",
        description: `${form.quantity} QR sticker${form.quantity > 1 ? "s" : ""}`,
        order_id: data.order_id,
        prefill: {
          name: form.buyer_name,
          email: form.buyer_email,
          contact: form.buyer_mobile,
        },
        theme: { color: "#6366f1" },
        handler: async (response: RazorpayResponse) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                db_order_id: data.db_order_id,
              }),
            });

            if (verifyRes.ok) {
              setOrderRef(response.razorpay_payment_id);
              setStep("success");
            } else {
              setError("Payment verification failed. Contact support.");
              setStep("form");
            }
          } catch {
            setError("Verification error. Contact support with payment ID: " + response.razorpay_payment_id);
            setStep("form");
          }
        },
        modal: {
          ondismiss: () => {
            setStep("form");
          },
        },
      });

      rzp.open();
    } catch {
      setError("Something went wrong. Please try again.");
      setStep("form");
    }
  }

  if (step === "success") {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #0f0f1a, #1a1a2e)", padding: "24px" }}>
        <div className="glass animate-fade-in" style={{ padding: "48px", textAlign: "center", maxWidth: "480px", width: "100%" }}>
          <div style={{ fontSize: "64px", marginBottom: "20px" }}>🎉</div>
          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#f1f5f9", marginBottom: "12px" }}>
            Order Confirmed!
          </h1>
          <p style={{ color: "#94a3b8", marginBottom: "8px" }}>
            {form.quantity} QR sticker{form.quantity > 1 ? "s" : ""} ordered for <strong style={{ color: "#f1f5f9" }}>₹{total}</strong>
          </p>
          <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "8px" }}>
            Payment ID: <span style={{ fontFamily: "monospace", color: "#818cf8" }}>{orderRef}</span>
          </p>
          <p style={{ color: "#64748b", fontSize: "13px", marginBottom: "32px" }}>
            A confirmation email has been sent to <strong>{form.buyer_email}</strong>. Your stickers will be shipped shortly.
          </p>
          <Link href="/" style={{ textDecoration: "none" }}>
            <button className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "14px" }}>
              🏠 Back to Home
            </button>
          </Link>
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
      <div style={{ position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)", width: "600px", height: "400px", background: "radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ width: "100%", maxWidth: "900px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px", alignItems: "start" }}
        className="animate-fade-in"
      >
        {/* Left — Order form */}
        <div className="glass" style={{ padding: "40px" }}>
          <div style={{ marginBottom: "28px" }}>
            <Link href="/" style={{ fontSize: "13px", color: "#64748b", textDecoration: "none" }}>← Back</Link>
            <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#f1f5f9", marginTop: "12px" }}>
              Order QR Stickers
            </h1>
            <p style={{ color: "#64748b", marginTop: "4px" }}>₹{PRICE_PER_QR} per sticker · Free shipping</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label className="label" htmlFor="ord-name">Full Name</label>
              <input id="ord-name" className="input" placeholder="Your name" value={form.buyer_name}
                onChange={(e) => setForm({ ...form, buyer_name: e.target.value })} required />
            </div>

            <div>
              <label className="label" htmlFor="ord-email">Email Address</label>
              <input id="ord-email" type="email" className="input" placeholder="your@email.com" value={form.buyer_email}
                onChange={(e) => setForm({ ...form, buyer_email: e.target.value })} required />
            </div>

            <div>
              <label className="label" htmlFor="ord-mobile">Mobile Number</label>
              <input id="ord-mobile" type="tel" className="input" placeholder="10-digit mobile" value={form.buyer_mobile}
                onChange={(e) => setForm({ ...form, buyer_mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })} required maxLength={10} />
            </div>

            <div>
              <label className="label" htmlFor="ord-qty">Quantity</label>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <button type="button" onClick={() => setForm((f) => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))}
                  style={{ width: "40px", height: "40px", borderRadius: "8px", border: "1px solid rgba(99,102,241,0.3)", background: "transparent", color: "#818cf8", cursor: "pointer", fontSize: "18px" }}>
                  −
                </button>
                <input id="ord-qty" type="number" className="input" min={1} max={100} value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Math.min(100, Math.max(1, Number(e.target.value))) })}
                  style={{ textAlign: "center", maxWidth: "80px" }} />
                <button type="button" onClick={() => setForm((f) => ({ ...f, quantity: Math.min(100, f.quantity + 1) }))}
                  style={{ width: "40px", height: "40px", borderRadius: "8px", border: "1px solid rgba(99,102,241,0.3)", background: "transparent", color: "#818cf8", cursor: "pointer", fontSize: "18px" }}>
                  +
                </button>
              </div>
            </div>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "12px", color: "#fca5a5", fontSize: "14px" }}>
                ⚠️ {error}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={step === "processing"}
              style={{ width: "100%", justifyContent: "center", padding: "16px", fontSize: "16px", marginTop: "4px" }}>
              {step === "processing" ? <span className="spinner" /> : "💳"}
              {step === "processing" ? "Opening Payment..." : `Pay ₹${total} with Razorpay`}
            </button>
          </form>
        </div>

        {/* Right — Order summary */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="card">
            <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "20px", color: "#f1f5f9" }}>
              Order Summary
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#94a3b8" }}>QR Stickers × {form.quantity}</span>
                <span style={{ color: "#f1f5f9", fontWeight: "600" }}>₹{total}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#94a3b8" }}>Shipping</span>
                <span style={{ color: "#10b981", fontWeight: "600" }}>FREE</span>
              </div>
              <div style={{ height: "1px", background: "rgba(99,102,241,0.2)" }} />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: "700", color: "#f1f5f9" }}>Total</span>
                <span style={{ fontWeight: "800", fontSize: "20px", color: "#818cf8" }}>₹{total}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: "15px", fontWeight: "700", marginBottom: "16px", color: "#f1f5f9" }}>
              What you get
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                "Weatherproof QR sticker",
                "Unique VQR code per sticker",
                "Activate online in minutes",
                "WhatsApp + Call contact card",
                "Scan analytics dashboard",
                "Free replacement if lost",
              ].map((item) => (
                <div key={item} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ color: "#10b981" }}>✓</span>
                  <span style={{ fontSize: "14px", color: "#94a3b8" }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ background: "rgba(99,102,241,0.05)" }}>
            <div style={{ fontSize: "24px", marginBottom: "8px" }}>🔒</div>
            <p style={{ fontSize: "14px", color: "#94a3b8", lineHeight: 1.6 }}>
              Payments are secured by <strong style={{ color: "#f1f5f9" }}>Razorpay</strong>. We never store your card details.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
