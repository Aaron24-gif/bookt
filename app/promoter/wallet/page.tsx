"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

export default function PromoterWallet() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [promoterId, setPromoterId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [wallet, setWallet] = useState({
    balance: 0,
    pendingBalance: 0,
    totalEarned: 0,
  });
  const [transactions, setTransactions] = useState<any[]>([]);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("bookt_promoter");
    if (!stored) {
      router.push("/promoter/login");
      return;
    }
    const pr = JSON.parse(stored);
    setPromoterId(pr.id);
    fetchWalletData(pr.id);
  }, []);

  async function fetchWalletData(uid: string) {
    // Fetch wallet balance
    const { data: userData } = await supabase
      .from("users")
      .select("wallet_balance, pending_balance, total_earnings")
      .eq("id", uid)
      .single();

    if (userData) {
      setWallet({
        balance: userData.wallet_balance || 0,
        pendingBalance: userData.pending_balance || 0,
        totalEarned: userData.total_earnings || 0,
      });
    }

    // Fetch transaction history
    const { data: txData } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(20);

    if (txData) setTransactions(txData);

    setLoading(false);
  }

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    setWithdrawing(true);

    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0 || amount > wallet.balance) {
      setToast({ msg: "Invalid withdrawal amount", type: "error" });
      setWithdrawing(false);
      return;
    }

    const { error } = await supabase.from("payout_requests").insert({
      promoter_id: promoterId,
      amount: amount,
      status: "pending",
    });

    if (error) {
      setToast({ msg: "Withdrawal failed: " + error.message, type: "error" });
    } else {
      setToast({ msg: "✅ Withdrawal request submitted! Funds will arrive in 1-3 business days.", type: "success" });
      setShowWithdrawForm(false);
      setWithdrawAmount("");
      if (promoterId) fetchWalletData(promoterId);
    }

    setWithdrawing(false);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/promoter/dashboard" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>← Back to Dashboard</Link>
          <Link href="/" style={{ color: "#D4AF37", textDecoration: "none" }}>View Site</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>My Wallet</h1>
          <p style={{ color: "#9ca3af" }}>Manage your earnings and withdrawals</p>
        </div>

        {/* Balance Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
          <div style={{ background: "rgba(212,175,55,0.1)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Available Balance</p>
            <p style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37" }}>₦{wallet.balance.toLocaleString()}</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Pending Balance</p>
            <p style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#fff" }}>₦{wallet.pendingBalance.toLocaleString()}</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Total Earned</p>
            <p style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#10b981" }}>₦{wallet.totalEarned.toLocaleString()}</p>
          </div>
        </div>

        {/* Withdraw Button */}
        <div style={{ marginBottom: "3rem" }}>
          {!showWithdrawForm ? (
            <button
              onClick={() => setShowWithdrawForm(true)}
              disabled={wallet.balance < 10000}
              style={{
                width: "100%",
                background: wallet.balance < 10000 ? "#374151" : "#D4AF37",
                color: wallet.balance < 10000 ? "#6b7280" : "#000",
                border: "none",
                borderRadius: "1rem",
                padding: "1.5rem",
                fontSize: "1.125rem",
                fontWeight: "bold",
                cursor: wallet.balance < 10000 ? "not-allowed" : "pointer",
                transition: "all 0.3s"
              }}
            >
              {wallet.balance < 10000 ? "Minimum ₦10,000 to Withdraw" : "💰 Withdraw Funds"}
            </button>
          ) : (
            <form onSubmit={handleWithdraw} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "1.5rem", textAlign: "center" }}>Withdraw to Bank Account</h3>
              
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", color: "#9ca3af", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Amount (₦)</label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  min="10000"
                  max={wallet.balance}
                  style={{ width: "100%", background: "rgba(31,41,55,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", color: "#fff", fontSize: "1rem", outline: "none" }}
                  placeholder="Enter amount (min ₦10,000)"
                />
              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <button
                  type="submit"
                  disabled={withdrawing}
                  style={{ flex: 1, background: withdrawing ? "#374151" : "#D4AF37", color: withdrawing ? "#6b7280" : "#000", border: "none", borderRadius: "0.75rem", padding: "1rem", fontWeight: "bold", cursor: withdrawing ? "not-allowed" : "pointer" }}
                >
                  {withdrawing ? "Processing..." : "Confirm Withdrawal"}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowWithdrawForm(false); setWithdrawAmount(""); }}
                  style={{ flex: 1, background: "transparent", color: "#9ca3af", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1rem", fontWeight: "bold", cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>

              <p style={{ color: "#6b7280", fontSize: "0.875rem", marginTop: "1rem", textAlign: "center" }}>
                Funds will arrive in 1-3 business days
              </p>
            </form>
          )}
        </div>

        {/* Transaction History */}
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "1.5rem" }}>Transaction History</h2>
          
          {transactions.length > 0 ? (
            <div style={{ display: "grid", gap: "1rem" }}>
              {transactions.map((tx) => (
                <div key={tx.id} style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "0.75rem", padding: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <p style={{ color: "#fff", fontWeight: "bold", marginBottom: "0.25rem" }}>{tx.description}</p>
                    <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{new Date(tx.created_at).toLocaleDateString("en-NG", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ color: tx.transaction_type === "credit" ? "#10b981" : "#ef4444", fontWeight: "bold", fontSize: "1.125rem" }}>
                      {tx.transaction_type === "credit" ? "+" : "-"}₦{tx.amount.toLocaleString()}
                    </p>
                    <p style={{ color: "#6b7280", fontSize: "0.75rem" }}>Balance: ₦{tx.balance_after.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "3rem", color: "#9ca3af" }}>
              <p>No transactions yet</p>
            </div>
          )}
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}