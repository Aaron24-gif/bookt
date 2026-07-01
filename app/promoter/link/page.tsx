"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PromoterLink() {
  const router = useRouter();
  const [promoter, setPromoter] = useState<any>(null);
  const [copied, setCopied] = useState<"link" | "code" | null>(null);
  const [referralLink, setReferralLink] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("bookt_promoter");
    if (!stored) { router.push("/promoter/login"); return; }
    const pr = JSON.parse(stored);
    setPromoter(pr);
    setReferralLink(window.location.origin + "/?ref=" + pr.promoter_code);
  }, []);

  const copyToClipboard = (text: string, type: "link" | "code") => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2500);
  };

  const shareWhatsApp = () => {
    const msg = `Book VIP tables at Abuja's hottest clubs! 🔥\n\nUse my exclusive BOOKT link:\n${referralLink}\n\nOr enter my code at checkout: *${promoter?.promoter_code?.toUpperCase()}*`;
    window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
  };

  const shareGeneral = () => {
    if (navigator.share) {
      navigator.share({ title: "BOOKT — Book VIP Tables", text: "Use my link to book VIP tables at Abuja's best clubs!", url: referralLink });
    } else {
      copyToClipboard(referralLink, "link");
    }
  };

  if (!promoter) return null;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "700px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/promoter/dashboard" style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>← Dashboard</Link>
          <span style={{ color: "#9ca3af", fontSize: "0.875rem" }}>My Referral Tools</span>
        </div>
      </nav>

      <div style={{ maxWidth: "700px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.5rem" }}>My Referral Link</h1>
          <p style={{ color: "#9ca3af" }}>Share this link to earn commission on every booking</p>
        </div>

        {/* Referral Link Box */}
        <div style={{ background: "rgba(17,24,39,0.9)", border: "2px solid rgba(212,175,55,0.4)", borderRadius: "1rem", padding: "2rem", marginBottom: "2rem" }}>
          <p style={{ color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>Your Referral Link</p>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ flex: 1, background: "rgba(31,41,55,0.8)", borderRadius: "0.75rem", padding: "1rem", wordBreak: "break-all", minWidth: "0" }}>
              <p style={{ color: "#D4AF37", fontFamily: "monospace", fontSize: "0.9rem" }}>{referralLink}</p>
            </div>
            <button
              onClick={() => copyToClipboard(referralLink, "link")}
              style={{ background: copied === "link" ? "#10b981" : "#D4AF37", color: "#000", border: "none", borderRadius: "0.75rem", padding: "1rem 1.5rem", fontWeight: "bold", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.3s", flexShrink: 0 }}
            >
              {copied === "link" ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </div>

        {/* Promoter Code Box */}
        <div style={{ background: "rgba(17,24,39,0.9)", border: "1px solid rgba(212,175,55,0.3)", borderRadius: "1rem", padding: "2rem", marginBottom: "2rem" }}>
          <p style={{ color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>Your Promoter Code</p>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <div style={{ flex: 1, background: "rgba(31,41,55,0.8)", borderRadius: "0.75rem", padding: "1rem 1.5rem" }}>
              <p style={{ color: "#D4AF37", fontFamily: "monospace", fontSize: "1.5rem", fontWeight: "bold", letterSpacing: "0.15em", textTransform: "uppercase" }}>{promoter.promoter_code}</p>
            </div>
            <button
              onClick={() => copyToClipboard(promoter.promoter_code, "code")}
              style={{ background: copied === "code" ? "#10b981" : "transparent", color: copied === "code" ? "#000" : "#D4AF37", border: "2px solid " + (copied === "code" ? "#10b981" : "rgba(212,175,55,0.5)"), borderRadius: "0.75rem", padding: "1rem 1.5rem", fontWeight: "bold", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.3s", flexShrink: 0 }}
            >
              {copied === "code" ? "Copied!" : "Copy Code"}
            </button>
          </div>
          <p style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "0.75rem" }}>Clients can also enter this code at checkout</p>
        </div>

        {/* Share Buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2.5rem" }}>
          <button
            onClick={shareWhatsApp}
            style={{ background: "#16a34a", color: "#fff", border: "none", borderRadius: "0.75rem", padding: "1.25rem", fontWeight: "bold", cursor: "pointer", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
          >
            📲 Share on WhatsApp
          </button>
          <button
            onClick={shareGeneral}
            style={{ background: "rgba(17,24,39,0.8)", color: "#D4AF37", border: "2px solid rgba(212,175,55,0.4)", borderRadius: "0.75rem", padding: "1.25rem", fontWeight: "bold", cursor: "pointer", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
          >
            🔗 Share Link
          </button>
        </div>

        {/* Tips */}
        <div style={{ background: "rgba(212,175,55,0.05)", border: "1px solid rgba(212,175,55,0.15)", borderRadius: "1rem", padding: "1.5rem" }}>
          <h3 style={{ color: "#D4AF37", fontWeight: "bold", marginBottom: "1rem" }}>Tips to Maximize Earnings</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {[
              "Send your link directly in WhatsApp to clients planning a night out",
              "Add it to your Instagram bio for passive earning",
              "Share before weekends when clubs are busy",
              "Tell clients to use your code if they book directly on the site",
              "Follow up after a booking — a happy client books again",
            ].map((tip, i) => (
              <li key={i} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                <span style={{ color: "#D4AF37", fontSize: "1rem", flexShrink: 0, marginTop: "0.1rem" }}>→</span>
                <p style={{ color: "#9ca3af", fontSize: "0.875rem", lineHeight: 1.5 }}>{tip}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
