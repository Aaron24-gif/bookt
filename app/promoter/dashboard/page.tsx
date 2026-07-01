"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Toast from "@/components/ui/Toast";

const TIER_RATE: Record<number, string> = { 1: "10%", 2: "15%", 3: "20%" };
const TIER_LABEL: Record<number, string> = { 1: "Bronze", 2: "Gold", 3: "Platinum" };

export default function PromoterDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [promoter, setPromoter] = useState<any>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [stats, setStats] = useState({ totalEarnings: 0, walletBalance: 0, totalBookings: 0, bookingsToday: 0 });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("bookt_promoter");
    if (!stored) {
      router.push("/promoter/login");
      return;
    }
    const pr = JSON.parse(stored);
    setPromoter(pr);
    fetchDashboardData(pr.id);
  }, []);

  async function fetchDashboardData(promoterId: string) {
    // Fetch promoter wallet balance & total earnings
    const { data: userData } = await supabase
      .from("users")
      .select("wallet_balance, total_earnings, promoter_tier, full_name")
      .eq("id", promoterId)
      .single();

    // Fetch bookings for this promoter
    const { data: bookingsData } = await supabase
      .from("bookings")
      .select("id, booking_date, base_price, promoter_commission, status, clubs(name)")
      .eq("promoter_id", promoterId)
      .order("created_at", { ascending: false })
      .limit(5);

    // Count all bookings
    const { count: totalCount } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("promoter_id", promoterId);

    // Count today's bookings
    const today = new Date().toISOString().split("T")[0];
    const { count: todayCount } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("promoter_id", promoterId)
      .gte("created_at", today + "T00:00:00")
      .lte("created_at", today + "T23:59:59");

    setStats({
      totalEarnings: userData?.total_earnings || 0,
      walletBalance: userData?.wallet_balance || 0,
      totalBookings: totalCount || 0,
      bookingsToday: todayCount || 0,
    });

    // Update stored tier if changed by admin
    if (userData && promoter) {
      const stored = JSON.parse(localStorage.getItem("bookt_promoter") || "{}");
      stored.promoter_tier = userData.promoter_tier;
      stored.full_name = userData.full_name;
      localStorage.setItem("bookt_promoter", JSON.stringify(stored));
    }

    if (bookingsData) setRecentBookings(bookingsData);
    setLoading(false);
  }

  const copyLink = () => {
    const link = window.location.origin + "/?ref=" + promoter?.promoter_code;
    navigator.clipboard.writeText(link);
    setToast({ msg: "Referral link copied!", type: "success" });
  };

  const shareWhatsApp = () => {
    const link = window.location.origin + "/?ref=" + promoter?.promoter_code;
    const message = "Book VIP tables at Abuja's hottest clubs! Use my link:\n\n" + link;
    window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
  };

  const handleLogout = () => {
    localStorage.removeItem("bookt_promoter");
    router.push("/promoter/login");
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#D4AF37", fontSize: "1.25rem" }}>Loading dashboard...</p>
      </div>
    );
  }

  const tier = promoter?.promoter_tier || 1;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/" style={{ fontSize: "1.75rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none", letterSpacing: "0.2em" }}>BOOKT</Link>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <span style={{ color: "#9ca3af", fontSize: "0.875rem" }}>Hi, {promoter?.full_name?.split(" ")[0]}</span>
            <button onClick={handleLogout} style={{ background: "transparent", color: "#9ca3af", border: "1px solid rgba(212,175,55,0.3)", padding: "0.4rem 1rem", borderRadius: "9999px", cursor: "pointer", fontSize: "0.8rem" }}>Logout</button>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "2.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.25rem" }}>Promoter Dashboard</h1>
            <p style={{ color: "#9ca3af" }}>Code: <span style={{ color: "#D4AF37", fontWeight: "bold", fontFamily: "monospace" }}>{promoter?.promoter_code}</span> &nbsp;•&nbsp; {TIER_LABEL[tier]} Level ({TIER_RATE[tier]} commission)</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", marginBottom: "2.5rem" }}>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Wallet Balance</p>
            <p style={{ fontSize: "2.25rem", fontWeight: "bold", color: "#D4AF37" }}>₦{stats.walletBalance.toLocaleString()}</p>
            <Link href="/promoter/wallet" style={{ color: "#10b981", fontSize: "0.8rem", textDecoration: "none" }}>Withdraw →</Link>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Total Earned</p>
            <p style={{ fontSize: "2.25rem", fontWeight: "bold", color: "#fff" }}>₦{stats.totalEarnings.toLocaleString()}</p>
            <p style={{ color: "#6b7280", fontSize: "0.8rem" }}>All time</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Total Bookings</p>
            <p style={{ fontSize: "2.25rem", fontWeight: "bold", color: "#fff" }}>{stats.totalBookings}</p>
            <p style={{ color: "#6b7280", fontSize: "0.8rem" }}>{stats.bookingsToday} today</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Your Level</p>
            <p style={{ fontSize: "2.25rem", fontWeight: "bold", color: "#D4AF37" }}>{TIER_LABEL[tier]}</p>
            <p style={{ color: "#6b7280", fontSize: "0.8rem" }}>{TIER_RATE[tier]} per booking</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2.5rem" }}>
          <button onClick={copyLink} style={{ background: "#D4AF37", color: "#000", border: "none", borderRadius: "0.75rem", padding: "1.25rem", fontWeight: "bold", cursor: "pointer", fontSize: "1rem" }}>
            🔗 Copy My Link
          </button>
          <button onClick={shareWhatsApp} style={{ background: "#16a34a", color: "#fff", border: "none", borderRadius: "0.75rem", padding: "1.25rem", fontWeight: "bold", cursor: "pointer", fontSize: "1rem" }}>
            📲 Share on WhatsApp
          </button>
          <Link href="/promoter/wallet" style={{ background: "rgba(17,24,39,0.8)", border: "2px solid #D4AF37", color: "#D4AF37", borderRadius: "0.75rem", padding: "1.25rem", fontWeight: "bold", textAlign: "center", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}>
            💰 Withdraw Funds
          </Link>
        </div>

        {/* Recent Bookings */}
        <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", marginBottom: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37" }}>Recent Bookings</h2>
            <Link href="/promoter/bookings" style={{ color: "#D4AF37", fontSize: "0.875rem", textDecoration: "none" }}>View All →</Link>
          </div>

          {recentBookings.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "#6b7280" }}>
              <p style={{ fontSize: "1.125rem", marginBottom: "0.5rem" }}>No bookings yet</p>
              <p style={{ fontSize: "0.875rem" }}>Share your referral link to start earning!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {recentBookings.map((b) => (
                <div key={b.id} style={{ background: "rgba(31,41,55,0.8)", borderRadius: "0.75rem", padding: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid rgba(212,175,55,0.15)" }}>
                  <div>
                    <p style={{ fontWeight: "bold", marginBottom: "0.2rem" }}>{(b.clubs as any)?.name || "Unknown Club"}</p>
                    <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{new Date(b.booking_date).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" })}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ color: "#D4AF37", fontWeight: "bold" }}>+₦{(b.promoter_commission || 0).toLocaleString()}</p>
                    <p style={{ fontSize: "0.8rem", color: b.status === "confirmed" ? "#10b981" : "#f59e0b" }}>
                      {b.status === "confirmed" ? "✅ Confirmed" : "⏳ Pending"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem" }}>
          {[
            { href: "/promoter/link", icon: "🔗", label: "My Link" },
            { href: "/promoter/bookings", icon: "📊", label: "All Bookings" },
            { href: "/promoter/earnings", icon: "💰", label: "Earnings" },
            { href: "/promoter/leaderboard", icon: "🏆", label: "Leaderboard" },
            { href: "/promoter/profile", icon: "👤", label: "Profile" },
          ].map((item) => (
            <Link key={item.href} href={item.href} style={{ background: "rgba(17,24,39,0.5)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.5rem", textAlign: "center", textDecoration: "none", color: "#fff", display: "block", transition: "all 0.3s" }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{item.icon}</div>
              <p style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "0.9rem" }}>{item.label}</p>
            </Link>
          ))}
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}
