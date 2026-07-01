"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Toast from "@/components/ui/Toast";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function ChatPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref) { router.push("/customer/login"); return; }
    loadBooking();
  }, [ref]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadBooking() {
    const { data, error } = await supabase
      .from("bookings")
      .select("id, guest_name, guest_email, booking_date, status, paystack_reference, clubs(name)")
      .eq("paystack_reference", ref)
      .single();

    if (error || !data) {
      router.push("/customer/login");
      return;
    }

    setBooking(data);
    await loadMessages(data.id);
    subscribeMessages(data.id);
    setLoading(false);
  }

  async function loadMessages(bookingId: number) {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("booking_id", bookingId)
      .order("created_at", { ascending: true });
    if (data) setMessages(data);
  }

  function subscribeMessages(bookingId: number) {
    const channel = supabase
      .channel(`messages-customer-${bookingId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `booking_id=eq.${bookingId}` },
        (payload) => {
          setMessages((prev) => {
            if (prev.find((m) => m.id === payload.new.id)) return prev;
            return [...prev, payload.new];
          });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }

  async function handleSend() {
    if (!content.trim() || !booking) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      booking_id: booking.id,
      sender_type: "customer",
      content: content.trim(),
      read: false,
    });
    if (error) {
      setToast({ msg: "Failed to send message. Please try again.", type: "error" });
    } else {
      setContent("");
    }
    setSending(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (loading) return <LoadingSpinner />;

  const clubName = (booking?.clubs as any)?.name || "Venue";

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", display: "flex", flexDirection: "column" }}>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "700px", margin: "0 auto", display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/customer/bookings" style={{ color: "#9ca3af", textDecoration: "none", fontSize: "0.875rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
            ← My Bookings
          </Link>
          <span style={{ color: "rgba(212,175,55,0.4)" }}>|</span>
          <span style={{ color: "#D4AF37", fontWeight: "bold", fontSize: "1rem" }}>Chat · {clubName}</span>
        </div>
      </nav>

      {/* Chat container */}
      <div style={{ maxWidth: "700px", margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", paddingTop: "4rem", paddingBottom: "5rem", flex: 1 }}>
        {/* Messages area */}
        <div style={{ overflowY: "auto", maxHeight: "calc(100vh - 280px)", padding: "1.5rem 1.5rem 0.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {messages.length === 0 ? (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "4rem 1rem", textAlign: "center" }}>
              <p style={{ color: "#6b7280", fontSize: "0.95rem" }}>No messages yet. Send a message to the venue.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isCustomer = msg.sender_type === "customer";
              return (
                <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: isCustomer ? "flex-end" : "flex-start" }}>
                  <div style={{
                    maxWidth: "72%",
                    background: isCustomer ? "#D4AF37" : "rgba(31,41,55,0.9)",
                    color: isCustomer ? "#000" : "#fff",
                    padding: "0.625rem 0.875rem",
                    borderRadius: isCustomer ? "1rem 1rem 0.25rem 1rem" : "1rem 1rem 1rem 0.25rem",
                    fontSize: "0.9rem",
                    lineHeight: "1.45",
                    wordBreak: "break-word",
                    border: isCustomer ? "none" : "1px solid rgba(255,255,255,0.08)",
                  }}>
                    {msg.content}
                  </div>
                  <span style={{ color: "#4b5563", fontSize: "0.7rem", marginTop: "0.25rem", paddingLeft: "0.25rem", paddingRight: "0.25rem" }}>
                    {formatTime(msg.created_at)}
                  </span>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />

          {/* Powered by footer inside chat area */}
          <div style={{ textAlign: "center", padding: "1rem 0 0.5rem" }}>
            <span style={{ color: "#374151", fontSize: "0.7rem", letterSpacing: "0.1em" }}>Powered by BOOKT</span>
          </div>
        </div>

        {/* Input area */}
        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(0,0,0,0.97)", borderTop: "1px solid rgba(212,175,55,0.15)", padding: "1rem 1.5rem" }}>
          <div style={{ maxWidth: "700px", margin: "0 auto", display: "flex", gap: "0.75rem", alignItems: "flex-end" }}>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              rows={1}
              style={{
                flex: 1,
                background: "rgba(17,24,39,0.8)",
                border: "1px solid rgba(212,175,55,0.25)",
                borderRadius: "0.75rem",
                color: "#fff",
                padding: "0.75rem 1rem",
                fontSize: "0.9rem",
                resize: "none",
                outline: "none",
                fontFamily: "inherit",
                lineHeight: "1.5",
                minHeight: "44px",
                maxHeight: "120px",
                overflowY: "auto",
              }}
            />
            <button
              onClick={handleSend}
              disabled={sending || !content.trim()}
              style={{
                background: sending || !content.trim() ? "rgba(212,175,55,0.3)" : "#D4AF37",
                color: "#000",
                border: "none",
                borderRadius: "0.75rem",
                padding: "0.75rem 1.25rem",
                fontWeight: "bold",
                fontSize: "0.875rem",
                cursor: sending || !content.trim() ? "not-allowed" : "pointer",
                flexShrink: 0,
                transition: "background 0.2s",
              }}
            >
              {sending ? "..." : "Send"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CustomerChatPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ChatPageInner />
    </Suspense>
  );
}
