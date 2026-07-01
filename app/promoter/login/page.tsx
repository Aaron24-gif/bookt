"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function PromoterLogin() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loginValue, setLoginValue] = useState("");
  const [loginType, setLoginType] = useState<"code" | "phone">("code");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const query = supabase
        .from("users")
        .select("id, full_name, promoter_code, promoter_tier, wallet_balance, phone")
        .eq("role", "promoter");

      const { data, error: dbError } = loginType === "code"
        ? await query.eq("promoter_code", loginValue.trim().toLowerCase()).single()
        : await query.eq("phone", loginValue.trim()).single();

      if (dbError || !data) {
        setError(loginType === "code"
          ? "Promoter code not found. Check your code and try again."
          : "Phone number not found. Check your number and try again."
        );
        setLoading(false);
        return;
      }

      // Store session in localStorage
      localStorage.setItem("bookt_promoter", JSON.stringify({
        id: data.id,
        full_name: data.full_name,
        promoter_code: data.promoter_code,
        promoter_tier: data.promoter_tier,
        phone: data.phone,
      }));

      router.push("/promoter/dashboard");
    } catch (err: any) {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: "480px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <Link href="/" style={{ fontSize: "3rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none", letterSpacing: "0.2em", textShadow: "0 0 30px rgba(212,175,55,0.5)" }}>
            BOOKT
          </Link>
          <p style={{ color: "#9ca3af", marginTop: "0.75rem", fontSize: "1.125rem" }}>Promoter Portal</p>
        </div>

        {/* Card */}
        <div style={{ background: "rgba(17,24,39,0.9)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1.5rem", padding: "2.5rem", boxShadow: "0 0 40px rgba(212,175,55,0.1)" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "bold", color: "#fff", marginBottom: "0.5rem", textAlign: "center" }}>Welcome Back</h1>
          <p style={{ color: "#9ca3af", textAlign: "center", marginBottom: "2rem", fontSize: "0.9rem" }}>Sign in to your promoter dashboard</p>

          {/* Toggle */}
          <div style={{ display: "flex", background: "rgba(31,41,55,0.8)", borderRadius: "0.75rem", padding: "0.25rem", marginBottom: "2rem" }}>
            <button
              onClick={() => { setLoginType("code"); setLoginValue(""); setError(""); }}
              style={{ flex: 1, padding: "0.75rem", borderRadius: "0.6rem", border: "none", fontWeight: "bold", cursor: "pointer", fontSize: "0.9rem", transition: "all 0.2s", background: loginType === "code" ? "#D4AF37" : "transparent", color: loginType === "code" ? "#000" : "#9ca3af" }}
            >
              Promoter Code
            </button>
            <button
              onClick={() => { setLoginType("phone"); setLoginValue(""); setError(""); }}
              style={{ flex: 1, padding: "0.75rem", borderRadius: "0.6rem", border: "none", fontWeight: "bold", cursor: "pointer", fontSize: "0.9rem", transition: "all 0.2s", background: loginType === "phone" ? "#D4AF37" : "transparent", color: loginType === "phone" ? "#000" : "#9ca3af" }}
            >
              Phone Number
            </button>
          </div>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500, fontSize: "0.9rem" }}>
                {loginType === "code" ? "Your Promoter Code" : "Phone Number"}
              </label>
              <input
                type={loginType === "phone" ? "tel" : "text"}
                required
                value={loginValue}
                onChange={(e) => setLoginValue(e.target.value)}
                placeholder={loginType === "code" ? "e.g. david123" : "e.g. 09012345678"}
                style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid " + (error ? "#ef4444" : "rgba(212,175,55,0.3)"), borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem", outline: "none", transition: "border 0.2s", boxSizing: "border-box" }}
              />
            </div>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.4)", borderRadius: "0.75rem", padding: "0.75rem 1rem", marginBottom: "1.5rem" }}>
                <p style={{ color: "#ef4444", fontSize: "0.875rem" }}>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", background: loading ? "#374151" : "#D4AF37", color: loading ? "#6b7280" : "#000", border: "none", borderRadius: "0.75rem", padding: "1.125rem", fontSize: "1rem", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", transition: "all 0.3s", boxShadow: loading ? "none" : "0 0 20px rgba(212,175,55,0.4)" }}
            >
              {loading ? "Signing In..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div style={{ borderTop: "1px solid rgba(212,175,55,0.15)", marginTop: "2rem", paddingTop: "1.5rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.75rem" }}>Not a promoter yet?</p>
            <Link href="/promoter/register" style={{ color: "#D4AF37", fontWeight: "bold", textDecoration: "none", fontSize: "0.9rem" }}>
              Register Now — Start Earning
            </Link>
          </div>
        </div>

        <p style={{ textAlign: "center", color: "#4b5563", fontSize: "0.8rem", marginTop: "1.5rem" }}>
          Your promoter code was given to you when you registered.
        </p>
      </div>
    </main>
  );
}
