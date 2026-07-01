"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Toast from "@/components/ui/Toast";

export default function ClubDetail() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [club, setClub] = useState<any>(null);
  const [tables, setTables] = useState<any[]>([]);
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [promoterRef, setPromoterRef] = useState("");
  const [selectedDrinks, setSelectedDrinks] = useState<{name:string;price:number}[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: "success"|"error"|"info" } | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const ref = urlParams.get("ref") || localStorage.getItem("promoterRef") || "";
    setPromoterRef(ref);

    async function fetchData() {
      const clubId = parseInt(params.id as string);
      const { data: clubData } = await supabase.from("clubs").select("*").eq("id", clubId).single();
      const { data: tablesData } = await supabase.from("tables").select("*").eq("club_id", clubId);
      if (clubData) setClub(clubData);
      if (tablesData) setTables(tablesData);
      setLoading(false);
    }
    fetchData();
  }, [params.id]);

  const formatNaira = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

  function toggleDrink(drink: {name:string;price:number}) {
    setSelectedDrinks(prev =>
      prev.some(d => d.name === drink.name)
        ? prev.filter(d => d.name !== drink.name)
        : [...prev, drink]
    );
  }

  const handleBookNow = () => {
    if (!selectedTable || !selectedDate) { setToast({ msg: "Please select a table and date", type: "error" }); return; }
    // Save selected drinks to localStorage so checkout can read them
    localStorage.setItem("bookt_selected_drinks", JSON.stringify(selectedDrinks));
    setLoading(true);
    setTimeout(() => {
      const refParam = promoterRef ? `&ref=${promoterRef}` : "";
      router.push(`/checkout?club=${club.id}&table=${selectedTable.id}${refParam}`);
    }, 500);
  };

  if (loading) return <LoadingSpinner />;
  if (!club) return <div style={{minHeight:"100vh",background:"#000",display:"flex",alignItems:"center",justifyContent:"center"}}><p style={{color:"#D4AF37",fontSize:"1.5rem"}}>Club not found</p></div>;

  return (
    <main style={{minHeight:"100vh",background:"linear-gradient(to bottom,#000,#111)",color:"#fff",padding:"6rem 2rem 4rem"}}>
      {/* Navbar with LOGO */}
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:50,background:"rgba(0,0,0,0.95)",borderBottom:"1px solid rgba(212,175,55,0.2)",padding:"1rem 2rem"}}>
        <div style={{maxWidth:"1200px",margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <Link href="/" style={{display:"flex",alignItems:"center",textDecoration:"none"}}>
            <Image src="/logo/bookt-logo.png" alt="BOOKT" width={50} height={50} style={{objectFit:"contain"}} priority />
          </Link>
          <Link href="/" style={{color:"#D4AF37",textDecoration:"none",fontWeight:500,fontSize:"0.875rem"}}>Back to Home</Link>
        </div>
      </nav>

      <div style={{maxWidth:"800px",margin:"0 auto",padding:"0 1rem"}}>
        {/* Club Header */}
        <div style={{marginBottom:"3rem",textAlign:"center"}}>
          <div style={{height:"300px",background:"#1f2937",borderRadius:"1rem",overflow:"hidden",marginBottom:"2rem",position:"relative"}}>
            {club.image_url ? <img src={club.image_url} alt={club.name} style={{width:"100%",height:"100%",objectFit:"cover"}} /> : <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100%",color:"rgba(212,175,55,0.5)",fontSize:"2rem"}}>[Club Image]</div>}
            <div style={{position:"absolute",top:"1rem",right:"1rem",background:"#D4AF37",color:"#000",padding:"0.5rem 1rem",borderRadius:"9999px",fontWeight:"bold",fontSize:"0.875rem",boxShadow:"0 0 20px rgba(212,175,55,0.4)"}}>★ {club.rating}</div>
          </div>
          <h1 style={{fontSize:"clamp(1.5rem,5vw,2.5rem)",fontWeight:"bold",color:"#D4AF37",marginBottom:"0.75rem"}}>{club.name}</h1>
          <p style={{color:"#9ca3af",fontSize:"1rem",marginBottom:"1rem"}}>{club.location}</p>
          <p style={{color:"#d1d5db",lineHeight:1.6,fontSize:"0.95rem"}}>{club.description || "Luxury nightlife experience"}</p>
        </div>

        {/* Select Date - CENTERED */}
        <div style={{marginBottom:"3rem"}}>
          <h2 style={{fontSize:"1.5rem",fontWeight:"bold",color:"#D4AF37",marginBottom:"1.5rem",textAlign:"center"}}>Select Date</h2>
          <div style={{display:"flex",gap:"0.75rem",justifyContent:"center",flexWrap:"wrap"}}>
            {(() => {
              const dates: string[] = [];
              const d = new Date(); d.setHours(0,0,0,0);
              while (dates.length < 8) {
                d.setDate(d.getDate() + 1);
                if (d.getDay() === 5 || d.getDay() === 6) dates.push(d.toISOString().split("T")[0]);
              }
              return dates.map((date) => (
                <button key={date} onClick={() => setSelectedDate(date)} style={{background:selectedDate===date?"#D4AF37":"rgba(17,24,39,0.8)",color:selectedDate===date?"#000":"#fff",border:selectedDate===date?"none":"1px solid rgba(212,175,55,0.3)",borderRadius:"0.75rem",padding:"0.875rem 1.5rem",fontWeight:"bold",fontSize:"0.875rem",cursor:"pointer",transition:"all 0.3s",whiteSpace:"nowrap"}}>
                  {new Date(date + "T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}
                </button>
              ));
            })()}
          </div>
        </div>

        {/* Select Table - CENTERED */}
        <div style={{marginBottom:"3rem"}}>
          <h2 style={{fontSize:"1.5rem",fontWeight:"bold",color:"#D4AF37",marginBottom:"1.5rem",textAlign:"center"}}>Select Table</h2>
          <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
            {tables.length > 0 ? tables.map((table) => (
              <div key={table.id} onClick={() => setSelectedTable(table)} style={{background:selectedTable?.id===table.id?"rgba(212,175,55,0.1)":"rgba(17,24,39,0.8)",border:selectedTable?.id===table.id?"2px solid #D4AF37":"1px solid rgba(212,175,55,0.3)",borderRadius:"1rem",padding:"1.5rem",cursor:"pointer",transition:"all 0.3s"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"1rem"}}>
                  <div style={{flex:1}}><h3 style={{fontSize:"1.25rem",fontWeight:"bold",marginBottom:"0.5rem"}}>{table.name}</h3><p style={{color:"#9ca3af",fontSize:"0.875rem"}}>Capacity: {table.capacity} people • Min. Spend: ₦{table.min_spend.toLocaleString()}</p></div>
                  <div style={{background:"#D4AF37",color:"#000",padding:"0.75rem 1.5rem",borderRadius:"0.75rem",fontWeight:"bold",fontSize:"1rem",textAlign:"center",whiteSpace:"nowrap"}}>₦{table.min_spend.toLocaleString()}</div>
                </div>
              </div>
            )) : <div style={{textAlign:"center",padding:"3rem",color:"#9ca3af",background:"rgba(17,24,39,0.5)",borderRadius:"1rem"}}><p>No tables available yet.</p></div>}
          </div>
        </div>

        {/* Book Button */}
        <button onClick={handleBookNow} disabled={!selectedTable || !selectedDate} style={{width:"100%",background:selectedTable&&selectedDate?"#D4AF37":"#374151",color:selectedTable&&selectedDate?"#000":"#6b7280",border:"none",borderRadius:"1rem",padding:"1.25rem",fontSize:"1.125rem",fontWeight:"bold",cursor:selectedTable&&selectedDate?"pointer":"not-allowed",transition:"all 0.3s",boxShadow:selectedTable&&selectedDate?"0 0 30px rgba(212,175,55,0.4)":"none"}}>
          {selectedTable && selectedDate ? "Proceed to Checkout" : "Select Table & Date"}
        </button>

        {/* Signature Bottles with selection */}
        {club.drinks_menu && (() => {
          const drinks: {name:string;price:number}[] = typeof club.drinks_menu === "string"
            ? JSON.parse(club.drinks_menu)
            : club.drinks_menu;
          const drinksTotal = selectedDrinks.reduce((s, d) => s + d.price, 0);
          return (
            <div style={{marginTop:"2.5rem",padding:"1.75rem",background:"rgba(17,24,39,0.6)",borderRadius:"1rem",border:"1px solid rgba(212,175,55,0.2)"}}>
              <h3 style={{color:"#D4AF37",fontSize:"1.125rem",fontWeight:"bold",marginBottom:"0.375rem",textAlign:"center"}}>🍾 Signature Bottles</h3>
              <p style={{color:"#6b7280",fontSize:"0.78rem",textAlign:"center",marginBottom:"1.25rem"}}>Add bottles to your order — pay at the venue</p>
              <div style={{display:"flex",flexDirection:"column",gap:"0.625rem"}}>
                {drinks.map((drink, i) => {
                  const isSelected = selectedDrinks.some(d => d.name === drink.name);
                  return (
                    <div key={i} onClick={() => toggleDrink(drink)}
                      style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0.75rem 1rem",borderRadius:"0.75rem",border:isSelected?"1px solid #D4AF37":"1px solid rgba(212,175,55,0.15)",background:isSelected?"rgba(212,175,55,0.08)":"rgba(255,255,255,0.03)",cursor:"pointer",transition:"all 0.2s"}}>
                      <div style={{display:"flex",alignItems:"center",gap:"0.625rem"}}>
                        <div style={{width:"18px",height:"18px",borderRadius:"4px",border:isSelected?"2px solid #D4AF37":"2px solid rgba(212,175,55,0.3)",background:isSelected?"#D4AF37":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:"11px",color:"#000",fontWeight:"bold"}}>
                          {isSelected ? "✓" : ""}
                        </div>
                        <span style={{color:isSelected?"#fff":"#d1d5db",fontSize:"0.875rem",fontWeight:isSelected?600:400}}>{drink.name}</span>
                      </div>
                      <span style={{color:isSelected?"#D4AF37":"#9ca3af",fontSize:"0.875rem",fontWeight:"bold",whiteSpace:"nowrap"}}>{formatNaira(drink.price)}</span>
                    </div>
                  );
                })}
              </div>
              {selectedDrinks.length > 0 && (
                <div style={{marginTop:"1rem",padding:"0.875rem 1rem",borderRadius:"0.75rem",background:"rgba(212,175,55,0.08)",border:"1px solid rgba(212,175,55,0.2)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{color:"#D4AF37",fontWeight:"bold",fontSize:"0.875rem"}}>{selectedDrinks.length} bottle{selectedDrinks.length>1?"s":""} selected</span>
                  <span style={{color:"#fff",fontWeight:"bold",fontSize:"0.875rem"}}>{formatNaira(drinksTotal)} (at venue)</span>
                </div>
              )}
              {club.opening_nights && (
                <p style={{color:"#6b7280",fontSize:"0.78rem",textAlign:"center",marginTop:"1rem"}}>🗓 Open: {club.opening_nights}</p>
              )}
            </div>
          );
        })()}

        {/* Info Box */}
        <div style={{marginTop:"1.5rem",padding:"1.5rem",background:"rgba(17,24,39,0.5)",borderRadius:"1rem",border:"1px solid rgba(212,175,55,0.2)"}}>
          <h3 style={{color:"#D4AF37",fontSize:"1.125rem",marginBottom:"1rem",textAlign:"center"}}>📋 Booking Information</h3>
          <ul style={{color:"#9ca3af",lineHeight:2,listStyle:"none",padding:0,fontSize:"0.875rem"}}>
            <li>✓ 20% deposit required</li>
            <li>✓ Balance payable at venue</li>
            <li>✓ Free cancellation 24hrs before</li>
            <li>✓ Instant confirmation</li>
          </ul>
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}