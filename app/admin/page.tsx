"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalClubs: 0,
    totalBookings: 0,
    totalPromoters: 0,
    revenue: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      const { count: clubsCount } = await supabase.from("clubs").select("*", { count: "exact", head: true });
      const { count: bookingsCount } = await supabase.from("bookings").select("*", { count: "exact", head: true });
      const { count: promotersCount } = await supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "promoter");
      
      const { data: revenueData } = await supabase.from("bookings").select("total_price");
      const totalRevenue = revenueData?.reduce((sum, booking) => sum + booking.total_price, 0) || 0;

      setStats({
        totalClubs: clubsCount || 0,
        totalBookings: bookingsCount || 0,
        totalPromoters: promotersCount || 0,
        revenue: totalRevenue,
      });
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/" style={{ fontSize: "2rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>BOOKT Admin</Link>
          <Link href="/" style={{ color: "#D4AF37", textDecoration: "none" }}>Back to Site</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "3rem", textAlign: "center" }}>Admin Dashboard</h1>

        {/* Stats Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "2rem", marginBottom: "3rem" }}>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Total Clubs</p>
            <p style={{ fontSize: "3rem", fontWeight: "bold", color: "#D4AF37" }}>{stats.totalClubs}</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Total Bookings</p>
            <p style={{ fontSize: "3rem", fontWeight: "bold", color: "#D4AF37" }}>{stats.totalBookings}</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Total Promoters</p>
            <p style={{ fontSize: "3rem", fontWeight: "bold", color: "#D4AF37" }}>{stats.totalPromoters}</p>
          </div>
          <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Total Revenue</p>
            <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#D4AF37" }}>₦{stats.revenue.toLocaleString()}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
          <Link href="/admin/clubs" style={{ background: "rgba(212,175,55,0.1)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textDecoration: "none", color: "#fff", textAlign: "center", transition: "all 0.3s" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🏢</div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>Manage Clubs</h2>
            <p style={{ color: "#9ca3af" }}>Add, edit, or remove clubs</p>
          </Link>
          <Link href="/admin/ads" style={{ background: "rgba(212,175,55,0.1)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textDecoration: "none", color: "#fff", textAlign: "center", transition: "all 0.3s" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📢</div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>Manage Ads</h2>
            <p style={{ color: "#9ca3af" }}>Update slideshow banners</p>
          </Link>
          <Link href="/admin/bookings" style={{ background: "rgba(212,175,55,0.1)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textDecoration: "none", color: "#fff", textAlign: "center", transition: "all 0.3s" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📋</div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>View Bookings</h2>
            <p style={{ color: "#9ca3af" }}>Manage all reservations</p>
          </Link>
          <Link href="/admin/analytics" style={{ background: "rgba(212,175,55,0.1)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textDecoration: "none", color: "#fff", textAlign: "center", transition: "all 0.3s" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📊</div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>Analytics</h2>
            <p style={{ color: "#9ca3af" }}>Revenue, trends & performance</p>
          </Link>
          <Link href="/admin/disputes" style={{ background: "rgba(212,175,55,0.1)", border: "2px solid #D4AF37", borderRadius: "1rem", padding: "2rem", textDecoration: "none", color: "#fff", textAlign: "center", transition: "all 0.3s" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⚠️</div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>Disputes</h2>
            <p style={{ color: "#9ca3af" }}>Review & resolve customer issues</p>
          </Link>
        </div>
      </div>
    </main>
  );
}