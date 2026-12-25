"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type OrderItem = {
  id: number;
  productName: string;
  price: number;
  qty: number;
  size: string | null;
  color: string | null;
};

type Order = {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  total: number;
  deliveryMode?: string;
  deliveryFee?: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
};

const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"];

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this order?")) return;
    await fetch(`/api/orders/${id}`, { method: "DELETE" });
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((s, o) => s + o.total, 0);

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff", fontFamily: "'Space Grotesk',sans-serif", padding: 24 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
          <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 40, letterSpacing: 3 }}>
            KYVRO <span style={{ color: "#777" }}>ORDERS</span>
          </h1>
          <Link href="/" style={{ color: "#fff", border: "1px solid #444", padding: "10px 18px", textDecoration: "none", fontSize: 13, letterSpacing: 2 }}>
            ← BACK TO STORE
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 20 }}>
          <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: 14, padding: 18 }}>
            <div style={{ color: "#888", fontSize: 12, letterSpacing: 2 }}>TOTAL ORDERS</div>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 36 }}>{orders.length}</div>
          </div>
          <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: 14, padding: 18 }}>
            <div style={{ color: "#888", fontSize: 12, letterSpacing: 2 }}>REVENUE</div>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 36, color: "#22c55e" }}>{totalRevenue} DA</div>
          </div>
          <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: 14, padding: 18 }}>
            <div style={{ color: "#888", fontSize: 12, letterSpacing: 2 }}>NEW</div>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 36, color: "#e6e600" }}>
              {orders.filter((o) => o.status === "new").length}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {["all", ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                background: filter === s ? "#fff" : "transparent",
                color: filter === s ? "#000" : "#fff",
                border: "1px solid #444",
                padding: "8px 16px",
                cursor: "pointer",
                textTransform: "uppercase",
                fontSize: 12,
                letterSpacing: 1,
              }}
            >
              {s}
            </button>
          ))}
          <button
            onClick={load}
            style={{ background: "transparent", color: "#888", border: "1px solid #444", padding: "8px 16px", cursor: "pointer", textTransform: "uppercase", fontSize: 12 }}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p style={{ color: "#888" }}>Loading orders...</p>
        ) : filtered.length === 0 ? (
          <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: 14, padding: 40, textAlign: "center", color: "#888" }}>
            No orders yet. Place a test order from the store.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {filtered.map((o) => (
              <div key={o.id} style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: 14, padding: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
                  <div>
                    <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 22, letterSpacing: 2 }}>{o.orderNumber}</span>
                    <span style={{ color: "#888", fontSize: 12, marginLeft: 10 }}>
                      {new Date(o.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o.id, e.target.value)}
                      style={{ background: "#0a0a0a", color: "#fff", border: "1px solid #444", padding: "6px 10px" }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => remove(o.id)}
                      style={{ background: "transparent", color: "#ef4444", border: "1px solid #444", padding: "6px 12px", cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 14, color: "#ddd", lineHeight: 1.8 }}>
                  <b style={{ color: "#fff" }}>{o.customerName}</b> • {o.phone}
                  <br />
                  {o.wilaya} — {o.commune} — {o.address}
                  {o.deliveryMode && (
                    <br />
                  )}
                  {o.deliveryMode && (
                    <span style={{ color: "#e6e600", fontSize: 12 }}>
                      🚚 {o.deliveryMode === "home" ? "Home Delivery (À domicile)" : "Stop Desk (Office)"} — {o.deliveryFee ?? 0} DA
                    </span>
                  )}
                </div>
                <div style={{ marginTop: 10, borderTop: "1px solid #2a2a2a", paddingTop: 10 }}>
                  {o.items.map((it) => (
                    <div key={it.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#bbb", padding: "4px 0" }}>
                      <span>
                        {it.productName} ({it.size || "L"}
                        {it.color ? ` / ${it.color}` : ""}) × {it.qty}
                      </span>
                      <span>{it.price * it.qty} DA</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontFamily: "'Bebas Neue',sans-serif", fontSize: 22, letterSpacing: 2 }}>
                  <span>TOTAL</span>
                  <span style={{ color: "#22c55e" }}>{o.total} DA</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
