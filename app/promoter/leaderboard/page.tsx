"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const TIER_LABEL: Record<number, string> = { 1: "Bronze", 2: "Gold", 3: "Platinum" };
const TIER_COLOR: Record<number, string> = { 1: "#9ca3af", 2: "#D4AF37", 3: "#10b981" };
const RANK_COLORS = ["#FFD700", "#C0C0C0", "#CD7F32"];

export default function PromoterLeaderboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [myPromoter, setMyPromoter] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem("bookt_promoter");
    if (!stored) { router.push("/promoter/login"); return; }
    const pr = JSON.parse(stored);
    setMyPromoter(pr);
    fetchLeaderboard(pr.id);
  }, []);

  async function fetchLeaderboard(myId: string) {
    const { data } = await supabase
      .from("users")
      .select("id, full_name, promoter_tier, total_earnings, wallet_balance")
      .eq("role", "promoter")
      .order("total_earnings", { ascending: false })
      .limit(20);

    if (data) {
      setLeaderboard(data);
      const rank = data.findIndex((p) => p.id === myId);
      setMyRank(rank >= 0 ? rank + 1 : null);
    }
    setLoading(false);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/promoter/dashboard" style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>← Dashboard</Link>
          <span style={{ color: "#9ca3af", fontSize: "0.875rem" }}>Top 20 Promoters</span>
        </div>
      </nav>

      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <div style={{ fontSize: "4rem", marginBottom: "0.5rem" }}>🏆</div>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>Leaderboard</h1>
          <p style={{ color: "#9ca3af" }}>Top earning promoters on BOOKT</p>
          {myRank && (
            <div style={{ display: "inline-block", marginTop: "1rem", background: "rgba(212,175,55,0.15)", border: "1px solid rgba(212,175,55,0.4)", borderRadius: "9999px", padding: "0.5rem 1.5rem" }}>
              <span style={{ color: "#D4AF37", fontWeight: "bold" }}>Your Rank: #{myRank}</span>
            </div>
          )}
        </div>

        {/* Top 3 podium */}
        {leaderboard.length >= 3 && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: "1rem", marginBottom: "3rem" }}>
            {[leaderboard[1], leaderboard[0], leaderboard[2]].map((p, i) => {
              const actualRank = i === 0 ? 2 : i === 1 ? 1 : 3;
              const heights = ["120px", "160px", "100px"];
              return (
                <div key={p.id} style={{ flex: 1, maxWidth: "200px", textAlign: "center" }}>
                  <p style={{ color: TIER_COLOR[p.promoter_tier] || "#9ca3af", fontWeight: "bold", fontSize: "0.875rem", marginBottom: "0.5rem" }}>{TIER_LABEL[p.promoter_tier]}</p>
                  <p style={{ color: "#fff", fontWeight: "bold", fontSize: "0.95rem", marginBottom: "0.5rem" }}>{p.full_name?.split(" ")[0]}</p>
                  <div style={{ background: "rgba(17,24,39,0.9)", border: "2px solid " + RANK_COLORS[actualRank - 1], borderRadius: "0.75rem 0.75rem 0 0", height: heights[i], display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
                    <p style={{ fontSize: "2rem", fontWeight: "bold", color: RANK_COLORS[actualRank - 1] }}>#{actualRank}</p>
                    <p style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "0.875rem" }}>₦{(p.total_earnings || 0).toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Full list */}
        <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", overflow: "hidden" }}>
          {leaderboard.map((p, idx) => {
            const isMe = p.id === myPromoter?.id;
            const rank = idx + 1;
            return (
              <div key={p.id} style={{ display: "flex", alignItems: "center", padding: "1.25rem 1.5rem", borderBottom: idx < leaderboard.length - 1 ? "1px solid rgba(212,175,55,0.1)" : "none", background: isMe ? "rgba(212,175,55,0.08)" : "transparent" }}>
                {/* Rank */}
                <div style={{ width: "2.5rem", textAlign: "center", flexShrink: 0 }}>
                  {rank <= 3 ? (
                    <span style={{ fontSize: "1.25rem" }}>{["🥇", "🥈", "🥉"][rank - 1]}</span>
                  ) : (
                    <span style={{ color: "#6b7280", fontWeight: "bold" }}>#{rank}</span>
                  )}
                </div>
                {/* Name + tier */}
                <div style={{ flex: 1, marginLeft: "1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <p style={{ fontWeight: "bold", color: isMe ? "#D4AF37" : "#fff", fontSize: "1rem" }}>
                      {p.full_name}{isMe ? " (You)" : ""}
                    </p>
                    <span style={{ fontSize: "0.7rem", padding: "0.1rem 0.5rem", borderRadius: "9999px", background: "rgba(212,175,55,0.1)", color: TIER_COLOR[p.promoter_tier] || "#9ca3af" }}>
                      {TIER_LABEL[p.promoter_tier]}
                    </span>
                  </div>
                </div>
                {/* Earnings */}
                <div style={{ textAlign: "right" }}>
                  <p style={{ color: "#D4AF37", fontWeight: "bold" }}>₦{(p.total_earnings || 0).toLocaleString()}</p>
                  <p style={{ color: "#6b7280", fontSize: "0.75rem" }}>Total earned</p>
                </div>
              </div>
            );
          })}

          {leaderboard.length === 0 && (
            <div style={{ padding: "3rem", textAlign: "center", color: "#6b7280" }}>
              <p>No promoters yet. Be the first on the board!</p>
            </div>
          )}
        </div>

        {/* Tier guide */}
        <div style={{ marginTop: "2rem", background: "rgba(17,24,39,0.5)", border: "1px solid rgba(212,175,55,0.15)", borderRadius: "1rem", padding: "1.5rem" }}>
          <h3 style={{ color: "#D4AF37", fontWeight: "bold", marginBottom: "1rem", fontSize: "1rem" }}>Performance Levels</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
            {[
              { tier: 1, label: "Bronze", rate: "10%", desc: "Entry level", color: "#cd7f32" },
              { tier: 2, label: "Gold", rate: "15%", desc: "Growing fast", color: "#D4AF37" },
              { tier: 3, label: "Platinum", rate: "20%", desc: "Top performer", color: "#10b981" },
            ].map((t) => (
              <div key={t.tier} style={{ textAlign: "center", padding: "1rem", borderRadius: "0.75rem", border: "1px solid " + t.color + "40" }}>
                <p style={{ color: t.color, fontWeight: "bold", fontSize: "0.95rem" }}>{t.label}</p>
                <p style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "bold" }}>{t.rate}</p>
                <p style={{ color: "#6b7280", fontSize: "0.75rem" }}>{t.desc}</p>
              </div>
            ))}
          </div>
          <p style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "1rem", textAlign: "center" }}>
            Performance levels are assigned by BOOKT based on your booking activity.
          </p>
        </div>
      </div>
    </main>
  );
}
