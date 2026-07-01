"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

export default function PromoterSettlements() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [promoterId, setPromoterId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [settlingBooking, setSettlingBooking] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("bookt_promoter");
    if (!stored) {
      router.push("/promoter/login");
      return;
    }
    const pr = JSON.parse(stored);
    setPromoterId(pr.id);
    fetchBookings(pr.id);
  }, []);

  async function fetchBookings(uid?: string) {
    const id = uid || promoterId;
    if (!id) return;

    const { data } = await supabase
      .from("bookings")
      .select(`
        id,
        booking_date,
        base_price,
        promoter_commission,
        settlement_status,
        settled_at,
        clubs (name, location)
      `)
      .eq("promoter_id", id)
      .order("booking_date", { ascending: false });

    if (data) setBookings(data);
    setLoading(false);
  }

  async function markAsSettled(bookingId: number) {
    if (!confirm("Mark this booking as settled with the club?")) return;

    setSettlingBooking(bookingId.toString());

    const { error } = await supabase
      .from("bookings")
      .update({
        settlement_status: "settled",
        settled_at: new Date().toISOString(),
      })
      .eq("id", bookingId);

    if (error) {
      setToast({ msg: "Error: " + error.message, type: "error" });
    } else {
      setToast({ msg: "Booking marked as settled!", type: "success" });
      fetchBookings(promoterId || undefined);
    }

    setSettlingBooking(null);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/promoter/dashboard" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>Back to Dashboard</Link>
          <Link href="/" style={{ color: "#D4AF37", textDecoration: "none" }}>View Site</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ marginBottom: "3rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>Settlement Tracking</h1>
          <p style={{ color: "#9ca3af" }}>Track and confirm settlements with clubs</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
          <div style={{ background: "rgba(245,158,11,0.1)", border: "2px solid #f59e0b", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Pending Settlements</p>
            <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#f59e0b" }}>
              {bookings.filter(b => b.settlement_status === "pending").length}
            </p>
          </div>
          <div style={{ background: "rgba(16,185,129,0.1)", border: "2px solid #10b981", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Completed</p>
            <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#10b981" }}>
              {bookings.filter(b => b.settlement_status === "settled").length}
            </p>
          </div>
        </div>

        <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "1.5rem" }}>Your Bookings</h2>
          
          {bookings.length === 0 ? (
            <p style={{ color: "#9ca3af", textAlign: "center", padding: "3rem" }}>No bookings yet</p>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {bookings.map((booking) => (
                <div key={booking.id} style={{ 
                  background: "rgba(31,41,55,0.8)", 
                  border: "2px solid " + (booking.settlement_status === "settled" ? "#10b981" : "#f59e0b"), 
                  borderRadius: "1rem", 
                  padding: "1.5rem" 
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#fff", marginBottom: "0.5rem" }}>
                        {booking.clubs?.name || "Unknown Club"}
                      </h3>
                      <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.25rem" }}>
                        Date: {new Date(booking.booking_date).toLocaleDateString()}
                      </p>
                      <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>
                        Commission: N{booking.promoter_commission?.toLocaleString() || 0}
                      </p>
                    </div>
                    
                    <div style={{ textAlign: "right" }}>
                      {booking.settlement_status === "settled" ? (
                        <div>
                          <p style={{ color: "#10b981", fontWeight: "bold", fontSize: "1.125rem", marginBottom: "0.5rem" }}>
                            Settled
                          </p>
                          <p style={{ color: "#9ca3af", fontSize: "0.75rem" }}>
                            {new Date(booking.settled_at).toLocaleDateString()}
                          </p>
                        </div>
                      ) : (
                        <button
                          onClick={() => markAsSettled(booking.id)}
                          disabled={settlingBooking === booking.id.toString()}
                          style={{
                            background: settlingBooking === booking.id.toString() ? "#374151" : "#10b981",
                            color: "#fff",
                            border: "none",
                            borderRadius: "0.75rem",
                            padding: "1rem 2rem",
                            fontWeight: "bold",
                            cursor: settlingBooking === booking.id.toString() ? "not-allowed" : "pointer",
                            transition: "all 0.3s"
                          }}
                        >
                          {settlingBooking === booking.id.toString() ? "Processing..." : "Mark as Settled"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ 
          marginTop: "2rem", 
          padding: "1.5rem", 
          background: "rgba(212,175,55,0.1)", 
          border: "1px solid rgba(212,175,55,0.3)", 
          borderRadius: "1rem" 
        }}>
          <h3 style={{ color: "#D4AF37", fontSize: "1.125rem", marginBottom: "0.75rem" }}>How Settlement Works</h3>
          <ol style={{ color: "#9ca3af", lineHeight: 2, paddingLeft: "1.5rem" }}>
            <li>BOOKT collects payment from client and instantly credits your wallet</li>
            <li>You attend the event and coordinate with the club</li>
            <li>After the event, settle the agreed amount with the club directly</li>
            <li>Click Mark as Settled to confirm completion</li>
            <li>This helps BOOKT track your performance and maintain transparency</li>
          </ol>
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}