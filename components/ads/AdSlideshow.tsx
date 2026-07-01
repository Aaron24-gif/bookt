"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const ads = [
  {
    id: 1,
    title: "Cage Fridays",
    club: "Cage • Wuse 2",
    tag: "Every Friday",
    image: "https://images.unsplash.com/photo-1632008649281-0846891f76bd?w=1600&q=85&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "Tokyo Saturday Night",
    club: "Tokyo Nightlife • Wuse 2",
    tag: "Every Saturday",
    image: "https://images.unsplash.com/photo-1597313893052-ceb17933084a?w=1600&q=85&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "Fuego Weekend Turn Up",
    club: "Fuego • Wuse 2",
    tag: "Fri, Sat & Sun",
    image: "https://images.unsplash.com/photo-1708449530105-ea7d453a6f89?w=1600&q=85&auto=format&fit=crop",
  },
  {
    id: 4,
    title: "Magic City Saturdays",
    club: "Magic City • Wuse 2",
    tag: "Every Saturday",
    image: "https://images.unsplash.com/photo-1724055652202-53bfec92ee35?w=1600&q=85&auto=format&fit=crop",
  },
  {
    id: 5,
    title: "Moscow Underground — Members Only",
    club: "Moscow Underground • Wuse 2",
    tag: "Exclusive Access",
    image: "https://images.unsplash.com/photo-1578363927886-9ce6231232ae?w=1600&q=85&auto=format&fit=crop",
  },
];

export default function AdSlideshow() {
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % ads.length);
        setFade(true);
      }, 400);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const ad = ads[current];

  return (
    <div style={{ position: "relative", width: "100%", height: "340px", overflow: "hidden", borderTop: "1px solid rgba(212,175,55,0.15)", borderBottom: "1px solid rgba(212,175,55,0.15)" }}>

      {/* Background image with fade */}
      <img
        key={ad.id}
        src={ad.image}
        alt={ad.title}
        style={{
          position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
          opacity: fade ? 1 : 0, transition: "opacity 0.4s ease",
        }}
      />

      {/* Gradient overlay — strong on left, fades right */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to right, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.15) 100%)",
      }} />

      {/* "Book Now" pill — top left, floating above content */}
      <Link
        href="/clubs"
        style={{
          position: "absolute", top: "1.5rem", left: "2rem", zIndex: 20,
          background: "#D4AF37", color: "#000",
          padding: "0.4rem 1.1rem", borderRadius: "9999px",
          fontWeight: "bold", fontSize: "0.8rem", textDecoration: "none",
          letterSpacing: "0.05em", textTransform: "uppercase",
          boxShadow: "0 2px 12px rgba(212,175,55,0.5)",
          display: "inline-flex", alignItems: "center", gap: "0.35rem",
        }}
      >
        <span style={{ fontSize: "0.7rem" }}>▶</span> Book Now
      </Link>

      {/* Slide content — bottom left */}
      <div
        style={{
          position: "absolute", bottom: "2.5rem", left: "2rem", zIndex: 10,
          opacity: fade ? 1 : 0, transform: fade ? "translateY(0)" : "translateY(8px)",
          transition: "opacity 0.4s ease, transform 0.4s ease",
        }}
      >
        {/* Tag pill */}
        <span style={{
          display: "inline-block", background: "rgba(212,175,55,0.15)",
          border: "1px solid rgba(212,175,55,0.4)", color: "#D4AF37",
          fontSize: "0.7rem", fontWeight: "bold", letterSpacing: "0.08em",
          textTransform: "uppercase", padding: "0.2rem 0.75rem",
          borderRadius: "9999px", marginBottom: "0.6rem",
        }}>
          {ad.tag}
        </span>

        <h3 style={{
          fontSize: "clamp(1.5rem, 4vw, 2.25rem)", fontWeight: "bold",
          color: "#fff", lineHeight: 1.2, marginBottom: "0.35rem",
          textShadow: "0 2px 8px rgba(0,0,0,0.6)",
        }}>
          {ad.title}
        </h3>

        <p style={{ color: "rgba(212,175,55,0.9)", fontSize: "1rem", fontWeight: "500" }}>
          {ad.club}
        </p>
      </div>

      {/* Dot indicators — bottom right */}
      <div style={{
        position: "absolute", bottom: "1.5rem", right: "1.75rem", zIndex: 20,
        display: "flex", gap: "0.4rem", alignItems: "center",
      }}>
        {ads.map((_, i) => (
          <button
            key={i}
            onClick={() => { setFade(false); setTimeout(() => { setCurrent(i); setFade(true); }, 300); }}
            style={{
              width: i === current ? "1.75rem" : "0.5rem",
              height: "0.5rem",
              borderRadius: "9999px",
              background: i === current ? "#D4AF37" : "rgba(255,255,255,0.35)",
              border: "none", cursor: "pointer",
              transition: "all 0.3s",
              padding: 0,
            }}
          />
        ))}
      </div>
    </div>
  );
}
