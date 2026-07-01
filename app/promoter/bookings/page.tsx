"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function PromoterBookings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState<"all" | "confirmed" | "pending">("all");
  const [totalCommission, setTotalCommission] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem("bookt_promoter");
    if (!stored) { router.push("/promoter/login"); return; }
    const pr = JSON.parse(stored);
    fetchBookings(pr.id);
  }, []);

  async function fetchBookings(promoterId: string) {
    const { data } = await supabase
      .from("bookings")
      .select(`
        id, booking_date, base_price, promoter_commission,
        settlement_status, status, guest_name, created_at,
        clubs (name, location)
      `)
      .eq("promoter_id", promoterId)
      .order("created_at", { ascending: false });

    if (data) {
      setBookings(data);
      setTotalCommission(data.reduce((sum, b) => sum + (b.promoter_commission || 0), 0));
    }
    setLoading(false);
  }

  const filtered = filter === "all" ? bookings : bookings.filter(b => b.status === filter);

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/promoter/dashboard" style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>← Dashboard</Link>
          <Link href="/" style={{ color: "#D4AF37", textDecoration: "none", fontSize: "0.9rem" }}>View Site</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>My Bookings</h1>
          <p style={{ color: "#9ca3af" }}>{bookings.length} total bookings • ₦{totalCommission.toLocaleString()} earned</p>
        </div>

        {/* Summary cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "All Bookings", value: bookings.length, color: "#D4AF37" },
            { label: "Confirmed", value: bookings.filter(b => b.status === "confirmed").length, color: "#10b981" },
            { label: "Pending", value: bookings.filter(b => b.status !== "confirmed").length, color: "#f59e0b" },
            { label: "Total Earned", value: "₦" + totalCommission.toLocaleString(), color: "#D4AF37" },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.25rem", textAlign: "center" }}>
              <p style={{ color: s.color, fontSize: "1.5rem", fontWeight: "bold" }}>{s.value}</p>
              <p style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: "0.25rem" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
          {(["all", "confirmed", "pending"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: "0.5rem 1.25rem", borderRadius: "9999px", border: "1px solid rgba(212,175,55,0.3)", background: filter === f ? "#D4AF37" : "transparent", color: filter === f ? "#000" : "#9ca3af", fontWeight: "bold", cursor: "pointer", fontSize: "0.875rem", textTransform: "capitalize" }}>
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Bookings list */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#6b7280", background: "rgba(17,24,39,0.5)", borderRadius: "1rem", border: "1px solid rgba(212,175,55,0.15)" }}>
            <p style={{ fontSize: "1.125rem", marginBottom: "0.5rem" }}>No bookings yet</p>
            <p style={{ fontSize: "0.875rem" }}>Share your referral link to get clients booking!</p>
            <Link href="/promoter/link" style={{ display: "inline-block", marginTop: "1.5rem", background: "#D4AF37", color: "#000", padding: "0.75rem 2rem", borderRadius: "0.75rem", textDecoration: "none", fontWeight: "bold" }}>Get My Link</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {filtered.map((b) => (
              <div key={b.id} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "1rem", padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
                  <div style={{ flex: 1, minWidth: "200px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                      <h3 style={{ fontSize: "1.125rem", fontWeight: "bold", color: "#fff" }}>{(b.clubs as any)?.name || "Unknown Club"}</h3>
                      <span style={{ fontSize: "0.75rem", padding: "0.2rem 0.6rem", borderRadius: "9999px", background: b.status === "confirmed" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)", color: b.status === "confirmed" ? "#10b981" : "#f59e0b", fontWeight: "bold" }}>
                        {b.status === "confirmed" ? "Confirmed" : "Pending"}
                      </span>
                    </div>
                    <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.25rem" }}>
                      Guest: {b.guest_name || "N/A"} &nbsp;•&nbsp; {(b.clubs as any)?.location || ""}
                    </p>
                    <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>
                      Date: {new Date(b.booking_date).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "1.25rem" }}>+₦{(b.promoter_commission || 0).toLocaleString()}</p>
                    <p style={{ color: "#6b7280", fontSize: "0.75rem" }}>Table: ₦{(b.base_price || 0).toLocaleString()}</p>
                    <p style={{ color: b.settlement_status === "settled" ? "#10b981" : "#f59e0b", fontSize: "0.75rem", marginTop: "0.25rem" }}>
                      {b.settlement_status === "settled" ? "Settled" : "Pending Settlement"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
