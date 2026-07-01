"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

export default function AdminBookings() {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [filter, setFilter] = useState<"all" | "confirmed" | "pending">("all");
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({ total: 0, confirmed: 0, revenue: 0, booktEarnings: 0 });

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    const { data } = await supabase
      .from("bookings")
      .select(`
        id, booking_date, guest_name, guest_phone, guest_email,
        base_price, bookt_fee, promoter_commission, total_price, deposit_paid,
        status, settlement_status, paystack_reference, created_at,
        clubs (name, location),
        tables (name)
      `)
      .order("created_at", { ascending: false });

    if (data) {
      setBookings(data);
      setStats({
        total: data.length,
        confirmed: data.filter(b => b.status === "confirmed").length,
        revenue: data.reduce((s, b) => s + (b.total_price || 0), 0),
        booktEarnings: data.reduce((s, b) => s + (b.bookt_fee || 0), 0),
      });
    }
    setLoading(false);
  }

  async function updateStatus(id: number, status: string) {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) { setToast({ msg: "Error: " + error.message, type: "error" }); return; }
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
  }

  const filtered = bookings
    .filter(b => filter === "all" || b.status === filter)
    .filter(b => !search || b.guest_name?.toLowerCase().includes(search.toLowerCase()) || b.guest_phone?.includes(search) || (b.clubs as any)?.name?.toLowerCase().includes(search.toLowerCase()) || b.paystack_reference?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1400px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/admin" style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>← Admin</Link>
          <span style={{ color: "#9ca3af", fontSize: "0.875rem" }}>Bookings Management</span>
        </div>
      </nav>

      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>All Bookings</h1>
          <p style={{ color: "#9ca3af" }}>Manage and track every reservation</p>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "Total Bookings", value: stats.total, color: "#D4AF37" },
            { label: "Confirmed", value: stats.confirmed, color: "#10b981" },
            { label: "Total Revenue", value: "₦" + stats.revenue.toLocaleString(), color: "#D4AF37" },
            { label: "BOOKT Earnings", value: "₦" + stats.booktEarnings.toLocaleString(), color: "#10b981" },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.25rem", textAlign: "center" }}>
              <p style={{ color: s.color, fontSize: "1.5rem", fontWeight: "bold" }}>{s.value}</p>
              <p style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: "0.25rem" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Search + filter */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap", alignItems: "center" }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by guest, club, or reference..."
            style={{ flex: 1, minWidth: "250px", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "0.75rem 1rem", color: "#fff", fontSize: "0.95rem", outline: "none" }}
          />
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {(["all", "confirmed", "pending"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding: "0.5rem 1rem", borderRadius: "9999px", border: "1px solid rgba(212,175,55,0.3)", background: filter === f ? "#D4AF37" : "transparent", color: filter === f ? "#000" : "#9ca3af", fontWeight: "bold", cursor: "pointer", fontSize: "0.8rem", textTransform: "capitalize" }}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings list */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#6b7280", background: "rgba(17,24,39,0.5)", borderRadius: "1rem", border: "1px solid rgba(212,175,55,0.1)" }}>
            <p>No bookings found.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {filtered.map((b) => (
              <div key={b.id} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.15)", borderRadius: "1rem", padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
                  {/* Guest + Club info */}
                  <div style={{ flex: 2, minWidth: "200px" }}>
                    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginBottom: "0.5rem", flexWrap: "wrap" }}>
                      <h3 style={{ fontWeight: "bold", color: "#fff", fontSize: "1.05rem" }}>{b.guest_name || "Unknown Guest"}</h3>
                      <span style={{ fontSize: "0.7rem", padding: "0.2rem 0.6rem", borderRadius: "9999px", background: b.status === "confirmed" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)", color: b.status === "confirmed" ? "#10b981" : "#f59e0b", fontWeight: "bold" }}>
                        {b.status === "confirmed" ? "Confirmed" : "Pending"}
                      </span>
                      <span style={{ fontSize: "0.7rem", padding: "0.2rem 0.6rem", borderRadius: "9999px", background: b.settlement_status === "settled" ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)", color: b.settlement_status === "settled" ? "#10b981" : "#f59e0b", fontWeight: "bold" }}>
                        {b.settlement_status === "settled" ? "Settled" : "Pending Settlement"}
                      </span>
                    </div>
                    <p style={{ color: "#9ca3af", fontSize: "0.85rem", marginBottom: "0.2rem" }}>
                      {(b.clubs as any)?.name} — {(b.tables as any)?.name} &nbsp;•&nbsp; {new Date(b.booking_date).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <p style={{ color: "#6b7280", fontSize: "0.8rem", marginBottom: "0.2rem" }}>{b.guest_phone} &nbsp;•&nbsp; {b.guest_email}</p>
                    {b.paystack_reference && (
                      <p style={{ color: "#4b5563", fontSize: "0.75rem", fontFamily: "monospace" }}>Ref: {b.paystack_reference}</p>
                    )}
                  </div>

                  {/* Financial breakdown */}
                  <div style={{ flex: 1, minWidth: "150px", textAlign: "right" }}>
                    <p style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "1.125rem" }}>₦{(b.total_price || 0).toLocaleString()}</p>
                    <p style={{ color: "#9ca3af", fontSize: "0.75rem" }}>Deposit: ₦{(b.deposit_paid || 0).toLocaleString()}</p>
                    <p style={{ color: "#10b981", fontSize: "0.75rem" }}>BOOKT: ₦{(b.bookt_fee || 0).toLocaleString()}</p>
                    {b.promoter_commission > 0 && (
                      <p style={{ color: "#f59e0b", fontSize: "0.75rem" }}>PR: ₦{(b.promoter_commission || 0).toLocaleString()}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexShrink: 0, flexWrap: "wrap" }}>
                    {b.status !== "confirmed" && (
                      <button onClick={() => updateStatus(b.id, "confirmed")} style={{ background: "#10b981", color: "#fff", border: "none", borderRadius: "0.5rem", padding: "0.5rem 0.875rem", fontWeight: "bold", cursor: "pointer", fontSize: "0.8rem" }}>
                        Confirm
                      </button>
                    )}
                    {b.status === "confirmed" && (
                      <button onClick={() => updateStatus(b.id, "cancelled")} style={{ background: "transparent", color: "#ef4444", border: "1px solid rgba(239,68,68,0.4)", borderRadius: "0.5rem", padding: "0.5rem 0.875rem", fontWeight: "bold", cursor: "pointer", fontSize: "0.8rem" }}>
                        Cancel
                      </button>
                    )}
                    <Link href={`/admin/chat/${b.id}`} style={{ background: "transparent", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.4)", borderRadius: "0.5rem", padding: "0.5rem 0.875rem", fontWeight: "bold", fontSize: "0.8rem", textDecoration: "none" }}>
                      💬 Chat
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}
