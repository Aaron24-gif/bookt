"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const formatNaira = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

function StatCard({ label, value, sub, color = "#D4AF37" }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.5rem" }}>
      <p style={{ color: "#9ca3af", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>{label}</p>
      <p style={{ color, fontSize: "1.75rem", fontWeight: "bold", lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ color: "#6b7280", fontSize: "0.75rem", marginTop: "0.4rem" }}>{sub}</p>}
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{ color: "#D4AF37", fontSize: "1.125rem", fontWeight: "bold", marginBottom: "1rem", paddingBottom: "0.5rem", borderBottom: "1px solid rgba(212,175,55,0.15)" }}>
      {children}
    </h2>
  );
}

export default function AdminAnalytics() {
  const [loading, setLoading] = useState(true);

  // Overview stats
  const [overview, setOverview] = useState({
    totalRevenue: 0,
    totalDeposits: 0,
    promoterPayouts: 0,
    netEarnings: 0,
    totalBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    pendingBookings: 0,
    thisWeekBookings: 0,
    lastWeekBookings: 0,
    thisWeekRevenue: 0,
    lastWeekRevenue: 0,
  });

  const [topPromoters, setTopPromoters] = useState<any[]>([]);
  const [topClubs, setTopClubs] = useState<any[]>([]);
  const [recentWeeks, setRecentWeeks] = useState<{ label: string; bookings: number; revenue: number }[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<{ status: string; count: number; revenue: number }[]>([]);

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    await Promise.all([
      fetchOverview(),
      fetchTopPromoters(),
      fetchTopClubs(),
      fetchWeeklyTrends(),
    ]);
    setLoading(false);
  }

  async function fetchOverview() {
    const { data: bookings } = await supabase
      .from("bookings")
      .select("status, total_price, deposit_paid, created_at");

    if (!bookings) return;

    const now = new Date();
    const startOfThisWeek = new Date(now);
    startOfThisWeek.setDate(now.getDate() - now.getDay());
    startOfThisWeek.setHours(0, 0, 0, 0);
    const startOfLastWeek = new Date(startOfThisWeek);
    startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

    let totalRevenue = 0, totalDeposits = 0;
    let confirmed = 0, cancelled = 0, pending = 0;
    let thisWeekBookings = 0, lastWeekBookings = 0;
    let thisWeekRevenue = 0, lastWeekRevenue = 0;

    for (const b of bookings) {
      if (b.status === "confirmed") {
        totalRevenue += b.total_price || 0;
        totalDeposits += b.deposit_paid || 0;
        confirmed++;
      } else if (b.status === "cancelled") {
        cancelled++;
      } else {
        pending++;
      }

      const created = new Date(b.created_at);
      if (created >= startOfThisWeek) {
        thisWeekBookings++;
        if (b.status === "confirmed") thisWeekRevenue += b.deposit_paid || 0;
      } else if (created >= startOfLastWeek) {
        lastWeekBookings++;
        if (b.status === "confirmed") lastWeekRevenue += b.deposit_paid || 0;
      }
    }

    // Promoter payouts = sum of total_earnings across all promoters
    const { data: promoterData } = await supabase
      .from("users")
      .select("total_earnings")
      .eq("role", "promoter");

    const promoterPayouts = promoterData?.reduce((s, u) => s + (u.total_earnings || 0), 0) || 0;

    setOverview({
      totalRevenue,
      totalDeposits,
      promoterPayouts,
      netEarnings: totalDeposits - promoterPayouts,
      totalBookings: bookings.length,
      confirmedBookings: confirmed,
      cancelledBookings: cancelled,
      pendingBookings: pending,
      thisWeekBookings,
      lastWeekBookings,
      thisWeekRevenue,
      lastWeekRevenue,
    });

    setStatusBreakdown([
      { status: "Confirmed", count: confirmed, revenue: totalDeposits },
      { status: "Pending", count: pending, revenue: 0 },
      { status: "Cancelled", count: cancelled, revenue: 0 },
    ]);
  }

  async function fetchTopPromoters() {
    const { data } = await supabase
      .from("users")
      .select("name, promoter_code, promoter_tier, total_earnings, wallet_balance")
      .eq("role", "promoter")
      .order("total_earnings", { ascending: false })
      .limit(10);

    if (data) setTopPromoters(data);
  }

  async function fetchTopClubs() {
    const { data: bookings } = await supabase
      .from("bookings")
      .select("deposit_paid, status, clubs(name, location)")
      .eq("status", "confirmed");

    if (!bookings) return;

    const clubMap: Record<string, { name: string; location: string; bookings: number; revenue: number }> = {};
    for (const b of bookings) {
      const club = (b.clubs as any);
      if (!club?.name) continue;
      if (!clubMap[club.name]) clubMap[club.name] = { name: club.name, location: club.location || "", bookings: 0, revenue: 0 };
      clubMap[club.name].bookings++;
      clubMap[club.name].revenue += b.deposit_paid || 0;
    }

    const sorted = Object.values(clubMap).sort((a, b) => b.revenue - a.revenue).slice(0, 8);
    setTopClubs(sorted);
  }

  async function fetchWeeklyTrends() {
    const { data: bookings } = await supabase
      .from("bookings")
      .select("created_at, deposit_paid, status")
      .eq("status", "confirmed")
      .order("created_at", { ascending: true });

    if (!bookings) return;

    // Build last 8 weeks
    const weeks: { label: string; start: Date; end: Date; bookings: number; revenue: number }[] = [];
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      const end = new Date(now);
      end.setDate(now.getDate() - i * 7);
      end.setHours(23, 59, 59, 999);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      const label = start.toLocaleDateString("en-NG", { month: "short", day: "numeric" });
      weeks.push({ label, start, end, bookings: 0, revenue: 0 });
    }

    for (const b of bookings) {
      const created = new Date(b.created_at);
      for (const w of weeks) {
        if (created >= w.start && created <= w.end) {
          w.bookings++;
          w.revenue += b.deposit_paid || 0;
          break;
        }
      }
    }

    setRecentWeeks(weeks.map(w => ({ label: w.label, bookings: w.bookings, revenue: w.revenue })));
  }

  if (loading) return <LoadingSpinner />;

  const weekChange = overview.lastWeekBookings > 0
    ? Math.round(((overview.thisWeekBookings - overview.lastWeekBookings) / overview.lastWeekBookings) * 100)
    : overview.thisWeekBookings > 0 ? 100 : 0;

  const revenueChange = overview.lastWeekRevenue > 0
    ? Math.round(((overview.thisWeekRevenue - overview.lastWeekRevenue) / overview.lastWeekRevenue) * 100)
    : overview.thisWeekRevenue > 0 ? 100 : 0;

  const maxRevenue = Math.max(...recentWeeks.map(w => w.revenue), 1);

  const TIER_COLORS: Record<string, string> = {
    gold: "#D4AF37",
    silver: "#9ca3af",
    bronze: "#cd7f32",
  };

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <Link href="/admin" style={{ color: "#9ca3af", textDecoration: "none", fontSize: "0.875rem" }}>← Admin</Link>
            <span style={{ color: "#374151" }}>|</span>
            <span style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37" }}>Analytics</span>
          </div>
          <Link href="/" style={{ color: "#9ca3af", fontSize: "0.875rem", textDecoration: "none" }}>Back to Site</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.25rem" }}>Analytics</h1>
          <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>Platform performance overview</p>
        </div>

        {/* Revenue overview */}
        <div style={{ marginBottom: "2.5rem" }}>
          <SectionHeader>Revenue Overview</SectionHeader>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            <StatCard label="Total Deposits Collected" value={formatNaira(overview.totalDeposits)} />
            <StatCard label="Promoter Payouts" value={formatNaira(overview.promoterPayouts)} color="#f59e0b" />
            <StatCard label="BOOKT Net Earnings" value={formatNaira(overview.netEarnings)} color="#10b981" />
            <StatCard label="Total Contract Value" value={formatNaira(overview.totalRevenue)} sub="Deposits + balance due" color="#9ca3af" />
          </div>
        </div>

        {/* Bookings overview */}
        <div style={{ marginBottom: "2.5rem" }}>
          <SectionHeader>Bookings Overview</SectionHeader>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
            <StatCard label="Total Bookings" value={overview.totalBookings} />
            <StatCard label="Confirmed" value={overview.confirmedBookings} color="#10b981" />
            <StatCard label="Pending" value={overview.pendingBookings} color="#f59e0b" />
            <StatCard label="Cancelled" value={overview.cancelledBookings} color="#ef4444" />
            <StatCard
              label="This Week"
              value={overview.thisWeekBookings}
              sub={weekChange >= 0 ? `+${weekChange}% vs last week` : `${weekChange}% vs last week`}
              color={weekChange >= 0 ? "#10b981" : "#ef4444"}
            />
            <StatCard
              label="This Week Revenue"
              value={formatNaira(overview.thisWeekRevenue)}
              sub={revenueChange >= 0 ? `+${revenueChange}% vs last week` : `${revenueChange}% vs last week`}
              color={revenueChange >= 0 ? "#10b981" : "#ef4444"}
            />
          </div>
        </div>

        {/* Weekly trend chart */}
        <div style={{ marginBottom: "2.5rem" }}>
          <SectionHeader>Weekly Revenue Trend (Last 8 Weeks)</SectionHeader>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: "0.5rem", height: "160px" }}>
              {recentWeeks.map((w, i) => {
                const barHeight = maxRevenue > 0 ? Math.max((w.revenue / maxRevenue) * 140, w.bookings > 0 ? 4 : 0) : 0;
                const isLatest = i === recentWeeks.length - 1;
                return (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.375rem" }}>
                    {w.revenue > 0 && (
                      <span style={{ color: "#D4AF37", fontSize: "0.6rem", fontWeight: "bold", whiteSpace: "nowrap" }}>
                        {w.bookings}
                      </span>
                    )}
                    <div
                      title={`${w.label}: ${formatNaira(w.revenue)} (${w.bookings} bookings)`}
                      style={{
                        width: "100%",
                        height: `${barHeight}px`,
                        background: isLatest
                          ? "linear-gradient(to top, #D4AF37, rgba(212,175,55,0.6))"
                          : "linear-gradient(to top, rgba(212,175,55,0.5), rgba(212,175,55,0.2))",
                        borderRadius: "4px 4px 0 0",
                        transition: "height 0.3s",
                        minHeight: w.revenue > 0 ? "4px" : "0",
                        cursor: "default",
                      }}
                    />
                    <span style={{ color: "#6b7280", fontSize: "0.6rem", textAlign: "center", whiteSpace: "nowrap" }}>{w.label}</span>
                  </div>
                );
              })}
            </div>
            {recentWeeks.every(w => w.revenue === 0) && (
              <p style={{ color: "#4b5563", textAlign: "center", fontSize: "0.875rem", marginTop: "1rem" }}>No confirmed bookings in this period yet</p>
            )}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "2.5rem" }}>
          {/* Top Promoters */}
          <div>
            <SectionHeader>Top Promoters by Earnings</SectionHeader>
            <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", overflow: "hidden" }}>
              {topPromoters.length === 0 ? (
                <p style={{ color: "#4b5563", padding: "2rem", textAlign: "center", fontSize: "0.875rem" }}>No promoters yet</p>
              ) : (
                topPromoters.map((p, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.875rem 1.25rem", borderBottom: i < topPromoters.length - 1 ? "1px solid rgba(212,175,55,0.08)" : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <span style={{ color: i < 3 ? "#D4AF37" : "#6b7280", fontWeight: "bold", fontSize: "0.875rem", minWidth: "1.25rem" }}>#{i + 1}</span>
                      <div>
                        <p style={{ color: "#fff", fontSize: "0.875rem", fontWeight: "500" }}>{p.name || "—"}</p>
                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                          <span style={{ color: "#6b7280", fontSize: "0.7rem", fontFamily: "monospace" }}>{p.promoter_code}</span>
                          {p.promoter_tier && (
                            <span style={{ color: TIER_COLORS[p.promoter_tier] || "#9ca3af", fontSize: "0.65rem", textTransform: "capitalize", fontWeight: "bold" }}>
                              {p.promoter_tier}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ color: "#10b981", fontWeight: "bold", fontSize: "0.875rem" }}>{formatNaira(p.total_earnings || 0)}</p>
                      <p style={{ color: "#6b7280", fontSize: "0.7rem" }}>Bal: {formatNaira(p.wallet_balance || 0)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Clubs */}
          <div>
            <SectionHeader>Top Clubs by Revenue</SectionHeader>
            <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", overflow: "hidden" }}>
              {topClubs.length === 0 ? (
                <p style={{ color: "#4b5563", padding: "2rem", textAlign: "center", fontSize: "0.875rem" }}>No confirmed bookings yet</p>
              ) : (
                topClubs.map((c, i) => {
                  const barWidth = topClubs[0].revenue > 0 ? (c.revenue / topClubs[0].revenue) * 100 : 0;
                  return (
                    <div key={i} style={{ padding: "0.875rem 1.25rem", borderBottom: i < topClubs.length - 1 ? "1px solid rgba(212,175,55,0.08)" : "none" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem" }}>
                        <span style={{ color: "#fff", fontSize: "0.875rem", fontWeight: "500" }}>{c.name}</span>
                        <span style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "0.875rem" }}>{formatNaira(c.revenue)}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <div style={{ flex: 1, height: "4px", background: "rgba(212,175,55,0.1)", borderRadius: "2px" }}>
                          <div style={{ width: `${barWidth}%`, height: "100%", background: "#D4AF37", borderRadius: "2px" }} />
                        </div>
                        <span style={{ color: "#6b7280", fontSize: "0.7rem", whiteSpace: "nowrap" }}>{c.bookings} bookings</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Booking status breakdown */}
        <div style={{ marginBottom: "2.5rem" }}>
          <SectionHeader>Booking Status Breakdown</SectionHeader>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "0.75rem", padding: "1.5rem" }}>
            {statusBreakdown.map((s, i) => {
              const pct = overview.totalBookings > 0 ? Math.round((s.count / overview.totalBookings) * 100) : 0;
              const colors: Record<string, string> = { Confirmed: "#10b981", Pending: "#f59e0b", Cancelled: "#ef4444" };
              return (
                <div key={i} style={{ marginBottom: i < statusBreakdown.length - 1 ? "1.25rem" : 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                    <span style={{ color: colors[s.status], fontWeight: "bold", fontSize: "0.875rem" }}>{s.status}</span>
                    <span style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{s.count} ({pct}%)</span>
                  </div>
                  <div style={{ height: "8px", background: "rgba(255,255,255,0.05)", borderRadius: "4px" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: colors[s.status], borderRadius: "4px", transition: "width 0.5s" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick nav */}
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          {[
            { href: "/admin/bookings", label: "All Bookings" },
            { href: "/admin/promoters", label: "All Promoters" },
            { href: "/admin/promoters/settlements", label: "Settlements" },
            { href: "/admin/clubs", label: "Clubs" },
            { href: "/admin/wallet", label: "Wallet" },
            { href: "/admin/disputes", label: "Disputes" },
          ].map(l => (
            <Link key={l.href} href={l.href} style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.25)", color: "#D4AF37", padding: "0.625rem 1.25rem", borderRadius: "0.5rem", textDecoration: "none", fontSize: "0.875rem", fontWeight: "500" }}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
