"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const TIER_RATE: Record<number, number> = { 1: 0.10, 2: 0.15, 3: 0.20 };
const TIER_LABEL: Record<number, string> = { 1: "Bronze (10%)", 2: "Gold (15%)", 3: "Platinum (20%)" };

export default function PromoterEarnings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [promoter, setPromoter] = useState<any>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [bookingStats, setBookingStats] = useState({ total: 0, thisMonth: 0, thisMonthEarnings: 0 });

  useEffect(() => {
    const stored = localStorage.getItem("bookt_promoter");
    if (!stored) { router.push("/promoter/login"); return; }
    const pr = JSON.parse(stored);
    setPromoter(pr);
    fetchEarnings(pr.id);
  }, []);

  async function fetchEarnings(promoterId: string) {
    // Wallet data
    const { data: userData } = await supabase
      .from("users")
      .select("wallet_balance, total_earnings, promoter_tier")
      .eq("id", promoterId)
      .single();

    if (userData) {
      setWalletBalance(userData.wallet_balance || 0);
      setTotalEarned(userData.total_earnings || 0);
    }

    // Transaction history (wallet credits)
    const { data: txData } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", promoterId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (txData) setTransactions(txData);

    // Booking stats
    const { data: bookingsData } = await supabase
      .from("bookings")
      .select("promoter_commission, created_at")
      .eq("promoter_id", promoterId);

    if (bookingsData) {
      const now = new Date();
      const thisMonth = bookingsData.filter(b => {
        const d = new Date(b.created_at);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
      setBookingStats({
        total: bookingsData.length,
        thisMonth: thisMonth.length,
        thisMonthEarnings: thisMonth.reduce((s, b) => s + (b.promoter_commission || 0), 0),
      });
    }

    setLoading(false);
  }

  if (loading) return <LoadingSpinner />;

  const tier = promoter?.promoter_tier || 1;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/promoter/dashboard" style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>← Dashboard</Link>
          <Link href="/promoter/wallet" style={{ color: "#D4AF37", textDecoration: "none", fontSize: "0.9rem" }}>Wallet →</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>My Earnings</h1>
          <p style={{ color: "#9ca3af" }}>Tier: {TIER_LABEL[tier]}</p>
        </div>

        {/* Earnings summary */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
          <div style={{ background: "rgba(212,175,55,0.1)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.5rem" }}>Wallet Balance</p>
            <p style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37" }}>₦{walletBalance.toLocaleString()}</p>
            <Link href="/promoter/wallet" style={{ color: "#10b981", fontSize: "0.8rem", textDecoration: "none", display: "block", marginTop: "0.5rem" }}>Withdraw →</Link>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.5rem" }}>Total Earned</p>
            <p style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#10b981" }}>₦{totalEarned.toLocaleString()}</p>
            <p style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "0.5rem" }}>All time</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.5rem" }}>This Month</p>
            <p style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#fff" }}>₦{bookingStats.thisMonthEarnings.toLocaleString()}</p>
            <p style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "0.5rem" }}>{bookingStats.thisMonth} bookings</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.5rem" }}>Commission Rate</p>
            <p style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37" }}>{(TIER_RATE[tier] * 100).toFixed(0)}%</p>
            <p style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "0.5rem" }}>Per booking</p>
          </div>
        </div>

        {/* How you earn */}
        <div style={{ background: "rgba(212,175,55,0.05)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "1rem", padding: "1.5rem", marginBottom: "3rem" }}>
          <h3 style={{ color: "#D4AF37", fontWeight: "bold", marginBottom: "1rem" }}>How You Earn</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            {[
              { step: "1", desc: "Share your referral link with a client" },
              { step: "2", desc: "Client books a VIP table using your link" },
              { step: "3", desc: `You earn ${(TIER_RATE[tier] * 100).toFixed(0)}% of the table minimum spend` },
              { step: "4", desc: "Commission credited to your wallet instantly" },
            ].map((s) => (
              <div key={s.step} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                <div style={{ width: "1.75rem", height: "1.75rem", background: "#D4AF37", color: "#000", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "0.875rem", flexShrink: 0 }}>{s.step}</div>
                <p style={{ color: "#9ca3af", fontSize: "0.875rem", lineHeight: 1.5 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Transaction history */}
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "1.5rem" }}>Commission History</h2>

          {transactions.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "#6b7280", background: "rgba(17,24,39,0.5)", borderRadius: "1rem", border: "1px solid rgba(212,175,55,0.15)" }}>
              <p>No earnings yet. Share your link to start!</p>
              <Link href="/promoter/link" style={{ display: "inline-block", marginTop: "1rem", color: "#D4AF37", fontWeight: "bold", textDecoration: "none" }}>Get My Referral Link →</Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {transactions.map((tx) => (
                <div key={tx.id} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.15)", borderRadius: "0.75rem", padding: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <p style={{ color: "#fff", fontWeight: "bold", marginBottom: "0.2rem", fontSize: "0.95rem" }}>{tx.description || "Commission"}</p>
                    <p style={{ color: "#9ca3af", fontSize: "0.8rem" }}>
                      {new Date(tx.created_at).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ color: tx.transaction_type === "credit" ? "#10b981" : "#ef4444", fontWeight: "bold", fontSize: "1.125rem" }}>
                      {tx.transaction_type === "credit" ? "+" : "-"}₦{tx.amount.toLocaleString()}
                    </p>
                    <p style={{ color: "#6b7280", fontSize: "0.75rem" }}>Bal: ₦{tx.balance_after?.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
