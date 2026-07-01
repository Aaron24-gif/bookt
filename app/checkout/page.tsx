"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import Toast from "@/components/ui/Toast";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const formatNaira = (amount: number) => {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
};

function CheckoutInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const clubId = searchParams.get("club");
  const tableId = searchParams.get("table");
  const promoterRef = searchParams.get("ref");

  const [loading, setLoading] = useState(true);
  const [paystackLoading, setPaystackLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [club, setClub] = useState<any>(null);
  const [table, setTable] = useState<any>(null);
  const [promoter, setPromoter] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [basePrice, setBasePrice] = useState(0);
  const [booktFee, setBooktFee] = useState(0);
  const [promoterCommission, setPromoterCommission] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [deposit, setDeposit] = useState(0);
  const [selectedDrinks, setSelectedDrinks] = useState<{name:string;price:number}[]>([]);

  const formValuesRef = useRef({
    guestName: "",
    guestPhone: "",
    guestEmail: "",
    selectedDate: "",
    clubId: "",
    tableId: "",
    promoterId: "",
    basePrice: 0,
    booktFee: 0,
    promoterCommission: 0,
    totalPrice: 0,
    deposit: 0,
  });

  useEffect(() => {
    formValuesRef.current = {
      guestName,
      guestPhone,
      guestEmail,
      selectedDate,
      clubId: clubId || "",
      tableId: tableId || "",
      promoterId: promoter?.id || "",
      basePrice,
      booktFee,
      promoterCommission,
      totalPrice,
      deposit,
    };
  }, [guestName, guestPhone, guestEmail, selectedDate, clubId, tableId, promoter, basePrice, booktFee, promoterCommission, totalPrice, deposit]);

  useEffect(() => {
    // Read drinks selected on club page
    try {
      const saved = localStorage.getItem("bookt_selected_drinks");
      if (saved) setSelectedDrinks(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    async function fetchData() {
      if (!clubId || !tableId) return;

      const clubResponse = await supabase.from("clubs").select("*").eq("id", parseInt(clubId)).single();
      const tableResponse = await supabase.from("tables").select("*").eq("id", parseInt(tableId)).single();

      let promoterData = null;
      if (promoterRef) {
        const promoterResponse = await supabase
          .from("users")
          .select("id, full_name, promoter_tier")
          .eq("promoter_code", promoterRef)
          .eq("role", "promoter")
          .single();
        if (!promoterResponse.error) {
          promoterData = promoterResponse.data;
        }
      }

      if (clubResponse.error || tableResponse.error) {
        console.error("Fetch error:", clubResponse.error || tableResponse.error);
        setLoading(false);
        return;
      }

      if (clubResponse.data && tableResponse.data) {
        const clubData = clubResponse.data;
        const tableData = tableResponse.data;
        
        setClub(clubData);
        setTable(tableData);
        if (promoterData) setPromoter(promoterData);
        setBasePrice(tableData.min_spend);

        const base = tableData.min_spend;
        const platformFee = base * 0.10;
        
        let commissionRate = 0;
        if (promoterData?.promoter_tier === 1) commissionRate = 0.10;
        else if (promoterData?.promoter_tier === 2) commissionRate = 0.15;
        else if (promoterData?.promoter_tier === 3) commissionRate = 0.20;
        
        const promoterComm = base * commissionRate;
        const total = base + platformFee;
        const depositAmount = total * 0.20;

        setBooktFee(platformFee);
        setPromoterCommission(promoterComm);
        setTotalPrice(total);
        setDeposit(depositAmount);
      }
      setLoading(false);
    }
    fetchData();
  }, [clubId, tableId, promoterRef]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    document.head.appendChild(script);
  }, []);

  async function creditPromoterWallet(bookingId: number, amount: number) {
    if (!promoter?.id) return;

    try {
      const res = await fetch("/api/credit-wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promoterId: promoter.id,
          bookingId,
          amount,
          promoterTier: promoter.promoter_tier,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        console.error("❌ Wallet credit failed:", result.error);
      } else {
        console.log("✅ Wallet credited — Balance:", result.newBalance, "| Total earned:", result.newEarnings);
      }
    } catch (error: any) {
      console.error("❌ Error crediting promoter wallet:", error);
    }
  }

  const handlePaystackPayment = async () => {
    if (!guestName || !guestPhone || !guestEmail || !selectedDate) {
      setToast({ msg: "Please fill in all fields", type: "error" });
      return;
    }

    if (!club || !table) {
      setToast({ msg: "Invalid club or table selection. Please go back and try again.", type: "error" });
      return;
    }

    // ✅ VALIDATE table.min_spend EXISTS
    if (!table.min_spend || table.min_spend <= 0) {
      setToast({ msg: "Table price not set. Please contact support.", type: "error" });
      return;
    }

    setPaystackLoading(true);

    try {
      const PaystackPop = (window as any).PaystackPop;
      
      if (!PaystackPop) {
        setToast({ msg: "Paystack is loading, please try again", type: "error" });
        setPaystackLoading(false);
        return;
      }

      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
      if (!publicKey) {
        setToast({ msg: "Payment system not configured. Please contact support.", type: "error" });
        setPaystackLoading(false);
        return;
      }

      // ✅ CALCULATE WITH VALIDATION
      const baseAmount = table.min_spend;
      const booktPlatformFee = baseAmount * 0.10; // BOOKT's 10%
      
      // Validate calculation
      if (isNaN(booktPlatformFee) || booktPlatformFee <= 0) {
        setToast({ msg: "Error calculating fees. Please try again.", type: "error" });
        setPaystackLoading(false);
        return;
      }

      // Calculate promoter commission
      let promoterCommissionRate = 0;
      if (promoter?.promoter_tier === 1) promoterCommissionRate = 0.10;
      else if (promoter?.promoter_tier === 2) promoterCommissionRate = 0.15;
      else if (promoter?.promoter_tier === 3) promoterCommissionRate = 0.20;
      
      const promoterCommissionAmount = baseAmount * promoterCommissionRate;
      const totalAmount = baseAmount + booktPlatformFee;
      const depositAmount = totalAmount * 0.20;
      const totalCommission = booktPlatformFee + promoterCommissionAmount;

      // ✅ LOG VALUES FOR DEBUGGING
      console.log("💰 Payment Details:", {
        baseAmount,
        booktPlatformFee,
        promoterCommissionAmount,
        totalAmount,
        depositAmount,
        totalCommission,
        promoterTier: promoter?.promoter_tier
      });

      const handler = PaystackPop.setup({
        key: publicKey,
        email: guestEmail,
        amount: Math.round(depositAmount * 100),
        currency: "NGN",
        metadata: {
          club_id: clubId,
          table_id: tableId,
          promoter_id: promoter?.id || null,
        },
        callback: function(response: any) {
          (async () => {
            try {
              // Use ref values to avoid stale closure issues
              const vals = formValuesRef.current;
              const bookingData = {
                club_id: parseInt(clubId!),
                table_id: parseInt(tableId!),
                promoter_id: promoter?.id || null,
                booking_date: vals.selectedDate || selectedDate,
                base_price: baseAmount,
                platform_fee: booktPlatformFee,
                bookt_fee: booktPlatformFee, // ✅ ADD THIS LINE
                promoter_commission: promoterCommissionAmount,
                promoter_fee: promoterCommissionAmount, // ✅ ADD THIS LINE
                commission_total: totalCommission,
                total_price: totalAmount,
                deposit_paid: depositAmount,
                settlement_status: "pending",
                status: "confirmed",
                guest_name: vals.guestName || guestName,
                guest_phone: vals.guestPhone || guestPhone,
                guest_email: vals.guestEmail || guestEmail,
                paystack_reference: response.reference,
              };

              console.log("📝 Inserting booking:", bookingData);

              const { data: newBooking, error: bookingError } = await supabase
                .from("bookings")
                .insert(bookingData)
                .select()
                .single();

              if (bookingError) {
                console.error("❌ Booking error:", bookingError);
                throw bookingError;
              }

              console.log("✅ Booking created:", newBooking);

              // Credit promoter wallet
              if (promoter?.id && promoterCommissionAmount > 0) {
                await creditPromoterWallet(newBooking.id, promoterCommissionAmount);
              }

              // Send confirmation email (non-blocking — don't fail booking if email fails)
              fetch("/api/send-confirmation", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  guestName: vals.guestName || guestName,
                  guestEmail: vals.guestEmail || guestEmail,
                  clubName: club?.name || "Club",
                  tableName: table?.name || "VIP Table",
                  bookingDate: vals.selectedDate || selectedDate,
                  reference: response.reference,
                  depositPaid: depositAmount,
                  balanceDue: totalAmount - depositAmount,
                  selectedDrinks,
                }),
              }).catch(() => {}); // Silent fail — booking already confirmed
              // Clear selected drinks
              localStorage.removeItem("bookt_selected_drinks");

              window.location.href = `/booking/confirmation?ref=${response.reference}`;
            } catch (error: any) {
              console.error("❌ Error in callback:", error);
              setToast({ msg: "Error saving booking: " + error.message, type: "error" });
              setPaystackLoading(false);
            }
          })();
        },
        onClose: function() {
          setPaystackLoading(false);
        },
      });

      handler.openIframe();
      
    } catch (error: any) {
      console.error("Paystack error:", error);
      setToast({ msg: "Payment error: " + error.message, type: "error" });
      setPaystackLoading(false);
    }
  };

  if (loading) {
    return <main style={{minHeight:"100vh",background:"#000",display:"flex",alignItems:"center",justifyContent:"center"}}><p style={{color:"#D4AF37",fontSize:"1.25rem"}}>Loading checkout...</p></main>;
  }

  if (!club || !table) {
    return <main style={{minHeight:"100vh",background:"#000",display:"flex",alignItems:"center",justifyContent:"center"}}><p style={{color:"#ef4444",fontSize:"1.25rem"}}>Invalid booking details</p></main>;
  }

  return (
    <main style={{minHeight:"100vh",background:"linear-gradient(to bottom,#000,#111)",color:"#fff",padding:"6rem 2rem 4rem"}}>
      {/* Navbar with Logo */}
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:50,background:"rgba(0,0,0,0.95)",borderBottom:"1px solid rgba(212,175,55,0.2)",padding:"1rem 2rem"}}>
        <div style={{maxWidth:"1200px",margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <Link href="/" style={{display:"flex",alignItems:"center",textDecoration:"none"}}>
            <Image src="/logo/bookt-logo.png" alt="BOOKT" width={50} height={50} style={{objectFit:"contain"}} priority />
          </Link>
          <Link href="/" style={{color:"#D4AF37",textDecoration:"none",fontWeight:500,fontSize:"0.875rem"}}>Cancel</Link>
        </div>
      </nav>

      <div style={{maxWidth:"600px",margin:"0 auto"}}>
        {/* Header */}
        <div style={{textAlign:"center",marginBottom:"2.5rem"}}>
          <h1 style={{fontSize:"clamp(1.75rem,5vw,2.5rem)",fontWeight:"bold",color:"#D4AF37",marginBottom:"0.75rem"}}>Complete Your Booking</h1>
          <p style={{color:"#9ca3af",fontSize:"1rem"}}>Secure your VIP table in just a few steps</p>
        </div>

        {/* Promoter Info (if selected) */}
        {promoter && (
          <div style={{background:"rgba(212,175,55,0.1)",border:"1px solid rgba(212,175,55,0.3)",borderRadius:"1rem",padding:"1.5rem",marginBottom:"2rem",textAlign:"center"}}>
            <p style={{color:"#D4AF37",fontWeight:"bold",marginBottom:"0.25rem"}}>Your Promoter</p>
            <p style={{color:"#fff"}}>{promoter.full_name}</p>
            <p style={{color:"#9ca3af",fontSize:"0.875rem"}}>Tier {promoter.promoter_tier} • {promoter.promoter_tier * 10}% Commission</p>
          </div>
        )}

        {/* Booking Summary */}
        <div style={{background:"rgba(17,24,39,0.8)",border:"1px solid rgba(212,175,55,0.3)",borderRadius:"1rem",padding:"2rem",marginBottom:"2rem"}}>
          <h2 style={{fontSize:"1.5rem",fontWeight:"bold",color:"#D4AF37",marginBottom:"1.5rem",textAlign:"center"}}>Booking Summary</h2>
          <div style={{marginBottom:"1.5rem",paddingBottom:"1.5rem",borderBottom:"1px solid rgba(212,175,55,0.2)"}}>
            <p style={{fontSize:"1.25rem",fontWeight:"bold",color:"#fff",marginBottom:"0.25rem"}}>{club.name}</p>
            <p style={{color:"#9ca3af",fontSize:"0.875rem"}}>{table.name} • {new Date(selectedDate).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</p>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:"0.75rem",fontSize:"0.95rem"}}><span style={{color:"#9ca3af"}}>Table Minimum Spend</span><span style={{color:"#fff"}}>{formatNaira(basePrice)}</span></div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:"0.75rem",fontSize:"0.95rem"}}><span style={{color:"#9ca3af"}}>BOOKT Platform Fee</span><span style={{color:"#D4AF37"}}>10%</span></div>
          {promoterCommission > 0 && (
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:"0.75rem",fontSize:"0.95rem"}}>
              <span style={{color:"#9ca3af"}}>Promoter Commission</span>
              <span style={{color:"#10b981"}}>{formatNaira(promoterCommission)}</span>
            </div>
          )}
          {selectedDrinks.length > 0 && (
            <div style={{marginTop:"0.5rem",marginBottom:"0.5rem",padding:"0.875rem",background:"rgba(212,175,55,0.05)",borderRadius:"0.75rem",border:"1px solid rgba(212,175,55,0.15)"}}>
              <p style={{color:"#D4AF37",fontWeight:"bold",fontSize:"0.8rem",marginBottom:"0.625rem",textTransform:"uppercase",letterSpacing:"0.05em"}}>🍾 Requested Bottles (pay at venue)</p>
              {selectedDrinks.map((d, i) => (
                <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:"0.875rem",marginBottom:"0.35rem"}}>
                  <span style={{color:"#d1d5db"}}>{d.name}</span>
                  <span style={{color:"#9ca3af"}}>{formatNaira(d.price)}</span>
                </div>
              ))}
              <div style={{borderTop:"1px solid rgba(212,175,55,0.15)",marginTop:"0.5rem",paddingTop:"0.5rem",display:"flex",justifyContent:"space-between",fontSize:"0.875rem"}}>
                <span style={{color:"#9ca3af"}}>Bottles total</span>
                <span style={{color:"#D4AF37",fontWeight:"bold"}}>{formatNaira(selectedDrinks.reduce((s,d)=>s+d.price,0))}</span>
              </div>
              <p style={{color:"#6b7280",fontSize:"0.72rem",marginTop:"0.4rem"}}>* Bottle costs are paid directly at the venue — not included in deposit</p>
            </div>
          )}
          <div style={{borderTop:"1px solid rgba(212,175,55,0.3)",paddingTop:"1rem",marginTop:"1rem",display:"flex",justifyContent:"space-between"}}>
            <span style={{fontWeight:"bold",color:"#fff"}}>Total</span>
            <span style={{fontWeight:"bold",color:"#D4AF37",fontSize:"1.25rem"}}>{formatNaira(totalPrice)}</span>
          </div>
          <div style={{background:"rgba(212,175,55,0.1)",borderRadius:"0.75rem",padding:"1rem",marginTop:"1rem",textAlign:"center"}}>
            <p style={{color:"#D4AF37",fontWeight:"bold",fontSize:"1.125rem",marginBottom:"0.25rem"}}>Deposit (20%): {formatNaira(deposit)}</p>
            <p style={{color:"#9ca3af",fontSize:"0.875rem"}}>Pay {formatNaira(totalPrice - deposit)} at venue</p>
          </div>
        </div>

        {/* Guest Information */}
        <div style={{background:"rgba(17,24,39,0.8)",border:"1px solid rgba(212,175,55,0.3)",borderRadius:"1rem",padding:"2rem",marginBottom:"2rem"}}>
          <h2 style={{fontSize:"1.5rem",fontWeight:"bold",color:"#D4AF37",marginBottom:"1.5rem",textAlign:"center"}}>Your Information</h2>
          <div style={{marginBottom:"1.25rem"}}>
            <label style={{display:"block",color:"#D4AF37",marginBottom:"0.5rem",fontSize:"0.875rem",fontWeight:500}}>Full Name *</label>
            <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} style={{width:"100%",background:"rgba(31,41,55,0.8)",border:"1px solid rgba(212,175,55,0.3)",borderRadius:"0.75rem",padding:"1rem",color:"#fff",fontSize:"1rem",outline:"none"}} placeholder="John Doe" />
          </div>
          <div style={{marginBottom:"1.25rem"}}>
            <label style={{display:"block",color:"#D4AF37",marginBottom:"0.5rem",fontSize:"0.875rem",fontWeight:500}}>Phone Number *</label>
            <input type="tel" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} style={{width:"100%",background:"rgba(31,41,55,0.8)",border:"1px solid rgba(212,175,55,0.3)",borderRadius:"0.75rem",padding:"1rem",color:"#fff",fontSize:"1rem",outline:"none"}} placeholder="08012345678" />
          </div>
          <div style={{marginBottom:"1.25rem"}}>
            <label style={{display:"block",color:"#D4AF37",marginBottom:"0.5rem",fontSize:"0.875rem",fontWeight:500}}>Email Address *</label>
            <input type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} style={{width:"100%",background:"rgba(31,41,55,0.8)",border:"1px solid rgba(212,175,55,0.3)",borderRadius:"0.75rem",padding:"1rem",color:"#fff",fontSize:"1rem",outline:"none"}} placeholder="john@example.com" />
          </div>
          <div style={{marginBottom:"1.25rem"}}>
            <label style={{display:"block",color:"#D4AF37",marginBottom:"0.5rem",fontSize:"0.875rem",fontWeight:500}}>Booking Date *</label>
            <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} style={{width:"100%",background:"rgba(31,41,55,0.8)",border:"1px solid rgba(212,175,55,0.3)",borderRadius:"0.75rem",padding:"1rem",color:"#fff",fontSize:"1rem",outline:"none"}}>
              <option value="">Select a date</option>
              {(() => {
                const dates: { value: string; label: string }[] = [];
                const d = new Date();
                d.setHours(0, 0, 0, 0);
                while (dates.length < 8) {
                  d.setDate(d.getDate() + 1);
                  if (d.getDay() === 5 || d.getDay() === 6) {
                    dates.push({
                      value: d.toISOString().split("T")[0],
                      label: d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
                    });
                  }
                }
                return dates.map((dt) => (
                  <option key={dt.value} value={dt.value}>{dt.label}</option>
                ));
              })()}
            </select>
          </div>
        </div>

        {/* Pay Button */}
        <button onClick={handlePaystackPayment} disabled={paystackLoading} style={{width:"100%",background:paystackLoading?"#374151":"#D4AF37",color:paystackLoading?"#6b7280":"#000",border:"none",borderRadius:"1rem",padding:"1.5rem",fontSize:"1.125rem",fontWeight:"bold",cursor:paystackLoading?"not-allowed":"pointer",transition:"all 0.3s",boxShadow:paystackLoading?"none":"0 0 30px rgba(212,175,55,0.4)"}}>
          {paystackLoading ? "Processing..." : `Pay ${formatNaira(deposit)} to Confirm`}
        </button>

        {/* Security Note */}
        <p style={{textAlign:"center",color:"#6b7280",fontSize:"0.875rem",marginTop:"1.5rem"}}>🔒 Secured by Paystack • Instant confirmation</p>
        
        <p style={{textAlign:"center",color:"#6b7280",fontSize:"0.75rem",marginTop:"1rem"}}>
          BOOKT fee is included in total. Promoter receives commission instantly upon payment.
        </p>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}

export default function Checkout() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <CheckoutInner />
    </Suspense>
  );
}