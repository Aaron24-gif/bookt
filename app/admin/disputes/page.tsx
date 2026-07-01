"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Toast from "@/components/ui/Toast";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

type DisputeStatus = "open" | "in_review" | "resolved";
type FilterStatus = "all" | DisputeStatus;

const STATUS_BADGE: Record<DisputeStatus, { bg: string; color: string; label: string }> = {
  open:      { bg: "rgba(239,68,68,0.15)",   color: "#ef4444", label: "Open" },
  in_review: { bg: "rgba(245,158,11,0.15)",  color: "#f59e0b", label: "In Review" },
  resolved:  { bg: "rgba(16,185,129,0.15)",  color: "#10b981", label: "Resolved" },
};

export default function AdminDisputesPage() {
  const [loading, setLoading] = useState(true);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});
  const [savingNotes, setSavingNotes] = useState<Record<number, boolean>>({});
  const [updatingStatus, setUpdatingStatus] = useState<Record<number, boolean>>({});
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    fetchDisputes();
  }, []);

  async function fetchDisputes() {
    const { data, error } = await supabase
      .from("disputes")
      .select(`
        id, reason, details, status, admin_notes, created_at,
        guest_name, guest_email,
        bookings (
          id, guest_name, guest_email, paystack_reference,
          clubs (name)
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setToast({ msg: "Failed to load disputes.", type: "error" });
    } else if (data) {
      setDisputes(data);
      const notes: Record<number, string> = {};
      data.forEach((d: any) => { notes[d.id] = d.admin_notes || ""; });
      setAdminNotes(notes);
    }
    setLoading(false);
  }

  async function updateStatus(disputeId: number, newStatus: DisputeStatus) {
    setUpdatingStatus((prev) => ({ ...prev, [disputeId]: true }));
    const { error } = await supabase
      .from("disputes")
      .update({ status: newStatus })
      .eq("id", disputeId);
    if (error) {
      setToast({ msg: "Failed to update status.", type: "error" });
    } else {
      setDisputes((prev) => prev.map((d) => d.id === disputeId ? { ...d, status: newStatus } : d));
      setToast({ msg: `Dispute marked as ${STATUS_BADGE[newStatus].label}.`, type: "success" });
    }
    setUpdatingStatus((prev) => ({ ...prev, [disputeId]: false }));
  }

  async function saveNotes(disputeId: number) {
    setSavingNotes((prev) => ({ ...prev, [disputeId]: true }));
    const { error } = await supabase
      .from("disputes")
      .update({ admin_notes: adminNotes[disputeId] || "" })
      .eq("id", disputeId);
    if (error) {
      setToast({ msg: "Failed to save notes.", type: "error" });
    } else {
      setDisputes((prev) => prev.map((d) => d.id === disputeId ? { ...d, admin_notes: adminNotes[disputeId] } : d));
      setToast({ msg: "Notes saved.", type: "success" });
    }
    setSavingNotes((prev) => ({ ...prev, [disputeId]: false }));
  }

  const filtered = filter === "all" ? disputes : disputes.filter((d) => d.status === filter);

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/admin" style={{ color: "#9ca3af", textDecoration: "none", fontSize: "0.875rem" }}>
            ← Admin
          </Link>
          <span style={{ color: "rgba(212,175,55,0.4)" }}>|</span>
          <span style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "1.1rem" }}>Disputes</span>
        </div>
      </nav>

      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.25rem" }}>Disputes</h1>
            <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{filtered.length} dispute{filtered.length !== 1 ? "s" : ""} shown</p>
          </div>

          {/* Filter tabs */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {(["all", "open", "in_review", "resolved"] as FilterStatus[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  background: filter === f ? "rgba(212,175,55,0.2)" : "transparent",
                  border: filter === f ? "1px solid rgba(212,175,55,0.5)" : "1px solid rgba(255,255,255,0.1)",
                  color: filter === f ? "#D4AF37" : "#9ca3af",
                  padding: "0.35rem 0.875rem",
                  borderRadius: "9999px",
                  cursor: "pointer",
                  fontSize: "0.8rem",
                  fontWeight: filter === f ? "bold" : "normal",
                  transition: "all 0.2s",
                  textTransform: "capitalize",
                }}
              >
                {f === "in_review" ? "In Review" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Disputes list */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", background: "rgba(17,24,39,0.5)", borderRadius: "1rem", border: "1px solid rgba(212,175,55,0.1)" }}>
            <p style={{ color: "#9ca3af" }}>No disputes found.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {filtered.map((dispute) => {
              const st = STATUS_BADGE[dispute.status as DisputeStatus] || STATUS_BADGE.open;
              const bk = dispute.bookings as any;
              const clubName = bk?.clubs?.name || "Unknown Club";
              const guestName = dispute.guest_name || bk?.guest_name || "Unknown";
              const guestEmail = dispute.guest_email || bk?.guest_email || "";
              const paystackRef = bk?.paystack_reference || "";
              const createdDate = new Date(dispute.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

              return (
                <div key={dispute.id} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "1rem", overflow: "hidden" }}>
                  {/* Top bar */}
                  <div style={{ background: "rgba(31,41,55,0.5)", borderBottom: "1px solid rgba(212,175,55,0.1)", padding: "0.875rem 1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
                      <span style={{ background: st.bg, color: st.color, padding: "0.25rem 0.75rem", borderRadius: "9999px", fontSize: "0.75rem", fontWeight: "bold" }}>{st.label}</span>
                      <span style={{ color: "#9ca3af", fontWeight: "bold", fontSize: "0.9rem" }}>{guestName}</span>
                      {guestEmail && <span style={{ color: "#6b7280", fontSize: "0.8rem" }}>{guestEmail}</span>}
                    </div>
                    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                      <span style={{ color: "#D4AF37", fontSize: "0.8rem" }}>{clubName}</span>
                      <span style={{ color: "#6b7280", fontSize: "0.75rem" }}>{createdDate}</span>
                    </div>
                  </div>

                  {/* Body */}
                  <div style={{ padding: "1.25rem 1.5rem" }}>
                    {/* Reason + details */}
                    <p style={{ fontWeight: "bold", color: "#fff", marginBottom: "0.4rem", fontSize: "0.95rem" }}>{dispute.reason}</p>
                    {dispute.details && (
                      <p style={{ color: "#9ca3af", fontSize: "0.875rem", lineHeight: "1.5", marginBottom: "1rem" }}>{dispute.details}</p>
                    )}

                    {paystackRef && (
                      <p style={{ color: "#6b7280", fontSize: "0.75rem", fontFamily: "monospace", marginBottom: "1rem" }}>Ref: {paystackRef}</p>
                    )}

                    {/* Admin notes */}
                    <div style={{ marginBottom: "1rem" }}>
                      <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Admin Notes</label>
                      <textarea
                        value={adminNotes[dispute.id] || ""}
                        onChange={(e) => setAdminNotes((prev) => ({ ...prev, [dispute.id]: e.target.value }))}
                        rows={2}
                        placeholder="Add internal notes..."
                        style={{
                          width: "100%",
                          background: "rgba(0,0,0,0.4)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "0.5rem",
                          color: "#fff",
                          padding: "0.625rem 0.875rem",
                          fontSize: "0.85rem",
                          resize: "vertical",
                          outline: "none",
                          fontFamily: "inherit",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                      {/* Save notes button */}
                      <button
                        onClick={() => saveNotes(dispute.id)}
                        disabled={savingNotes[dispute.id]}
                        style={{
                          background: "rgba(212,175,55,0.1)",
                          border: "1px solid rgba(212,175,55,0.3)",
                          color: "#D4AF37",
                          padding: "0.5rem 1rem",
                          borderRadius: "0.5rem",
                          cursor: savingNotes[dispute.id] ? "not-allowed" : "pointer",
                          fontSize: "0.8rem",
                          fontWeight: "bold",
                          opacity: savingNotes[dispute.id] ? 0.6 : 1,
                        }}
                      >
                        {savingNotes[dispute.id] ? "Saving..." : "Save Notes"}
                      </button>

                      {/* Mark In Review */}
                      {dispute.status === "open" && (
                        <button
                          onClick={() => updateStatus(dispute.id, "in_review")}
                          disabled={updatingStatus[dispute.id]}
                          style={{
                            background: "rgba(245,158,11,0.1)",
                            border: "1px solid rgba(245,158,11,0.35)",
                            color: "#f59e0b",
                            padding: "0.5rem 1rem",
                            borderRadius: "0.5rem",
                            cursor: updatingStatus[dispute.id] ? "not-allowed" : "pointer",
                            fontSize: "0.8rem",
                            fontWeight: "bold",
                            opacity: updatingStatus[dispute.id] ? 0.6 : 1,
                          }}
                        >
                          {updatingStatus[dispute.id] ? "Updating..." : "Mark In Review"}
                        </button>
                      )}

                      {/* Mark Resolved */}
                      {(dispute.status === "open" || dispute.status === "in_review") && (
                        <button
                          onClick={() => updateStatus(dispute.id, "resolved")}
                          disabled={updatingStatus[dispute.id]}
                          style={{
                            background: "rgba(16,185,129,0.1)",
                            border: "1px solid rgba(16,185,129,0.35)",
                            color: "#10b981",
                            padding: "0.5rem 1rem",
                            borderRadius: "0.5rem",
                            cursor: updatingStatus[dispute.id] ? "not-allowed" : "pointer",
                            fontSize: "0.8rem",
                            fontWeight: "bold",
                            opacity: updatingStatus[dispute.id] ? 0.6 : 1,
                          }}
                        >
                          {updatingStatus[dispute.id] ? "Updating..." : "Mark Resolved"}
                        </button>
                      )}

                      {/* Chat link */}
                      {bk?.id && (
                        <Link
                          href={`/admin/chat/${bk.id}`}
                          style={{
                            background: "rgba(99,102,241,0.1)",
                            border: "1px solid rgba(99,102,241,0.35)",
                            color: "#818cf8",
                            padding: "0.5rem 1rem",
                            borderRadius: "0.5rem",
                            fontSize: "0.8rem",
                            fontWeight: "bold",
                            textDecoration: "none",
                            display: "inline-block",
                          }}
                        >
                          💬 Chat with Guest
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
