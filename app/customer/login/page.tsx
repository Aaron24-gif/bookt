"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Toast from "@/components/ui/Toast";

export default function CustomerLogin() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState<"email" | "phone">("email");
  const [value, setValue] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const field = loginType === "email" ? "guest_email" : "guest_phone";

    const { data, error } = await supabase
      .from("bookings")
      .select("id, guest_name, guest_email, guest_phone")
      .eq(field, value.trim())
      .limit(1)
      .single();

    if (error || !data) {
      setToast({ msg: "No bookings found for that " + loginType + ". Try the other option or make a booking first.", type: "error" });
      setLoading(false);
      return;
    }

    // Store customer session
    localStorage.setItem("bookt_customer", JSON.stringify({
      name: data.guest_name,
      email: data.guest_email,
      phone: data.guest_phone,
    }));

    router.push("/customer/bookings");
  };

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: "460px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <Link href="/" style={{ fontSize: "3rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none", letterSpacing: "0.2em", textShadow: "0 0 30px rgba(212,175,55,0.5)" }}>
            BOOKT
          </Link>
          <p style={{ color: "#9ca3af", marginTop: "0.75rem", fontSize: "1.1rem" }}>View Your Bookings</p>
        </div>

        <div style={{ background: "rgba(17,24,39,0.9)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1.5rem", padding: "2.5rem", boxShadow: "0 0 40px rgba(212,175,55,0.1)" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "bold", color: "#fff", marginBottom: "0.5rem", textAlign: "center" }}>Track Your Booking</h1>
          <p style={{ color: "#9ca3af", textAlign: "center", marginBottom: "2rem", fontSize: "0.9rem" }}>Enter the email or phone number you used when booking</p>

          {/* Toggle */}
          <div style={{ display: "flex", background: "rgba(31,41,55,0.8)", borderRadius: "0.75rem", padding: "0.25rem", marginBottom: "2rem" }}>
            <button
              onClick={() => { setLoginType("email"); setValue(""); }}
              style={{ flex: 1, padding: "0.75rem", borderRadius: "0.6rem", border: "none", fontWeight: "bold", cursor: "pointer", fontSize: "0.9rem", transition: "all 0.2s", background: loginType === "email" ? "#D4AF37" : "transparent", color: loginType === "email" ? "#000" : "#9ca3af" }}
            >
              Email
            </button>
            <button
              onClick={() => { setLoginType("phone"); setValue(""); }}
              style={{ flex: 1, padding: "0.75rem", borderRadius: "0.6rem", border: "none", fontWeight: "bold", cursor: "pointer", fontSize: "0.9rem", transition: "all 0.2s", background: loginType === "phone" ? "#D4AF37" : "transparent", color: loginType === "phone" ? "#000" : "#9ca3af" }}
            >
              Phone Number
            </button>
          </div>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", color: "#D4AF37", marginBottom: "0.5rem", fontWeight: 500, fontSize: "0.9rem" }}>
                {loginType === "email" ? "Email Address" : "Phone Number"}
              </label>
              <input
                type={loginType === "email" ? "email" : "tel"}
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={loginType === "email" ? "john@example.com" : "08012345678"}
                style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", background: loading ? "#374151" : "#D4AF37", color: loading ? "#6b7280" : "#000", border: "none", borderRadius: "0.75rem", padding: "1.125rem", fontSize: "1rem", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", transition: "all 0.3s", boxShadow: loading ? "none" : "0 0 20px rgba(212,175,55,0.4)" }}
            >
              {loading ? "Looking up..." : "View My Bookings"}
            </button>
          </form>

          <div style={{ borderTop: "1px solid rgba(212,175,55,0.15)", marginTop: "2rem", paddingTop: "1.5rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.75rem" }}>Don't have a booking yet?</p>
            <Link href="/" style={{ color: "#D4AF37", fontWeight: "bold", textDecoration: "none", fontSize: "0.9rem" }}>
              Browse Clubs & Book a Table
            </Link>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}
