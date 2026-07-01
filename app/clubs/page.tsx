"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

function ClubsPageInner() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [clubs, setClubs] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const ref = searchParams.get("ref") || (typeof window !== "undefined" ? localStorage.getItem("promoterRef") : "");

  useEffect(() => {
    async function fetchClubs() {
      const { data } = await supabase
        .from("clubs")
        .select("*")
        .eq("is_active", true)
        .order("rating", { ascending: false });
      if (data) setClubs(data);
      setLoading(false);
    }
    fetchClubs();
  }, []);

  const filtered = clubs.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.location?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href={ref ? `/?ref=${ref}` : "/"} style={{ fontSize: "1.75rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none", letterSpacing: "0.2em" }}>BOOKT</Link>
          <Link href={ref ? `/?ref=${ref}` : "/"} style={{ color: "#D4AF37", textDecoration: "none", fontSize: "0.9rem" }}>← Home</Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.75rem" }}>
            Abuja's Best Clubs
          </h1>
          <p style={{ color: "#9ca3af", fontSize: "1.1rem", marginBottom: "2rem" }}>
            Book your VIP table at the hottest venues
          </p>

          {/* Search */}
          <div style={{ maxWidth: "480px", margin: "0 auto", position: "relative" }}>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by club name or location..."
              style={{ width: "100%", background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "9999px", padding: "0.875rem 1.5rem", color: "#fff", fontSize: "1rem", outline: "none", boxSizing: "border-box" }}
            />
          </div>
        </div>

        {/* Clubs grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#6b7280" }}>
            <p style={{ fontSize: "1.25rem" }}>No clubs found</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "2rem" }}>
            {filtered.map(club => (
              <Link
                key={club.id}
                href={`/club/${club.id}${ref ? `?ref=${ref}` : ""}`}
                style={{ textDecoration: "none", color: "inherit", display: "block" }}
              >
                <div style={{ background: "rgba(17,24,39,0.8)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "1rem", overflow: "hidden", transition: "all 0.3s", cursor: "pointer" }}>
                  {/* Club image */}
                  <div style={{ height: "200px", background: "#1f2937", position: "relative", overflow: "hidden" }}>
                    {club.image_url
                      ? <img src={club.image_url} alt={club.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "rgba(212,175,55,0.3)", fontSize: "3rem" }}>🏛</div>
                    }
                    {club.rating && (
                      <div style={{ position: "absolute", top: "1rem", right: "1rem", background: "#D4AF37", color: "#000", padding: "0.3rem 0.75rem", borderRadius: "9999px", fontWeight: "bold", fontSize: "0.8rem" }}>
                        ★ {club.rating}
                      </div>
                    )}
                  </div>

                  {/* Club info */}
                  <div style={{ padding: "1.5rem" }}>
                    <h2 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#fff", marginBottom: "0.4rem" }}>{club.name}</h2>
                    <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "0.75rem" }}>{club.location}</p>
                    {club.description && (
                      <p style={{ color: "#6b7280", fontSize: "0.8rem", marginBottom: "1rem", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {club.description}
                      </p>
                    )}
                    <div style={{ background: "#D4AF37", color: "#000", padding: "0.6rem 1rem", borderRadius: "0.5rem", fontWeight: "bold", fontSize: "0.875rem", textAlign: "center" }}>
                      Book VIP Table →
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function ClubsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ClubsPageInner />
    </Suspense>
  );
}
