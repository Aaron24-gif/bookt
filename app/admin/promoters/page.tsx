"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

export default function AdminPromoters() {
  const [loading, setLoading] = useState(true);
  const [promoters, setPromoters] = useState<any[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [editingPromoter, setEditingPromoter] = useState<any>(null);
  const [newTier, setNewTier] = useState(1);

  useEffect(() => {
    fetchPromoters();
  }, []);

  async function fetchPromoters() {
    const { data } = await supabase
      .from("users")
      .select("id, full_name, email, phone, promoter_tier, wallet_balance, total_earnings")
      .eq("role", "promoter")
      .order("promoter_tier", { ascending: true });

    if (data) setPromoters(data);
    setLoading(false);
  }

  async function updatePromoterTier(promoterId: string, tier: number) {
    const { error } = await supabase
      .from("users")
      .update({ promoter_tier: tier })
      .eq("id", promoterId);

    if (error) {
      setToast({ msg: "Error updating tier: " + error.message, type: "error" });
    } else {
      setToast({ msg: "Promoter updated to Tier " + tier + " (" + (tier * 10) + "% commission)", type: "success" });
      fetchPromoters();
      setEditingPromoter(null);
    }
  }

  function getTierLabel(tier: number) {
    const labels: { [key: number]: string } = {
      1: "Tier 1 (10%)",
      2: "Tier 2 (15%)",
      3: "Tier 3 (20%)",
    };
    return labels[tier] || "Unknown";
  }

  function getTierColor(tier: number) {
    const colors: { [key: number]: string } = {
      1: "#9ca3af",
      2: "#D4AF37",
      3: "#10b981",
    };
    return colors[tier] || "#9ca3af";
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
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>Promoter Management</h1>
          <p style={{ color: "#9ca3af" }}>Manage promoter tiers and commission rates</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
          {[
            { tier: 1, label: "Tier 1", rate: "10%", desc: "Sub-PR / New Promoters", color: "#9ca3af" },
            { tier: 2, label: "Tier 2", rate: "15%", desc: "Mid-Level Promoters", color: "#D4AF37" },
            { tier: 3, label: "Tier 3", rate: "20%", desc: "Top Performers", color: "#10b981" },
          ].map((t) => (
            <div key={t.tier} style={{ background: "rgba(17,24,39,0.8)", border: "2px solid " + t.color, borderRadius: "1rem", padding: "1.5rem", textAlign: "center" }}>
              <p style={{ color: t.color, fontSize: "1.25rem", fontWeight: "bold", marginBottom: "0.5rem" }}>{t.label}</p>
              <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#fff", marginBottom: "0.5rem" }}>{t.rate}</p>
              <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{t.desc}</p>
            </div>
          ))}
        </div>

        <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "1.5rem" }}>All Promoters ({promoters.length})</h2>
          
          {promoters.length === 0 ? (
            <p style={{ color: "#9ca3af", textAlign: "center", padding: "3rem" }}>No promoters registered yet</p>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {promoters.map((promoter) => (
                <div key={promoter.id} style={{ background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <div style={{ flex: 1, minWidth: "200px" }}>
                    <h3 style={{ fontSize: "1.125rem", fontWeight: "bold", color: "#fff", marginBottom: "0.25rem" }}>{promoter.full_name || "Unnamed Promoter"}</h3>
                    <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{promoter.email}</p>
                    <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>Phone: {promoter.phone || "No phone"}</p>
                  </div>
                  
                  <div style={{ textAlign: "center", minWidth: "120px" }}>
                    <p style={{ color: "#9ca3af", fontSize: "0.75rem", marginBottom: "0.25rem" }}>Current Tier</p>
                    <p style={{ color: getTierColor(promoter.promoter_tier), fontWeight: "bold", fontSize: "1.125rem" }}>
                      {getTierLabel(promoter.promoter_tier)}
                    </p>
                  </div>

                  <div style={{ textAlign: "right", minWidth: "150px" }}>
                    <p style={{ color: "#9ca3af", fontSize: "0.75rem", marginBottom: "0.25rem" }}>Wallet Balance</p>
                    <p style={{ color: "#10b981", fontWeight: "bold" }}>N{promoter.wallet_balance?.toLocaleString() || 0}</p>
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    {editingPromoter === promoter.id ? (
                      <>
                        <select
                          value={newTier}
                          onChange={(e) => setNewTier(parseInt(e.target.value))}
                          style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.5rem", padding: "0.5rem", color: "#fff" }}
                        >
                          <option value={1}>Tier 1 (10%)</option>
                          <option value={2}>Tier 2 (15%)</option>
                          <option value={3}>Tier 3 (20%)</option>
                        </select>
                        <button
                          onClick={() => updatePromoterTier(promoter.id, newTier)}
                          style={{ background: "#10b981", color: "#fff", border: "none", borderRadius: "0.5rem", padding: "0.5rem 1rem", fontWeight: "bold", cursor: "pointer" }}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingPromoter(null)}
                          style={{ background: "transparent", color: "#9ca3af", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.5rem", padding: "0.5rem", fontWeight: "bold", cursor: "pointer" }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => { setEditingPromoter(promoter.id); setNewTier(promoter.promoter_tier); }}
                        style={{ background: "#D4AF37", color: "#000", border: "none", borderRadius: "0.5rem", padding: "0.5rem 1rem", fontWeight: "bold", cursor: "pointer" }}
                      >
                        Edit Tier
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}