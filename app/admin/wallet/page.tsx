"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function AdminWallet() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    booktEarnings: 0,
    pendingSettlements: 0,
    completedSettlements: 0,
    totalBookings: 0,
  });
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    fetchWalletData();
  }, []);

  async function fetchWalletData() {
    const { data: bookingsData } = await supabase
      .from("bookings")
      .select(`
        id,
        base_price,
        platform_fee,
        bookt_fee,
        promoter_commission,
        commission_total,
        total_price,
        deposit_paid,
        settlement_status,
        created_at,
        clubs (name),
        users (full_name)
      `)
      .order("created_at", { ascending: false });

    if (bookingsData) {
      setBookings(bookingsData);

      const totalRevenue = bookingsData.reduce((sum, b) => sum + (b.total_price || 0), 0);
      const booktEarnings = bookingsData.reduce((sum, b) => sum + (b.bookt_fee || 0), 0);
      const pendingSettlements = bookingsData.filter(b => b.settlement_status === "pending").length;
      const completedSettlements = bookingsData.filter(b => b.settlement_status === "settled").length;

      setStats({
        totalRevenue,
        booktEarnings,
        pendingSettlements,
        completedSettlements,
        totalBookings: bookingsData.length,
      });
    }

    setLoading(false);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/admin" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>Back to Admin</Link>
          <Link href="/" style={{ color: "#D4AF37", textDecoration: "none" }}>View Site</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ marginBottom: "3rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>Wallet and Earnings</h1>
          <p style={{ color: "#9ca3af" }}>Track BOOKT revenue and settlements</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
          <div style={{ background: "rgba(212,175,55,0.1)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Total Revenue</p>
            <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#D4AF37" }}>N{stats.totalRevenue.toLocaleString()}</p>
          </div>
          <div style={{ background: "rgba(16,185,129,0.1)", border: "2px solid #10b981", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>BOOKT Earnings (10%)</p>
            <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#10b981" }}>N{stats.booktEarnings.toLocaleString()}</p>
          </div>
          <div style={{ background: "rgba(245,158,11,0.1)", border: "2px solid #f59e0b", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Pending Settlements</p>
            <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#f59e0b" }}>{stats.pendingSettlements}</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Total Bookings</p>
            <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#fff" }}>{stats.totalBookings}</p>
          </div>
        </div>

        <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "1.5rem" }}>Recent Bookings</h2>
          
          {bookings.length === 0 ? (
            <p style={{ color: "#9ca3af", textAlign: "center", padding: "3rem" }}>No bookings yet</p>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {bookings.slice(0, 10).map((booking) => (
                <div key={booking.id} style={{ background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ color: "#fff", fontWeight: "bold", marginBottom: "0.25rem" }}>
                        {booking.clubs?.name || "Unknown Club"}
                      </p>
                      <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>
                        {booking.users?.full_name || "Guest"} - {new Date(booking.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ color: "#10b981", fontWeight: "bold", fontSize: "1.125rem" }}>N{booking.total_price?.toLocaleString()}</p>
                      <p style={{ color: "#D4AF37", fontSize: "0.875rem" }}>BOOKT: N{booking.bookt_fee?.toLocaleString()}</p>
                      <span style={{ 
                        display: "inline-block",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "9999px",
                        fontSize: "0.75rem",
                        fontWeight: "bold",
                        background: booking.settlement_status === "settled" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)",
                        color: booking.settlement_status === "settled" ? "#10b981" : "#f59e0b",
                        marginTop: "0.5rem"
                      }}>
                        {booking.settlement_status === "settled" ? "Settled" : "Pending"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}