"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

const formatNaira = (n: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  confirmed: { bg: "rgba(16,185,129,0.15)",  color: "#10b981",  label: "Confirmed" },
  pending:   { bg: "rgba(245,158,11,0.15)",   color: "#f59e0b",  label: "Pending" },
  cancelled: { bg: "rgba(239,68,68,0.15)",    color: "#ef4444",  label: "Cancelled" },
  completed: { bg: "rgba(99,102,241,0.15)",   color: "#818cf8",  label: "Attended" },
};

const DISPUTE_REASONS = [
  "No table assigned",
  "Poor service",
  "Overbooking",
  "Incorrect charge",
  "Other",
];

export default function CustomerBookings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);

  // Dispute form state
  const [openDisputeId, setOpenDisputeId] = useState<number | null>(null);
  const [disputeReason, setDisputeReason] = useState<Record<number, string>>({});
  const [disputeDetails, setDisputeDetails] = useState<Record<number, string>>({});
  const [submittingDispute, setSubmittingDispute] = useState<Record<number, boolean>>({});
  const [submittedDisputes, setSubmittedDisputes] = useState<Set<number>>(new Set());

  // Mark as completed state
  const [markingCompleted, setMarkingCompleted] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const stored = localStorage.getItem("bookt_customer");
    if (!stored) { router.push("/customer/login"); return; }
    const c = JSON.parse(stored);
    setCustomer(c);
    fetchBookings(c.email, c.phone);
  }, []);

  async function fetchBookings(email: string, phone: string) {
    const { data } = await supabase
      .from("bookings")
      .select(`
        id, booking_date, base_price, total_price, deposit_paid,
        status, settlement_status, paystack_reference, created_at,
        clubs (id, name, location),
        tables (name, capacity)
      `)
      .or(`guest_email.eq.${email},guest_phone.eq.${phone}`)
      .order("created_at", { ascending: false });

    if (data) setBookings(data);
    setLoading(false);
  }

  const handleLogout = () => {
    localStorage.removeItem("bookt_customer");
    router.push("/customer/login");
  };

  async function handleMarkCompleted(bookingId: number) {
    setMarkingCompleted((prev) => ({ ...prev, [bookingId]: true }));
    const { error } = await supabase
      .from("bookings")
      .update({ status: "completed" })
      .eq("id", bookingId);
    if (error) {
      setToast({ msg: "Failed to update booking. Please try again.", type: "error" });
    } else {
      setBookings((prev) => prev.map((b) => b.id === bookingId ? { ...b, status: "completed" } : b));
      setToast({ msg: "Booking marked as attended.", type: "success" });
    }
    setMarkingCompleted((prev) => ({ ...prev, [bookingId]: false }));
  }

  async function handleSubmitDispute(b: any) {
    const reason = disputeReason[b.id];
    if (!reason) {
      setToast({ msg: "Please select a reason.", type: "error" });
      return;
    }
    setSubmittingDispute((prev) => ({ ...prev, [b.id]: true }));
    const { error } = await supabase.from("disputes").insert({
      booking_id: b.id,
      guest_name: customer?.name || b.guest_name || "",
      guest_email: customer?.email || b.guest_email || "",
      reason,
      details: disputeDetails[b.id] || "",
    });
    if (error) {
      setToast({ msg: "Failed to submit dispute. Please try again.", type: "error" });
    } else {
      setToast({ msg: "Dispute submitted. We'll review it shortly.", type: "success" });
      setSubmittedDisputes((prev) => new Set(prev).add(b.id));
      setOpenDisputeId(null);
    }
    setSubmittingDispute((prev) => ({ ...prev, [b.id]: false }));
  }

  if (loading) return <LoadingSpinner />;

  const totalSpent = bookings.filter(b => b.status === "confirmed" || b.status === "completed").reduce((s, b) => s + (b.deposit_paid || 0), 0);
  const upcomingBookings = bookings.filter(b => b.status === "confirmed" && new Date(b.booking_date) >= new Date());

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/" style={{ fontSize: "1.75rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none", letterSpacing: "0.2em" }}>BOOKT</Link>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <span style={{ color: "#9ca3af", fontSize: "0.875rem" }}>Hi, {customer?.name?.split(" ")[0]}</span>
            <button onClick={handleLogout} style={{ background: "transparent", color: "#9ca3af", border: "1px solid rgba(212,175,55,0.3)", padding: "0.4rem 1rem", borderRadius: "9999px", cursor: "pointer", fontSize: "0.8rem" }}>Sign Out</button>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.25rem" }}>My Bookings</h1>
          <p style={{ color: "#9ca3af" }}>{customer?.email || customer?.phone}</p>
        </div>

        {/* Summary cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2.5rem" }}>
          {[
            { label: "Total Bookings", value: bookings.length, color: "#D4AF37" },
            { label: "Upcoming", value: upcomingBookings.length, color: "#10b981" },
            { label: "Total Deposited", value: formatNaira(totalSpent), color: "#D4AF37" },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.5rem", textAlign: "center" }}>
              <p style={{ color: s.color, fontSize: "1.5rem", fontWeight: "bold" }}>{s.value}</p>
              <p style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: "0.25rem" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Bookings list */}
        {bookings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", background: "rgba(17,24,39,0.5)", borderRadius: "1rem", border: "1px solid rgba(212,175,55,0.1)" }}>
            <p style={{ color: "#9ca3af", fontSize: "1.125rem", marginBottom: "1.5rem" }}>No bookings yet</p>
            <Link href="/" style={{ background: "#D4AF37", color: "#000", padding: "0.875rem 2rem", borderRadius: "0.75rem", textDecoration: "none", fontWeight: "bold" }}>
              Book a VIP Table
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {bookings.map((b) => {
              const st = STATUS_STYLE[b.status] || STATUS_STYLE.pending;
              const bookingDate = new Date(b.booking_date);
              const isPast = bookingDate < new Date();
              const balanceDue = (b.total_price || 0) - (b.deposit_paid || 0);
              const clubId = (b.clubs as any)?.id;
              const isDisputeOpen = openDisputeId === b.id;
              const alreadyDisputed = submittedDisputes.has(b.id);

              return (
                <div key={b.id}>
                  {/* Booking card */}
                  <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "1rem", overflow: "hidden" }}>
                    {/* Top bar */}
                    <div style={{ background: isPast ? "rgba(31,41,55,0.5)" : "rgba(212,175,55,0.05)", borderBottom: "1px solid rgba(212,175,55,0.1)", padding: "1rem 1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
                        <span style={{ background: st.bg, color: st.color, padding: "0.25rem 0.75rem", borderRadius: "9999px", fontSize: "0.75rem", fontWeight: "bold" }}>{st.label}</span>
                        {isPast && <span style={{ color: "#6b7280", fontSize: "0.75rem" }}>Past event</span>}
                      </div>
                      <span style={{ color: "#6b7280", fontSize: "0.75rem", fontFamily: "monospace" }}>Ref: {b.paystack_reference?.slice(-10)}</span>
                    </div>

                    {/* Body */}
                    <div style={{ padding: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
                      <div style={{ flex: 1, minWidth: "200px" }}>
                        <h3 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#fff", marginBottom: "0.4rem" }}>
                          {(b.clubs as any)?.name || "Unknown Club"}
                        </h3>
                        <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.25rem" }}>
                          {(b.tables as any)?.name} &nbsp;•&nbsp; {(b.clubs as any)?.location}
                        </p>
                        <p style={{ color: "#D4AF37", fontSize: "0.9rem", fontWeight: "500" }}>
                          {bookingDate.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                        </p>
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <p style={{ color: "#9ca3af", fontSize: "0.75rem", marginBottom: "0.2rem" }}>Deposit Paid</p>
                        <p style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "1.25rem" }}>{formatNaira(b.deposit_paid || 0)}</p>
                        {b.status === "confirmed" && balanceDue > 0 && (
                          <p style={{ color: "#f59e0b", fontSize: "0.8rem", marginTop: "0.25rem" }}>
                            Balance at venue: {formatNaira(balanceDue)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Upcoming confirmed booking — reference + bottle order */}
                    {b.status === "confirmed" && !isPast && (
                      <>
                        <div style={{ margin: "0 1.5rem 0.75rem", background: "rgba(212,175,55,0.08)", border: "1px dashed rgba(212,175,55,0.4)", borderRadius: "0.75rem", padding: "0.875rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <p style={{ color: "#9ca3af", fontSize: "0.8rem" }}>Show this at the venue</p>
                          <p style={{ color: "#D4AF37", fontFamily: "monospace", fontWeight: "bold", fontSize: "0.9rem" }}>{b.paystack_reference}</p>
                        </div>
                        <div style={{ margin: "0 1.5rem 0.75rem" }}>
                          <Link href={`/booking/bottles?ref=${b.paystack_reference}`} style={{ display: "block", background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.3)", color: "#D4AF37", padding: "0.75rem 1.25rem", borderRadius: "0.75rem", textDecoration: "none", fontWeight: "bold", fontSize: "0.875rem", textAlign: "center" }}>
                            🍾 Add Bottle Order
                          </Link>
                        </div>
                      </>
                    )}

                    {/* Action buttons row */}
                    {(() => {
                      const showChat = b.status === "confirmed";
                      const showMarkCompleted = b.status === "confirmed" && isPast;
                      const showRebook = isPast && (b.status === "confirmed" || b.status === "completed");
                      const showDispute = b.status === "confirmed" && isPast;

                      if (!showChat && !showMarkCompleted && !showRebook && !showDispute) return null;

                      return (
                        <div style={{ margin: "0 1.5rem 1.5rem", display: "flex", gap: "0.625rem", flexWrap: "wrap" }}>
                          {/* Chat button */}
                          {showChat && (
                            <Link
                              href={`/booking/chat?ref=${b.paystack_reference}`}
                              style={{
                                flex: "1 1 auto",
                                minWidth: "120px",
                                display: "block",
                                background: "rgba(99,102,241,0.1)",
                                border: "1px solid rgba(99,102,241,0.3)",
                                color: "#818cf8",
                                padding: "0.625rem 1rem",
                                borderRadius: "0.75rem",
                                textDecoration: "none",
                                fontWeight: "bold",
                                fontSize: "0.8rem",
                                textAlign: "center",
                              }}
                            >
                              💬 Message Venue
                            </Link>
                          )}

                          {/* Mark as Attended */}
                          {showMarkCompleted && (
                            <button
                              onClick={() => handleMarkCompleted(b.id)}
                              disabled={markingCompleted[b.id]}
                              style={{
                                flex: "1 1 auto",
                                minWidth: "120px",
                                background: "rgba(16,185,129,0.1)",
                                border: "1px solid rgba(16,185,129,0.3)",
                                color: "#10b981",
                                padding: "0.625rem 1rem",
                                borderRadius: "0.75rem",
                                cursor: markingCompleted[b.id] ? "not-allowed" : "pointer",
                                fontWeight: "bold",
                                fontSize: "0.8rem",
                                opacity: markingCompleted[b.id] ? 0.6 : 1,
                                transition: "opacity 0.2s",
                              }}
                            >
                              {markingCompleted[b.id] ? "Updating..." : "✓ Mark as Attended"}
                            </button>
                          )}

                          {/* Rebook */}
                          {showRebook && clubId && (
                            <Link
                              href={`/club/${clubId}`}
                              style={{
                                flex: "1 1 auto",
                                minWidth: "120px",
                                display: "block",
                                background: "rgba(212,175,55,0.1)",
                                border: "1px solid rgba(212,175,55,0.3)",
                                color: "#D4AF37",
                                padding: "0.625rem 1rem",
                                borderRadius: "0.75rem",
                                textDecoration: "none",
                                fontWeight: "bold",
                                fontSize: "0.8rem",
                                textAlign: "center",
                              }}
                            >
                              ↩ Rebook
                            </Link>
                          )}

                          {/* Dispute */}
                          {showDispute && (
                            <button
                              onClick={() => {
                                if (alreadyDisputed) return;
                                setOpenDisputeId(isDisputeOpen ? null : b.id);
                              }}
                              disabled={alreadyDisputed}
                              style={{
                                flex: "1 1 auto",
                                minWidth: "120px",
                                background: alreadyDisputed ? "rgba(239,68,68,0.05)" : "rgba(239,68,68,0.08)",
                                border: "1px solid rgba(239,68,68,0.25)",
                                color: alreadyDisputed ? "#6b7280" : "#f87171",
                                padding: "0.625rem 1rem",
                                borderRadius: "0.75rem",
                                cursor: alreadyDisputed ? "not-allowed" : "pointer",
                                fontWeight: "bold",
                                fontSize: "0.8rem",
                              }}
                            >
                              {alreadyDisputed ? "Dispute Submitted" : (isDisputeOpen ? "✕ Cancel" : "⚑ Raise Dispute")}
                            </button>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Inline dispute form */}
                  {isDisputeOpen && !alreadyDisputed && (
                    <div style={{ background: "rgba(17,24,39,0.95)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "0 0 1rem 1rem", borderTop: "none", padding: "1.25rem 1.5rem", marginTop: "-0.5rem" }}>
                      <h4 style={{ color: "#f87171", fontWeight: "bold", fontSize: "0.9rem", marginBottom: "1rem" }}>Raise a Dispute</h4>

                      {/* Reason select */}
                      <div style={{ marginBottom: "0.875rem" }}>
                        <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Reason *</label>
                        <select
                          value={disputeReason[b.id] || ""}
                          onChange={(e) => setDisputeReason((prev) => ({ ...prev, [b.id]: e.target.value }))}
                          style={{
                            width: "100%",
                            background: "rgba(0,0,0,0.5)",
                            border: "1px solid rgba(255,255,255,0.15)",
                            borderRadius: "0.5rem",
                            color: disputeReason[b.id] ? "#fff" : "#6b7280",
                            padding: "0.625rem 0.875rem",
                            fontSize: "0.875rem",
                            outline: "none",
                            boxSizing: "border-box",
                          }}
                        >
                          <option value="" disabled>Select a reason...</option>
                          {DISPUTE_REASONS.map((r) => (
                            <option key={r} value={r} style={{ background: "#111", color: "#fff" }}>{r}</option>
                          ))}
                        </select>
                      </div>

                      {/* Details textarea */}
                      <div style={{ marginBottom: "1rem" }}>
                        <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Details (optional)</label>
                        <textarea
                          value={disputeDetails[b.id] || ""}
                          onChange={(e) => setDisputeDetails((prev) => ({ ...prev, [b.id]: e.target.value }))}
                          rows={3}
                          placeholder="Describe what happened..."
                          style={{
                            width: "100%",
                            background: "rgba(0,0,0,0.5)",
                            border: "1px solid rgba(255,255,255,0.15)",
                            borderRadius: "0.5rem",
                            color: "#fff",
                            padding: "0.625rem 0.875rem",
                            fontSize: "0.875rem",
                            resize: "vertical",
                            outline: "none",
                            fontFamily: "inherit",
                            boxSizing: "border-box",
                          }}
                        />
                      </div>

                      {/* Submit */}
                      <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                        <button
                          onClick={() => setOpenDisputeId(null)}
                          style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "#9ca3af", padding: "0.5rem 1.25rem", borderRadius: "0.5rem", cursor: "pointer", fontSize: "0.8rem" }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSubmitDispute(b)}
                          disabled={submittingDispute[b.id] || !disputeReason[b.id]}
                          style={{
                            background: submittingDispute[b.id] || !disputeReason[b.id] ? "rgba(239,68,68,0.2)" : "rgba(239,68,68,0.15)",
                            border: "1px solid rgba(239,68,68,0.4)",
                            color: submittingDispute[b.id] || !disputeReason[b.id] ? "#6b7280" : "#f87171",
                            padding: "0.5rem 1.25rem",
                            borderRadius: "0.5rem",
                            cursor: submittingDispute[b.id] || !disputeReason[b.id] ? "not-allowed" : "pointer",
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                          }}
                        >
                          {submittingDispute[b.id] ? "Submitting..." : "Submit Dispute"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Book another */}
        <div style={{ textAlign: "center", marginTop: "3rem" }}>
          <Link href="/" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.3)", color: "#D4AF37", padding: "1rem 2.5rem", borderRadius: "0.75rem", textDecoration: "none", fontWeight: "bold", fontSize: "1rem" }}>
            + Book Another Table
          </Link>
        </div>
      </div>
    </main>
  );
}
