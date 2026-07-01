"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Toast from "@/components/ui/Toast";

export default function PromoterRegister() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    instagram: "",
    clubs_promoted: "",
    bank_name: "",
    bank_account: "",
    account_name: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Generate unique IDs
      const userId = crypto.randomUUID();
      const promoterCode = formData.full_name.toLowerCase().replace(/\s/g, "") + Math.floor(Math.random() * 1000);

      // Create promoter in database with generated ID
      const { data, error: insertError } = await supabase
        .from("users")
        .insert({
          id: userId, // ✅ Add generated UUID
          full_name: formData.full_name,
          phone: formData.phone,
          email: formData.full_name.toLowerCase().replace(/\s/g, "") + "@bookt.ng",
          role: "promoter",
          promoter_code: promoterCode,
          bank_name: formData.bank_name,
          bank_account: formData.bank_account,
          account_name: formData.account_name,
          promoter_tier: 1, // Default Tier 1 (10%)
          wallet_balance: 0,
          total_earnings: 0,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Insert error:", insertError);
        throw insertError;
      }

      setToast({ msg: "✅ Registration successful! Your promoter code: " + promoterCode, type: "success" });
      router.push(`/promoter/success?code=${promoterCode}`);
    } catch (error: any) {
      console.error("Registration error:", error);
      setToast({ msg: "Error: " + error.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(to bottom, #000 0%, #111 100%)",
      color: "#fff",
      padding: "6rem 2rem 4rem"
    }}>
      {/* Navbar */}
      <nav style={{ 
        position: "fixed", 
        top: 0, 
        left: 0, 
        right: 0,
        zIndex: 50, 
        background: "rgba(0,0,0,0.95)",
        borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
        padding: "1.5rem"
      }}>
        <div style={{ 
          maxWidth: "1200px", 
          margin: "0 auto", 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center" 
        }}>
          <Link href="/" style={{ 
            fontSize: "2rem", 
            fontWeight: "bold", 
            color: "#D4AF37",
            textDecoration: "none",
            letterSpacing: "0.2em",
            textShadow: "0 0 20px rgba(212, 175, 55, 0.5)"
          }}>
            BOOKT
          </Link>
          <Link 
            href="/promoter/dashboard" 
            style={{ 
              color: "#D4AF37",
              border: "1px solid rgba(212, 175, 55, 0.5)",
              padding: "0.5rem 1.5rem",
              borderRadius: "9999px",
              textDecoration: "none",
              fontWeight: 500,
              transition: "all 0.3s"
            }}
          >
            Dashboard
          </Link>
        </div>
      </nav>

      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 style={{ 
            fontSize: "clamp(2rem, 5vw, 3.5rem)", 
            fontWeight: "bold", 
            color: "#D4AF37",
            marginBottom: "1rem",
            textShadow: "0 0 30px rgba(212, 175, 55, 0.5)"
          }}>
            Become a BOOKT Promoter
          </h1>
          <p style={{ 
            fontSize: "1.25rem", 
            color: "#d1d5db",
            maxWidth: "600px",
            margin: "0 auto"
          }}>
            Earn 5-8% commission on every booking. Promoters earn up to ₦500k/month!
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ 
          background: "rgba(17, 24, 39, 0.8)",
          border: "1px solid rgba(212, 175, 55, 0.3)",
          borderRadius: "1.5rem",
          padding: "3rem",
          boxShadow: "0 0 40px rgba(212, 175, 55, 0.1)"
        }}>
          <div style={{ marginBottom: "2rem" }}>
            <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              style={{
                width: "100%",
                background: "rgba(31, 41, 55, 0.8)",
                border: "1px solid rgba(212, 175, 55, 0.3)",
                borderRadius: "0.75rem",
                padding: "1rem",
                color: "#fff",
                fontSize: "1rem",
                outline: "none",
                transition: "all 0.3s"
              }}
              placeholder="David Okonkwo"
            />
          </div>

          <div style={{ marginBottom: "2rem" }}>
            <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              style={{
                width: "100%",
                background: "rgba(31, 41, 55, 0.8)",
                border: "1px solid rgba(212, 175, 55, 0.3)",
                borderRadius: "0.75rem",
                padding: "1rem",
                color: "#fff",
                fontSize: "1rem",
                outline: "none",
                transition: "all 0.3s"
              }}
              placeholder="09135945211"
            />
          </div>

          <div style={{ marginBottom: "2rem" }}>
            <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>
              Instagram Handle
            </label>
            <input
              type="text"
              value={formData.instagram}
              onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
              style={{
                width: "100%",
                background: "rgba(31, 41, 55, 0.8)",
                border: "1px solid rgba(212, 175, 55, 0.3)",
                borderRadius: "0.75rem",
                padding: "1rem",
                color: "#fff",
                fontSize: "1rem",
                outline: "none",
                transition: "all 0.3s"
              }}
              placeholder="@your_instagram"
            />
          </div>

          <div style={{ marginBottom: "2rem" }}>
            <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500 }}>
              Clubs You Promote
            </label>
            <input
              type="text"
              value={formData.clubs_promoted}
              onChange={(e) => setFormData({ ...formData, clubs_promoted: e.target.value })}
              style={{
                width: "100%",
                background: "rgba(31, 41, 55, 0.8)",
                border: "1px solid rgba(212, 175, 55, 0.3)",
                borderRadius: "0.75rem",
                padding: "1rem",
                color: "#fff",
                fontSize: "1rem",
                outline: "none",
                transition: "all 0.3s"
              }}
              placeholder="Cubana, Hilton, etc."
            />
          </div>

          <div style={{ 
            borderTop: "1px solid rgba(212, 175, 55, 0.2)", 
            paddingTop: "2rem", 
            marginBottom: "2rem" 
          }}>
            <h3 style={{ color: "#D4AF37", fontSize: "1.5rem", marginBottom: "1.5rem", textAlign: "center" }}>
              💰 Payout Information
            </h3>
            
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
                Bank Name *
              </label>
              <input
                type="text"
                required
                value={formData.bank_name}
                onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                style={{
                  width: "100%",
                  background: "rgba(31, 41, 55, 0.8)",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                  borderRadius: "0.75rem",
                  padding: "1rem",
                  color: "#fff",
                  fontSize: "1rem",
                  outline: "none",
                  transition: "all 0.3s"
                }}
                placeholder="GTBank, Zenith, etc."
              />
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
                Account Number *
              </label>
              <input
                type="text"
                required
                value={formData.bank_account}
                onChange={(e) => setFormData({ ...formData, bank_account: e.target.value })}
                style={{
                  width: "100%",
                  background: "rgba(31, 41, 55, 0.8)",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                  borderRadius: "0.75rem",
                  padding: "1rem",
                  color: "#fff",
                  fontSize: "1rem",
                  outline: "none",
                  transition: "all 0.3s"
                }}
                placeholder="0123456789"
              />
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
                Account Name *
              </label>
              <input
                type="text"
                required
                value={formData.account_name}
                onChange={(e) => setFormData({ ...formData, account_name: e.target.value })}
                style={{
                  width: "100%",
                  background: "rgba(31, 41, 55, 0.8)",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                  borderRadius: "0.75rem",
                  padding: "1rem",
                  color: "#fff",
                  fontSize: "1rem",
                  outline: "none",
                  transition: "all 0.3s"
                }}
                placeholder="Your name as it appears on account"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              background: "#D4AF37",
              color: "#000",
              border: "none",
              borderRadius: "0.75rem",
              padding: "1.25rem",
              fontSize: "1.125rem",
              fontWeight: "bold",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
              transition: "all 0.3s",
              boxShadow: "0 0 20px rgba(212, 175, 55, 0.4)"
            }}
          >
            {loading ? "Registering..." : "🚀 Start Earning Now"}
          </button>

          <p style={{ 
            textAlign: "center", 
            color: "#6b7280", 
            fontSize: "0.875rem", 
            marginTop: "1.5rem" 
          }}>
            By registering, you agree to our Terms & Conditions. Commissions are credited instantly on every booking.
          </p>
        </form>

        {/* Benefits */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1.5rem",
          marginTop: "3rem"
        }}>
          {[
            { icon: "💰", title: "5-8% Commission", desc: "Earn on every booking" },
            { icon: "⚡", title: "Instant Pay", desc: "Credited on every booking" },
            { icon: "🔗", title: "Auto Tracking", desc: "Never miss a commission" },
          ].map((item, i) => (
            <div key={i} style={{
              background: "rgba(17, 24, 39, 0.5)",
              border: "1px solid rgba(212, 175, 55, 0.2)",
              borderRadius: "1rem",
              padding: "2rem",
              textAlign: "center",
              transition: "all 0.3s"
            }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>{item.icon}</div>
              <h3 style={{ color: "#D4AF37", fontWeight: "bold", marginBottom: "0.5rem" }}>{item.title}</h3>
              <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}