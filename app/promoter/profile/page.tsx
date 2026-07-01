"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

const TIER_LABEL: Record<number, string> = { 1: "Bronze", 2: "Gold", 3: "Platinum" };
const TIER_RATE: Record<number, string> = { 1: "10%", 2: "15%", 3: "20%" };
const TIER_COLOR: Record<number, string> = { 1: "#9ca3af", 2: "#D4AF37", 3: "#10b981" };

export default function PromoterProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState({ full_name: "", phone: "", instagram: "", bank_name: "", bank_account: "", account_name: "" });

  useEffect(() => {
    const stored = localStorage.getItem("bookt_promoter");
    if (!stored) { router.push("/promoter/login"); return; }
    const pr = JSON.parse(stored);
    fetchProfile(pr.id);
  }, []);

  async function fetchProfile(id: string) {
    const { data } = await supabase
      .from("users")
      .select("id, full_name, phone, instagram, bank_name, bank_account, account_name, promoter_code, promoter_tier, wallet_balance, total_earnings, created_at")
      .eq("id", id)
      .single();

    if (data) {
      setProfile(data);
      setForm({
        full_name: data.full_name || "",
        phone: data.phone || "",
        instagram: data.instagram || "",
        bank_name: data.bank_name || "",
        bank_account: data.bank_account || "",
        account_name: data.account_name || "",
      });
    }
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase
      .from("users")
      .update({
        full_name: form.full_name,
        phone: form.phone,
        instagram: form.instagram,
        bank_name: form.bank_name,
        bank_account: form.bank_account,
        account_name: form.account_name,
      })
      .eq("id", profile.id);

    if (error) {
      setToast({ msg: "Error saving: " + error.message, type: "error" });
    } else {
      // Update localStorage
      const stored = JSON.parse(localStorage.getItem("bookt_promoter") || "{}");
      stored.full_name = form.full_name;
      stored.phone = form.phone;
      localStorage.setItem("bookt_promoter", JSON.stringify(stored));

      setProfile({ ...profile, ...form });
      setEditing(false);
      setToast({ msg: "Profile updated!", type: "success" });
    }
    setSaving(false);
  }

  const handleLogout = () => {
    localStorage.removeItem("bookt_promoter");
    router.push("/promoter/login");
  };

  if (loading) return <LoadingSpinner />;
  if (!profile) return null;

  const tier = profile.promoter_tier || 1;
  const memberSince = new Date(profile.created_at).toLocaleDateString("en-NG", { month: "long", year: "numeric" });

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "700px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/promoter/dashboard" style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>← Dashboard</Link>
          <button onClick={handleLogout} style={{ background: "transparent", color: "#9ca3af", border: "1px solid rgba(212,175,55,0.3)", padding: "0.4rem 1rem", borderRadius: "9999px", cursor: "pointer", fontSize: "0.8rem" }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: "700px", margin: "0 auto" }}>
        {/* Profile header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <div style={{ width: "5rem", height: "5rem", background: "rgba(212,175,55,0.2)", border: "2px solid #D4AF37", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem", fontSize: "2rem" }}>
            {profile.full_name?.charAt(0)?.toUpperCase() || "P"}
          </div>
          <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "#fff", marginBottom: "0.25rem" }}>{profile.full_name}</h1>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <span style={{ color: TIER_COLOR[tier], fontWeight: "bold", fontSize: "0.9rem" }}>{TIER_LABEL[tier]} Level • {TIER_RATE[tier]} Commission</span>
            <span style={{ color: "#6b7280", fontSize: "0.875rem" }}>Member since {memberSince}</span>
          </div>
          <div style={{ marginTop: "1rem", background: "rgba(212,175,55,0.1)", display: "inline-block", padding: "0.4rem 1.25rem", borderRadius: "9999px", border: "1px solid rgba(212,175,55,0.3)" }}>
            <span style={{ color: "#D4AF37", fontFamily: "monospace", fontWeight: "bold", letterSpacing: "0.1em" }}>{profile.promoter_code?.toUpperCase()}</span>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2.5rem" }}>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1.5rem", textAlign: "center" }}>
            <p style={{ color: "#D4AF37", fontSize: "1.5rem", fontWeight: "bold" }}>₦{(profile.wallet_balance || 0).toLocaleString()}</p>
            <p style={{ color: "#9ca3af", fontSize: "0.8rem" }}>Wallet Balance</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1.5rem", textAlign: "center" }}>
            <p style={{ color: "#10b981", fontSize: "1.5rem", fontWeight: "bold" }}>₦{(profile.total_earnings || 0).toLocaleString()}</p>
            <p style={{ color: "#9ca3af", fontSize: "0.8rem" }}>Total Earned</p>
          </div>
        </div>

        {/* Profile details / edit form */}
        <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37" }}>Personal Details</h2>
            {!editing && (
              <button onClick={() => setEditing(true)} style={{ background: "transparent", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.4)", padding: "0.4rem 1rem", borderRadius: "0.5rem", cursor: "pointer", fontSize: "0.875rem", fontWeight: "bold" }}>
                Edit
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave}>
              {[
                { key: "full_name", label: "Full Name", type: "text", placeholder: "David Okonkwo" },
                { key: "phone", label: "Phone Number", type: "tel", placeholder: "09012345678" },
                { key: "instagram", label: "Instagram Handle", type: "text", placeholder: "@your_handle" },
              ].map((f) => (
                <div key={f.key} style={{ marginBottom: "1.25rem" }}>
                  <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>{f.label}</label>
                  <input
                    type={f.type}
                    value={(form as any)[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "0.875rem 1rem", color: "#fff", fontSize: "0.95rem", outline: "none", boxSizing: "border-box" }}
                  />
                </div>
              ))}

              <div style={{ borderTop: "1px solid rgba(212,175,55,0.15)", paddingTop: "1.5rem", marginTop: "0.5rem", marginBottom: "1.5rem" }}>
                <p style={{ color: "#D4AF37", fontWeight: "bold", marginBottom: "1rem", fontSize: "0.95rem" }}>Bank Details</p>
                {[
                  { key: "bank_name", label: "Bank Name", placeholder: "GTBank, Zenith..." },
                  { key: "bank_account", label: "Account Number", placeholder: "0123456789" },
                  { key: "account_name", label: "Account Name", placeholder: "Your name on account" },
                ].map((f) => (
                  <div key={f.key} style={{ marginBottom: "1.25rem" }}>
                    <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>{f.label}</label>
                    <input
                      type="text"
                      value={(form as any)[f.key]}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "0.875rem 1rem", color: "#fff", fontSize: "0.95rem", outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <button type="submit" disabled={saving} style={{ flex: 1, background: saving ? "#374151" : "#D4AF37", color: saving ? "#6b7280" : "#000", border: "none", borderRadius: "0.75rem", padding: "1rem", fontWeight: "bold", cursor: saving ? "not-allowed" : "pointer", fontSize: "1rem" }}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button type="button" onClick={() => setEditing(false)} style={{ flex: 1, background: "transparent", color: "#9ca3af", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", fontWeight: "bold", cursor: "pointer", fontSize: "1rem" }}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {[
                { label: "Full Name", value: profile.full_name },
                { label: "Phone", value: profile.phone || "Not set" },
                { label: "Instagram", value: profile.instagram || "Not set" },
                { label: "Bank", value: profile.bank_name || "Not set" },
                { label: "Account Number", value: profile.bank_account || "Not set" },
                { label: "Account Name", value: profile.account_name || "Not set" },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(212,175,55,0.08)", paddingBottom: "0.75rem" }}>
                  <span style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{item.label}</span>
                  <span style={{ color: "#fff", fontWeight: "500", fontSize: "0.9rem" }}>{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Danger zone */}
        <button onClick={handleLogout} style={{ width: "100%", background: "transparent", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.75rem", padding: "1rem", fontWeight: "bold", cursor: "pointer", fontSize: "1rem" }}>
          Sign Out
        </button>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}
