"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

function PromoterSuccessInner() {
  const searchParams = useSearchParams();
  const [copied, setCopied] = useState(false);
  const promoterCode = searchParams.get("code") || "";

  // Auto-store promoter session in localStorage so they're logged in immediately
  useEffect(() => {
    if (!promoterCode) return;
    supabase
      .from("users")
      .select("id, full_name, promoter_code, promoter_tier, phone")
      .eq("promoter_code", promoterCode)
      .eq("role", "promoter")
      .single()
      .then(({ data }) => {
        if (data) {
          localStorage.setItem("bookt_promoter", JSON.stringify({
            id: data.id,
            full_name: data.full_name,
            promoter_code: data.promoter_code,
            promoter_tier: data.promoter_tier,
            phone: data.phone,
          }));
        }
      });
  }, [promoterCode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(promoterCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(to bottom, #000, #111)",
      color: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem"
    }}>
      <div style={{ 
        maxWidth: "500px", 
        width: "100%",
        background: "rgba(17,24,39,0.9)",
        border: "2px solid #D4AF37",
        borderRadius: "1.5rem",
        padding: "2.5rem",
        textAlign: "center",
        boxShadow: "0 0 40px rgba(212,175,55,0.3)"
      }}>
        {/* Success Icon */}
        <div style={{ 
          width: "100px", 
          height: "100px", 
          background: "#10b981",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 2rem",
          fontSize: "3.5rem",
          animation: "scaleIn 0.3s ease-out"
        }}>
          ✓
        </div>

        <h1 style={{ 
          fontSize: "2rem", 
          fontWeight: "bold", 
          color: "#D4AF37",
          marginBottom: "0.5rem"
        }}>
          Registration Successful!
        </h1>

        <p style={{ color: "#9ca3af", marginBottom: "1.5rem", fontSize: "0.95rem" }}>
          Your Promoter Code:
        </p>

        {/* Copyable Code Box - Click to Copy */}
        <div 
          onClick={handleCopy}
          style={{ 
            background: "rgba(212,175,55,0.15)",
            border: "2px dashed #D4AF37",
            borderRadius: "1rem",
            padding: "2rem 1.5rem",
            marginBottom: "2rem",
            cursor: "pointer",
            transition: "all 0.3s",
            position: "relative"
          }}
          onMouseEnter={(e) => {
            (e.target as HTMLElement).style.background = "rgba(212,175,55,0.25)";
            (e.target as HTMLElement).style.transform = "scale(1.02)";
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLElement).style.background = "rgba(212,175,55,0.15)";
            (e.target as HTMLElement).style.transform = "scale(1)";
          }}
        >
          <p style={{
            fontSize: "1.5rem",
            fontWeight: "bold",
            color: "#D4AF37",
            marginBottom: "0.75rem",
            fontFamily: "monospace",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            wordBreak: "break-all"
          }}>
            {promoterCode}
          </p>
          <p style={{ 
            color: copied ? "#10b981" : "#D4AF37", 
            fontSize: "0.95rem",
            fontWeight: "bold",
            transition: "color 0.3s"
          }}>
            {copied ? "✓ Copied to Clipboard!" : "Click to Copy Code"}
          </p>
        </div>

        {/* Next Steps */}
        <div style={{ 
          background: "rgba(16,185,129,0.1)",
          border: "1px solid rgba(16,185,129,0.3)",
          borderRadius: "0.75rem",
          padding: "1.5rem",
          marginBottom: "2rem",
          textAlign: "left"
        }}>
          <h3 style={{ color: "#10b981", fontSize: "1.125rem", marginBottom: "1rem", fontWeight: "bold" }}>
            Next Steps:
          </h3>
          <ol style={{ color: "#9ca3af", lineHeight: 2, paddingLeft: "1.5rem", margin: 0, fontSize: "0.9rem" }}>
            <li>Share your promoter code with clients</li>
            <li>Clients use your code when booking</li>
            <li>Earn 10-20% commission instantly</li>
            <li>Track earnings in your dashboard</li>
          </ol>
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <Link
            href="/promoter/dashboard"
            style={{
              display: "block",
              width: "100%",
              background: "#D4AF37",
              color: "#000",
              padding: "1.25rem",
              borderRadius: "0.75rem",
              fontWeight: "bold",
              fontSize: "1.125rem",
              textDecoration: "none",
              textAlign: "center",
              transition: "all 0.3s"
            }}
          >
            Go to Dashboard →
          </Link>
          
          <button
            onClick={() => window.location.href = "/"}
            style={{
              background: "transparent",
              color: "#9ca3af",
              border: "1px solid rgba(212,175,55,0.3)",
              padding: "1rem",
              borderRadius: "0.75rem",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "1rem"
            }}
          >
            Back to Home
          </button>
        </div>
      </div>

    </main>
  );
}

export default function PromoterSuccess() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <PromoterSuccessInner />
    </Suspense>
  );
}