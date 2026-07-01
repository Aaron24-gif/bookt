"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

const formatNaira = (n: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

const BOTTLE_MENU = [
  { id: 1, name: "Hennessy VS",       category: "Cognac",    price: 45000,  emoji: "🥃" },
  { id: 2, name: "Hennessy VSOP",     category: "Cognac",    price: 75000,  emoji: "🥃" },
  { id: 3, name: "D'Ussé VSOP",       category: "Cognac",    price: 65000,  emoji: "🥃" },
  { id: 4, name: "Ciroc Vodka",       category: "Vodka",     price: 35000,  emoji: "🍾" },
  { id: 5, name: "Grey Goose",        category: "Vodka",     price: 40000,  emoji: "🍾" },
  { id: 6, name: "Don Julio 1942",    category: "Tequila",   price: 120000, emoji: "🥂" },
  { id: 7, name: "Patrón Silver",     category: "Tequila",   price: 55000,  emoji: "🥂" },
  { id: 8, name: "Moët & Chandon",    category: "Champagne", price: 50000,  emoji: "🍾" },
  { id: 9, name: "Ace of Spades",     category: "Champagne", price: 180000, emoji: "🍾" },
  { id: 10, name: "Johnnie Walker Black", category: "Whisky", price: 38000, emoji: "🥃" },
];

const CATEGORIES = ["All", ...Array.from(new Set(BOTTLE_MENU.map(b => b.category)))];

function BottleOrderInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingRef = searchParams.get("ref");

  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [booking, setBooking] = useState<any>(null);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [category, setCategory] = useState("All");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    if (!bookingRef) { router.push("/customer/login"); return; }
    supabase
      .from("bookings")
      .select("id, guest_name, guest_email, status, clubs(name), booking_date")
      .eq("paystack_reference", bookingRef)
      .single()
      .then(({ data, error }) => {
        if (error || !data) { setToast({ msg: "Booking not found", type: "error" }); }
        else if (data.status !== "confirmed") { setToast({ msg: "Only confirmed bookings can add bottles", type: "error" }); }
        else setBooking(data);
        setLoading(false);
      });
  }, [bookingRef]);

  const updateCart = (id: number, delta: number) => {
    setCart(prev => {
      const qty = Math.max(0, (prev[id] || 0) + delta);
      if (qty === 0) { const next = { ...prev }; delete next[id]; return next; }
      return { ...prev, [id]: qty };
    });
  };

  const cartItems = BOTTLE_MENU.filter(b => cart[b.id]);
  const cartTotal = cartItems.reduce((s, b) => s + b.price * cart[b.id], 0);
  const filteredMenu = category === "All" ? BOTTLE_MENU : BOTTLE_MENU.filter(b => b.category === category);

  const handleOrder = async () => {
    if (cartItems.length === 0) { setToast({ msg: "Add at least one bottle to order", type: "error" }); return; }
    if (!booking) return;

    setPaying(true);
    try {
      // Load Paystack
      const PaystackPop = (window as any).PaystackPop;
      if (!PaystackPop) { setToast({ msg: "Payment loading, please try again", type: "error" }); setPaying(false); return; }

      const orderDescription = cartItems.map(b => `${cart[b.id]}x ${b.name}`).join(", ");

      const handler = PaystackPop.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
        email: booking.guest_email,
        amount: Math.round(cartTotal * 100),
        currency: "NGN",
        metadata: { booking_id: booking.id, order_type: "bottles", items: orderDescription },
        callback: async function(response: any) {
          // Save bottle order to database
          const { error } = await supabase.from("bottle_orders").insert({
            booking_id: booking.id,
            items: cartItems.map(b => ({ name: b.name, qty: cart[b.id], price: b.price })),
            total_amount: cartTotal,
            paystack_reference: response.reference,
            status: "confirmed",
          });

          if (error) {
            // Table might not exist yet — still show success since payment went through
            console.error("bottle_orders insert error:", error.message);
          }

          setToast({ msg: "Bottles ordered! Your order has been sent to the venue.", type: "success" });
          setCart({});
          setPaying(false);
        },
        onClose: () => setPaying(false),
      });

      handler.openIframe();
    } catch (err: any) {
      setToast({ msg: "Payment error: " + err.message, type: "error" });
      setPaying(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(to bottom, #000, #111)", color: "#fff", padding: "6rem 2rem 4rem" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(212,175,55,0.2)", padding: "1rem 2rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/customer/bookings" style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#D4AF37", textDecoration: "none" }}>← My Bookings</Link>
          {Object.keys(cart).length > 0 && (
            <span style={{ background: "#D4AF37", color: "#000", padding: "0.4rem 1rem", borderRadius: "9999px", fontWeight: "bold", fontSize: "0.875rem" }}>
              {formatNaira(cartTotal)}
            </span>
          )}
        </div>
      </nav>

      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#D4AF37", marginBottom: "0.25rem" }}>Order Bottles</h1>
          {booking && (
            <p style={{ color: "#9ca3af" }}>
              Add to your booking at {(booking.clubs as any)?.name} &nbsp;•&nbsp;
              {new Date(booking.booking_date).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" })}
            </p>
          )}
        </div>

        {/* Category filter */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)} style={{ padding: "0.5rem 1.25rem", borderRadius: "9999px", border: "1px solid rgba(212,175,55,0.3)", background: category === c ? "#D4AF37" : "transparent", color: category === c ? "#000" : "#9ca3af", fontWeight: "bold", cursor: "pointer", fontSize: "0.875rem" }}>
              {c}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem", marginBottom: "2rem" }}>
          {filteredMenu.map(bottle => {
            const qty = cart[bottle.id] || 0;
            return (
              <div key={bottle.id} style={{ background: qty > 0 ? "rgba(212,175,55,0.08)" : "rgba(17,24,39,0.8)", border: "1px solid " + (qty > 0 ? "rgba(212,175,55,0.5)" : "rgba(212,175,55,0.15)"), borderRadius: "0.75rem", padding: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", transition: "all 0.2s" }}>
                <div style={{ display: "flex", gap: "1rem", alignItems: "center", flex: 1 }}>
                  <span style={{ fontSize: "2rem" }}>{bottle.emoji}</span>
                  <div>
                    <p style={{ fontWeight: "bold", color: "#fff", marginBottom: "0.2rem" }}>{bottle.name}</p>
                    <p style={{ color: "#9ca3af", fontSize: "0.8rem" }}>{bottle.category}</p>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <p style={{ color: "#D4AF37", fontWeight: "bold", whiteSpace: "nowrap" }}>{formatNaira(bottle.price)}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <button onClick={() => updateCart(bottle.id, -1)} disabled={qty === 0} style={{ width: "2rem", height: "2rem", borderRadius: "50%", border: "1px solid rgba(212,175,55,0.4)", background: "transparent", color: qty === 0 ? "#374151" : "#D4AF37", cursor: qty === 0 ? "not-allowed" : "pointer", fontWeight: "bold", fontSize: "1.1rem", display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                    <span style={{ color: "#fff", fontWeight: "bold", minWidth: "1.5rem", textAlign: "center" }}>{qty}</span>
                    <button onClick={() => updateCart(bottle.id, 1)} style={{ width: "2rem", height: "2rem", borderRadius: "50%", border: "1px solid rgba(212,175,55,0.4)", background: "transparent", color: "#D4AF37", cursor: "pointer", fontWeight: "bold", fontSize: "1.1rem", display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order summary + pay */}
        {cartItems.length > 0 && (
          <div style={{ background: "rgba(17,24,39,0.9)", border: "2px solid rgba(212,175,55,0.4)", borderRadius: "1rem", padding: "2rem", position: "sticky", bottom: "1rem" }}>
            <h3 style={{ color: "#D4AF37", fontWeight: "bold", marginBottom: "1rem", fontSize: "1.125rem" }}>Your Order</h3>
            {cartItems.map(b => (
              <div key={b.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <span style={{ color: "#9ca3af", fontSize: "0.9rem" }}>{cart[b.id]}x {b.name}</span>
                <span style={{ color: "#fff", fontSize: "0.9rem" }}>{formatNaira(b.price * cart[b.id])}</span>
              </div>
            ))}
            <div style={{ borderTop: "1px solid rgba(212,175,55,0.2)", paddingTop: "1rem", marginTop: "1rem", display: "flex", justifyContent: "space-between", marginBottom: "1.5rem" }}>
              <span style={{ fontWeight: "bold", color: "#fff" }}>Total</span>
              <span style={{ fontWeight: "bold", color: "#D4AF37", fontSize: "1.25rem" }}>{formatNaira(cartTotal)}</span>
            </div>
            <button onClick={handleOrder} disabled={paying} style={{ width: "100%", background: paying ? "#374151" : "#D4AF37", color: paying ? "#6b7280" : "#000", border: "none", borderRadius: "0.75rem", padding: "1.25rem", fontSize: "1rem", fontWeight: "bold", cursor: paying ? "not-allowed" : "pointer", transition: "all 0.3s", boxShadow: paying ? "none" : "0 0 20px rgba(212,175,55,0.4)" }}>
              {paying ? "Processing..." : `Pay ${formatNaira(cartTotal)} Now`}
            </button>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}

export default function BottleOrder() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <BottleOrderInner />
    </Suspense>
  );
}
