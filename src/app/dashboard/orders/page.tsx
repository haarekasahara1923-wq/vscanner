"use client";

import { useState, useEffect } from "react";
import DashboardNav from "@/components/DashboardNav";
import type { Order } from "@/db/schema";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((r) => r.json())
      .then((data) => {
        setOrders(data);
        setLoading(false);
      });
  }, []);

  const totalRevenue = orders
    .filter((o) => o.status === "paid")
    .reduce((acc, o) => acc + o.amount_paise, 0);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0f0f1a" }}>
      <DashboardNav />

      <main style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#f1f5f9" }}>Orders</h1>
          <p style={{ color: "#64748b", marginTop: "4px" }}>
            {orders.length} total · Revenue: ₹{(totalRevenue / 100).toFixed(2)}
          </p>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center" }}>
              <div className="spinner" style={{ width: "36px", height: "36px", margin: "0 auto" }} />
            </div>
          ) : orders.length === 0 ? (
            <div style={{ padding: "60px", textAlign: "center", color: "#64748b" }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>📦</div>
              <p>No orders yet.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Buyer</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Qty</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Razorpay Order</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: "600" }}>{order.buyer_name}</td>
                    <td style={{ color: "#94a3b8" }}>{order.buyer_email}</td>
                    <td style={{ fontFamily: "monospace" }}>{order.buyer_mobile}</td>
                    <td style={{ textAlign: "center", fontWeight: "700", color: "#818cf8" }}>{order.quantity}</td>
                    <td style={{ fontWeight: "600", color: "#10b981" }}>₹{(order.amount_paise / 100).toFixed(2)}</td>
                    <td>
                      <span className={`badge badge-${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: "12px", fontFamily: "monospace", color: "#64748b" }}>
                        {order.razorpay_order_id ? order.razorpay_order_id.slice(-10) + "…" : "—"}
                      </span>
                    </td>
                    <td style={{ color: "#94a3b8", fontSize: "13px" }}>
                      {order.created_at ? new Date(order.created_at).toLocaleDateString("en-IN") : "—"}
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
