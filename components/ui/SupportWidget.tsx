"use client";

import { useState, useRef, useEffect } from "react";

const WHATSAPP_NUMBER = "2349135945211";

const FAQS = [
  {
    q: "How does booking work?",
    a: "Choose a club, pick your table and date, then pay a 20% deposit via Paystack. The balance is paid at the venue on the night. You'll get an instant confirmation with your booking reference.",
  },
  {
    q: "Where's my booking?",
    a: "Go to 'My Bookings' and log in with the email or phone number you used when booking. You'll see all your reservations and their status.",
    link: { label: "View My Bookings →", href: "/customer/login" },
  },
  {
    q: "Can I cancel my booking?",
    a: "Yes — cancellations are free up to 24 hours before your booking date. Contact us via WhatsApp for cancellation requests and we'll process your refund.",
  },
  {
    q: "What's the deposit amount?",
    a: "The deposit is 20% of the table minimum spend. The remaining 80% is paid directly at the venue on the night.",
  },
  {
    q: "How do I become a promoter?",
    a: "Register as a promoter to earn 10–20% commission on every booking through your referral link. It's free to join.",
    link: { label: "Become a Promoter →", href: "/promoter/register" },
  },
  {
    q: "I have a complaint / dispute",
    a: "We're sorry to hear that. Log in to your bookings page and tap 'Raise Dispute' on the relevant booking, or reach us directly on WhatsApp.",
    link: { label: "My Bookings →", href: "/customer/login" },
  },
];

type Message = { from: "user" | "bot"; text: string; link?: { label: string; href: string } };

const GREETING: Message = {
  from: "bot",
  text: "👋 Hey! I'm the BOOKT support assistant. Select a question below or type what you need help with.",
};

export default function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function handleFAQ(faq: typeof FAQS[0]) {
    setMessages(prev => [
      ...prev,
      { from: "user", text: faq.q },
      { from: "bot", text: faq.a, link: faq.link },
    ]);
  }

  function handleSend() {
    const text = input.trim();
    if (!text) return;
    setInput("");

    // Simple keyword matching
    const lower = text.toLowerCase();
    const match = FAQS.find(f =>
      lower.includes("cancel") && f.q.includes("cancel") ||
      lower.includes("deposit") && f.q.includes("deposit") ||
      lower.includes("booking") && f.q.includes("booking") ||
      lower.includes("promoter") && f.q.includes("promoter") ||
      lower.includes("dispute") && f.q.includes("dispute") ||
      lower.includes("refund") && f.q.includes("cancel") ||
      lower.includes("how") && f.q.includes("How does") ||
      lower.includes("where") && f.q.includes("Where")
    );

    setMessages(prev => [
      ...prev,
      { from: "user", text },
      match
        ? { from: "bot", text: match.a, link: match.link }
        : {
            from: "bot",
            text: "I'm not sure about that one. Tap below to chat with a human on WhatsApp and we'll sort it out right away 👇",
          },
    ]);
  }

  const openWhatsApp = () =>
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20BOOKT%2C%20I%20need%20help%20with%20my%20booking`,
      "_blank"
    );

  return (
    <>
      {/* Chat Panel */}
      {open && (
        <div style={{
          position: "fixed", bottom: "5.5rem", right: "1.5rem", zIndex: 1000,
          width: "min(360px, calc(100vw - 2rem))",
          background: "#0d0d0d", border: "1px solid rgba(212,175,55,0.3)",
          borderRadius: "1rem", boxShadow: "0 8px 40px rgba(0,0,0,0.7)",
          display: "flex", flexDirection: "column", overflow: "hidden",
          maxHeight: "520px",
        }}>
          {/* Header */}
          <div style={{ background: "#D4AF37", padding: "0.875rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ fontWeight: "bold", color: "#000", fontSize: "0.95rem" }}>BOOKT Support</p>
              <p style={{ color: "rgba(0,0,0,0.6)", fontSize: "0.7rem" }}>Typically replies instantly</p>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.25rem", color: "#000", lineHeight: 1 }}>✕</button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth: "85%",
                  background: m.from === "user" ? "#D4AF37" : "rgba(255,255,255,0.07)",
                  color: m.from === "user" ? "#000" : "#e5e7eb",
                  padding: "0.625rem 0.875rem",
                  borderRadius: m.from === "user" ? "1rem 1rem 0.25rem 1rem" : "1rem 1rem 1rem 0.25rem",
                  fontSize: "0.825rem", lineHeight: 1.5,
                }}>
                  {m.text}
                  {m.link && (
                    <a href={m.link.href} style={{ display: "block", marginTop: "0.4rem", color: "#D4AF37", fontWeight: "bold", fontSize: "0.75rem", textDecoration: "none" }}>
                      {m.link.label}
                    </a>
                  )}
                </div>
              </div>
            ))}

            {/* FAQ quick replies — show after greeting or when last message is from bot */}
            {messages[messages.length - 1]?.from === "bot" && messages.length < 4 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", marginTop: "0.25rem" }}>
                {FAQS.map((f, i) => (
                  <button key={i} onClick={() => handleFAQ(f)} style={{
                    background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.25)",
                    color: "#D4AF37", borderRadius: "9999px", padding: "0.4rem 0.875rem",
                    fontSize: "0.75rem", cursor: "pointer", textAlign: "left", fontWeight: "500",
                  }}>
                    {f.q}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: "0.75rem", borderTop: "1px solid rgba(212,175,55,0.1)", display: "flex", gap: "0.5rem" }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="Type a message..."
              style={{
                flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(212,175,55,0.2)",
                borderRadius: "9999px", padding: "0.5rem 1rem", color: "#fff", fontSize: "0.825rem", outline: "none",
              }}
            />
            <button onClick={handleSend} style={{ background: "#D4AF37", border: "none", borderRadius: "9999px", width: "2.25rem", height: "2.25rem", cursor: "pointer", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              ➤
            </button>
          </div>

          {/* WhatsApp fallback */}
          <button onClick={openWhatsApp} style={{
            background: "#25D366", border: "none", padding: "0.75rem", cursor: "pointer",
            color: "#fff", fontWeight: "bold", fontSize: "0.8rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
          }}>
            <span>💬</span> Chat with a human on WhatsApp
          </button>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: "fixed", bottom: "1.5rem", right: "1.5rem", zIndex: 1000,
          width: "3.5rem", height: "3.5rem", borderRadius: "9999px",
          background: open ? "#111" : "#D4AF37",
          border: open ? "2px solid #D4AF37" : "none",
          cursor: "pointer", boxShadow: "0 4px 20px rgba(212,175,55,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.5rem", transition: "all 0.3s",
        }}
      >
        {open ? <span style={{ color: "#D4AF37", fontSize: "1.25rem" }}>✕</span> : "💬"}
      </button>
    </>
  );
}
