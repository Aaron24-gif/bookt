"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

function BookingConfirmationInner() {
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");

  // Auto-store customer session from this booking so they can view history
  useEffect(() => {
    if (!ref) return;
    supabase
      .from("bookings")
      .select("guest_name, guest_email, guest_phone")
      .eq("paystack_reference", ref)
      .single()
      .then(({ data }) => {
        if (data) {
          localStorage.setItem("bookt_customer", JSON.stringify({
            name: data.guest_name,
            email: data.guest_email,
            phone: data.guest_phone,
          }));
        }
      });
  }, [ref]);

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", textAlign: "center" }}>
      {/* Success icon */}
      <div style={{ width: "5rem", height: "5rem", background: "#D4AF37", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.5rem", fontSize: "2.5rem", boxShadow: "0 0 40px rgba(212,175,55,0.5)" }}>
        ✓
      </div>

      <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "1rem" }}>Booking Confirmed!</h1>

      <p style={{ color: "#d1d5db", marginBottom: "0.5rem", fontSize: "1.125rem" }}>
        Your VIP table has been reserved.
      </p>
      <p style={{ color: "#9ca3af", marginBottom: "1.5rem" }}>
        Show your reference number at the venue. Balance is due at the door.
      </p>

      {ref && (
        <div style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.4)", borderRadius: "1rem", padding: "1rem 2rem", marginBottom: "2.5rem" }}>
          <p style={{ color: "#9ca3af", fontSize: "0.75rem", marginBottom: "0.25rem" }}>Booking Reference</p>
          <p style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "1.125rem", letterSpacing: "0.05em", fontFamily: "monospace" }}>{ref}</p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "100%", maxWidth: "22rem" }}>
        <Link
          href="/customer/bookings"
          style={{ display: "block", width: "100%", background: "#D4AF37", color: "#000", fontWeight: "bold", padding: "1rem", borderRadius: "0.75rem", textDecoration: "none", fontSize: "1rem", boxShadow: "0 0 20px rgba(212,175,55,0.3)", boxSizing: "border-box" }}
        >
          View My Bookings
        </Link>
        <Link
          href="/"
          style={{ display: "block", width: "100%", background: "transparent", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.4)", fontWeight: "bold", padding: "1rem", borderRadius: "0.75rem", textDecoration: "none", fontSize: "1rem", boxSizing: "border-box" }}
        >
          Book Another Table
        </Link>
      </div>
    </main>
  );
}

export default function BookingConfirmation() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <BookingConfirmationInner />
    </Suspense>
  );
}
