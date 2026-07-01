"use client";

import { useEffect } from "react";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  onClose: () => void;
}

export default function Toast({ message, type = "success", onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: { bg: "rgba(16,185,129,0.15)", border: "rgba(16,185,129,0.5)", text: "#10b981", icon: "✓" },
    error:   { bg: "rgba(239,68,68,0.15)",  border: "rgba(239,68,68,0.5)",  text: "#ef4444", icon: "✕" },
    info:    { bg: "rgba(212,175,55,0.15)", border: "rgba(212,175,55,0.5)", text: "#D4AF37", icon: "ℹ" },
  };
  const c = colors[type];

  return (
    <div style={{
      position: "fixed", bottom: "2rem", left: "50%", transform: "translateX(-50%)",
      zIndex: 9999, background: c.bg, border: "1px solid " + c.border,
      borderRadius: "0.75rem", padding: "1rem 1.5rem",
      display: "flex", alignItems: "center", gap: "0.75rem",
      backdropFilter: "blur(10px)", boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      minWidth: "280px", maxWidth: "90vw",
      animation: "slideUp 0.3s ease-out"
    }}>
      <span style={{ color: c.text, fontWeight: "bold", fontSize: "1.1rem", flexShrink: 0 }}>{c.icon}</span>
      <p style={{ color: "#fff", fontSize: "0.95rem", flex: 1, margin: 0 }}>{message}</p>
      <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#6b7280", cursor: "pointer", fontSize: "1.1rem", flexShrink: 0, padding: 0, lineHeight: 1 }}>✕</button>
      <style>{`@keyframes slideUp { from { opacity:0; transform:translateX(-50%) translateY(1rem); } to { opacity:1; transform:translateX(-50%) translateY(0); } }`}</style>
    </div>
  );
}
