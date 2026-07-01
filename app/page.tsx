"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import AdSlideshow from "@/components/ads/AdSlideshow";
import SupportWidget from "@/components/ui/SupportWidget";
import GoldParticlesClient from "@/components/ui/GoldParticlesClient";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { supabase } from "@/lib/supabase";

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [clubs, setClubs] = useState<any[]>([]);
  
  const promoterRef = searchParams?.get("ref");

  // Save promoter ref to localStorage for persistence
  useEffect(() => {
    if (promoterRef) {
      localStorage.setItem("promoterRef", promoterRef);
    }
  }, [promoterRef]);

  // Fetch clubs
  useEffect(() => {
    async function fetchClubs() {
      const { data } = await supabase
        .from("clubs")
        .select("*")
        .eq("is_active", true)
        .limit(6);
      if (data) setClubs(data);
    }
    fetchClubs();
  }, []);

  // Get promoter ref from URL or localStorage
  const finalRef = promoterRef || (typeof window !== "undefined" ? localStorage.getItem("promoterRef") : null);

  const handleNavigation = (href: string) => {
    setIsLoading(true);
    setTimeout(() => {
      router.push(href);
    }, 500);
  };

  return (
    <main style={{ minHeight: '100vh', background: '#000', color: '#fff' }}>
      {/* Loading Spinner */}
      {isLoading && <LoadingSpinner />}

      {/* Navbar */}
      <nav style={{ 
        position: 'fixed', 
        top: 0, 
        width: '100%', 
        zIndex: 50, 
        background: 'rgba(0,0,0,0.95)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
        padding: '1.5rem'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <div style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            color: '#D4AF37',
            letterSpacing: '0.2em',
            textShadow: '0 0 20px rgba(212, 175, 55, 0.5)'
          }}>
            BOOKT
          </div>
          <Link 
            href="/promoter/register" 
            style={{ 
              color: '#D4AF37',
              border: '1px solid rgba(212, 175, 55, 0.5)',
              padding: '0.5rem 1.5rem',
              borderRadius: '9999px',
              textDecoration: 'none',
              fontWeight: 500,
              transition: 'all 0.3s'
            }}
          >
            Become a Promoter
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center',
        textAlign: 'center',
        padding: '2rem',
        background: 'linear-gradient(to bottom, #000 0%, #111 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <GoldParticlesClient />
        
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          background: 'rgba(0,0,0,0.85)',
          zIndex: 0 
        }} />
        
        <div style={{ position: 'relative', zIndex: 10, maxWidth: '1000px', paddingTop: '100px' }}>
          <h1 style={{ 
            fontSize: 'clamp(2.5rem, 8vw, 4.5rem)', 
            fontWeight: 'bold', 
            color: '#D4AF37',
            marginBottom: '1.5rem',
            lineHeight: 1.2,
            textShadow: '0 0 30px rgba(212, 175, 55, 0.5)'
          }}>
            Book Tables at<br/>
            <span style={{ color: '#F4D03F' }}>Abuja's Best Clubs</span>
          </h1>
          <p style={{ 
            fontSize: 'clamp(1.1rem, 3vw, 1.5rem)', 
            color: '#d1d5db', 
            marginBottom: '2.5rem',
            maxWidth: '800px',
            margin: '0 auto 2.5rem'
          }}>
            VIP tables • Bottle service • Exclusive events • Instant confirmation
          </p>
          
          <div style={{ 
            display: 'flex', 
            gap: '1.5rem', 
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <Link
              href="#clubs"
              style={{ 
                background: '#D4AF37',
                color: '#000',
                padding: '1.25rem 2.5rem',
                borderRadius: '9999px',
                fontWeight: 'bold',
                fontSize: '1.125rem',
                textDecoration: 'none',
                display: 'inline-block',
                boxShadow: '0 0 20px rgba(212, 175, 55, 0.4)',
                transition: 'all 0.3s'
              }}
            >
              Explore Clubs
            </Link>
            <Link
              href="/promoter/register"
              style={{ 
                border: '2px solid #D4AF37',
                color: '#D4AF37',
                padding: '1.25rem 2.5rem',
                borderRadius: '9999px',
                fontWeight: 'bold',
                fontSize: '1.125rem',
                textDecoration: 'none',
                display: 'inline-block',
                transition: 'all 0.3s'
              }}
            >
              Earn as Promoter
            </Link>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div style={{ 
          position: 'absolute', 
          bottom: '40px', 
          left: '50%', 
          transform: 'translateX(-50%)',
          zIndex: 10,
          animation: 'bounce 2s infinite'
        }}>
          <div style={{ 
            width: '24px', 
            height: '40px', 
            border: '2px solid #D4AF37', 
            borderRadius: '9999px',
            display: 'flex',
            justifyContent: 'center',
            paddingTop: '8px'
          }}>
            <div style={{ 
              width: '4px', 
              height: '12px', 
              background: '#D4AF37', 
              borderRadius: '9999px',
              animation: 'pulse 2s infinite'
            }} />
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section style={{ 
        padding: '3rem 1.5rem',
        borderTop: '1px solid rgba(212, 175, 55, 0.2)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
        background: 'rgba(17, 24, 39, 0.5)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '2rem' 
          }}>
            {[
              { icon: "⚡", text: "Instant Confirmation" },
              { icon: "💎", text: "Best Price Guarantee" },
              { icon: "🔒", text: "Secure Payments" },
              { icon: "🎧", text: "24/7 Support" },
            ].map((item, i) => (
              <div key={i} style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                textAlign: 'center' 
              }}>
                <span style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{item.icon}</span>
                <span style={{ color: '#d1d5db', fontWeight: 500 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ad Slideshow */}
      <AdSlideshow />

      {/* How It Works */}
      <section style={{ 
        padding: '6rem 1.5rem',
        background: 'linear-gradient(to bottom, #000, #111827)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ 
            fontSize: 'clamp(2rem, 5vw, 3rem)', 
            fontWeight: 'bold', 
            textAlign: 'center',
            color: '#D4AF37',
            marginBottom: '5rem',
            textShadow: '0 0 20px rgba(212, 175, 55, 0.3)'
          }}>
            How BOOKT Works
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '3rem' 
          }}>
            {[
              { step: "1", title: "Choose Club", desc: "Browse Abuja's top venues", icon: "🏢" },
              { step: "2", title: "Select Table", desc: "Regular, VIP, or VVIP", icon: "🪑" },
              { step: "3", title: "Pay Deposit", desc: "20% upfront via Paystack", icon: "💳" },
              { step: "4", title: "VIP Access", desc: "Walk in & enjoy your night", icon: "🎉" },
            ].map((item, i) => (
              <div key={i} style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                textAlign: 'center' 
              }}>
                <div style={{ 
                  width: '80px', 
                  height: '80px', 
                  background: 'rgba(212, 175, 55, 0.2)',
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.5rem',
                  marginBottom: '1.5rem',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  boxShadow: '0 0 15px rgba(212, 175, 55, 0.2)'
                }}>
                  {item.icon}
                </div>
                <div style={{ 
                  fontSize: '2rem', 
                  fontWeight: 'bold', 
                  color: '#D4AF37',
                  marginBottom: '0.75rem'
                }}>
                  {item.step}
                </div>
                <h3 style={{ 
                  fontSize: '1.25rem', 
                  fontWeight: 'bold', 
                  color: '#fff',
                  marginBottom: '0.75rem'
                }}>
                  {item.title}
                </h3>
                <p style={{ color: '#9ca3af' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Club Listings */}
      <section id="clubs" style={{ padding: '6rem 1.5rem', background: '#000' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ 
            fontSize: 'clamp(2rem, 5vw, 3rem)', 
            fontWeight: 'bold', 
            textAlign: 'center',
            color: '#fff',
            marginBottom: '1rem',
            textShadow: '0 0 20px rgba(212, 175, 55, 0.3)'
          }}>
            Tonight in <span style={{ color: '#D4AF37' }}>Abuja</span>
          </h2>
          <p style={{ 
            textAlign: 'center', 
            color: '#9ca3af',
            fontSize: '1.25rem',
            marginBottom: '4rem'
          }}>
            Book tables at the best clubs tonight
          </p>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '2.5rem' 
          }}>
            {clubs.map((club) => (
              <div
                key={club.id}
                style={{
                  background: '#111827',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '1rem',
                  overflow: 'hidden',
                  transition: 'all 0.3s'
                }}
              >
                <div style={{ height: '300px', background: '#1f2937', position: 'relative', overflow: 'hidden' }}>
                  {club.image_url ? (
                    <img
                      src={club.image_url}
                      alt={club.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      height: '100%',
                      color: 'rgba(212, 175, 55, 0.5)'
                    }}>
                      [Club Image]
                    </div>
                  )}
                  <div style={{ 
                    position: 'absolute', 
                    top: '1.5rem', 
                    right: '1.5rem',
                    background: '#D4AF37',
                    color: '#000',
                    padding: '0.5rem 1.25rem',
                    borderRadius: '9999px',
                    fontWeight: 'bold',
                    fontSize: '0.875rem',
                    boxShadow: '0 0 10px rgba(212, 175, 55, 0.4)'
                  }}>
                    ★ {club.rating}
                  </div>
                </div>
                <div style={{ padding: '2rem' }}>
                  <h3 style={{ 
                    fontSize: '1.5rem', 
                    fontWeight: 'bold', 
                    color: '#fff',
                    marginBottom: '0.75rem'
                  }}>
                    {club.name}
                  </h3>
                  <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>{club.location}</p>
                  <Link
                    href={`/club/${club.id}${finalRef ? `?ref=${finalRef}` : ""}`}
                    style={{ 
                      display: 'block',
                      width: '100%',
                      background: '#D4AF37',
                      color: '#000',
                      fontWeight: 'bold',
                      padding: '1.25rem',
                      borderRadius: '0.75rem',
                      textAlign: 'center',
                      textDecoration: 'none',
                      transition: 'all 0.3s',
                      boxShadow: '0 0 15px rgba(212, 175, 55, 0.3)'
                    }}
                  >
                    Book Table
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* View All Clubs Link */}
<section style={{ padding: "4rem 2rem", textAlign: "center", background: "rgba(17,24,39,0.5)" }}>
  <div style={{ maxWidth: "600px", margin: "0 auto" }}>
    <p style={{ color: "#9ca3af", fontSize: "1.125rem", marginBottom: "1.5rem" }}>
      Want to see more clubs across Nigeria?
    </p>
    <Link
      href="/clubs"
      style={{
        display: "inline-block",
        background: "transparent",
        color: "#D4AF37",
        border: "2px solid #D4AF37",
        padding: "1rem 3rem",
        borderRadius: "9999px",
        fontWeight: "bold",
        fontSize: "1.125rem",
        textDecoration: "none",
        transition: "all 0.3s"
      }}
    >
      Browse All Clubs →
    </Link>
  </div>
</section>

      {/* Promoter CTA */}
      <section style={{ 
        padding: '6rem 1.5rem',
        background: 'linear-gradient(to right, rgba(212, 175, 55, 0.2), rgba(212, 175, 55, 0.1), rgba(212, 175, 55, 0.2))'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ 
            fontSize: 'clamp(2rem, 5vw, 3rem)', 
            fontWeight: 'bold', 
            color: '#D4AF37',
            marginBottom: '1.5rem',
            textShadow: '0 0 20px rgba(212, 175, 55, 0.4)'
          }}>
            Earn Money Promoting BOOKT
          </h2>
          <p style={{ 
            fontSize: '1.25rem', 
            color: '#d1d5db',
            marginBottom: '2.5rem'
          }}>
            Get 5-8% commission on every booking through your referral link. 
            Promoters earn up to ₦500k/month!
          </p>
          <Link
            href="/promoter/register"
            style={{ 
              display: 'inline-block',
              background: '#D4AF37',
              color: '#000',
              padding: '1.25rem 3rem',
              borderRadius: '9999px',
              fontWeight: 'bold',
              fontSize: '1.25rem',
              textDecoration: 'none',
              boxShadow: '0 0 25px rgba(212, 175, 55, 0.5)',
              transition: 'all 0.3s'
            }}
          >
            Become a Promoter →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ 
        padding: '3rem 1.5rem',
        borderTop: '1px solid rgba(212, 175, 55, 0.2)',
        background: '#000'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem'
        }}>
          <div style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            color: '#D4AF37',
            letterSpacing: '0.2em'
          }}>
            BOOKT
          </div>
          <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            © 2026 BOOKT. All rights reserved. Built for Abuja nightlife.
          </p>
        </div>
      </footer>

      {/* Support Widget */}
      <SupportWidget />
    </main>
  );
}

export default function Home({ searchParams }: { searchParams: { ref?: string } }) {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <HomeContent />
    </Suspense>
  );
}