import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const clubs = [
  {
    name: "Cage",
    location: "Wuse 2, Abuja",
    description: "One of Abuja's most electrifying nightlife experiences. Cage brings an industrial-chic aesthetic with cage-themed décor, pulsating Afrobeats and Amapiano sets, and a crowd that defines the city's young professional scene. Known for unforgettable weekend nights and headline DJ bookings.",
    image_url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&auto=format&fit=crop",
    rating: 4.7,
    is_active: true,
    drinks_menu: [
      { name: "Hennessy VS", price: 35000 },
      { name: "Hennessy VSOP", price: 65000 },
      { name: "Ciroc Vodka", price: 45000 },
      { name: "Don Julio 1942", price: 200000 },
      { name: "Moët & Chandon", price: 55000 },
      { name: "Belaire Rosé", price: 45000 },
      { name: "Johnnie Walker Black", price: 30000 },
      { name: "Grey Goose", price: 55000 },
    ],
    opening_nights: "Fridays & Saturdays",
  },
  {
    name: "Tokyo Nightlife",
    location: "Maitama, Abuja",
    description: "Abuja's most visually stunning venue. Tokyo Nightlife fuses Asian-inspired neon aesthetics with premium Nigerian hospitality. From the LED-lit walls to the theatrical sparkler bottle parades, every night here is a full experience. The go-to spot for Abuja's fashion-forward elite.",
    image_url: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&auto=format&fit=crop",
    rating: 4.8,
    is_active: true,
    drinks_menu: [
      { name: "Hennessy XO", price: 130000 },
      { name: "D'Ussé VSOP", price: 90000 },
      { name: "Grey Goose", price: 55000 },
      { name: "Ace of Spades", price: 280000 },
      { name: "Moët Impérial", price: 55000 },
      { name: "Patrón Silver", price: 60000 },
      { name: "Belvedere Vodka", price: 55000 },
      { name: "Dom Pérignon", price: 220000 },
    ],
    opening_nights: "Thursdays, Fridays & Saturdays",
  },
  {
    name: "Fuego",
    location: "Jabi, Abuja",
    description: "Turn up the heat at Fuego — Abuja's fire-themed nightlife destination. This Latin-inspired venue blends fiery décor with an electric mix of Afrobeats, dancehall, and Latin rhythms. Consistently packed for birthday celebrations, corporate events, and weekend parties.",
    image_url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&auto=format&fit=crop",
    rating: 4.6,
    is_active: true,
    drinks_menu: [
      { name: "Hennessy VS", price: 35000 },
      { name: "Patrón Silver", price: 60000 },
      { name: "Ciroc Peach", price: 45000 },
      { name: "Belaire Rosé", price: 45000 },
      { name: "Moët & Chandon", price: 55000 },
      { name: "Captain Morgan", price: 25000 },
      { name: "Jameson", price: 28000 },
      { name: "Jack Daniel's", price: 30000 },
    ],
    opening_nights: "Fridays, Saturdays & Sundays",
  },
  {
    name: "Magic City",
    location: "Wuse 2, Abuja",
    description: "Step into the extraordinary at Magic City — Abuja's grandest nightlife destination. With multiple rooms, world-class sound systems, and an unmatched atmosphere, Magic City is where Abuja's elite gather. Expect celebrity sightings, A-list DJ bookings, and bottle presentations like nothing else.",
    image_url: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&auto=format&fit=crop",
    rating: 4.9,
    is_active: true,
    drinks_menu: [
      { name: "Hennessy Paradis", price: 380000 },
      { name: "Don Julio 1942", price: 200000 },
      { name: "Ace of Spades", price: 280000 },
      { name: "Moët Grand Vintage", price: 130000 },
      { name: "D'Ussé XO", price: 220000 },
      { name: "Belvedere Vodka", price: 55000 },
      { name: "Grey Goose", price: 55000 },
      { name: "Armand de Brignac", price: 550000 },
    ],
    opening_nights: "Fridays & Saturdays",
  },
  {
    name: "Moscow",
    location: "Asokoro, Abuja",
    description: "Abuja's most exclusive nightlife address. Moscow operates on invitation and strict door policy — this is where Abuja's top-tier clientele come to escape the ordinary. Russian-inspired interiors, a vodka-forward premium drinks menu, and an intimate atmosphere that money alone cannot buy.",
    image_url: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=1200&auto=format&fit=crop",
    rating: 4.9,
    is_active: true,
    drinks_menu: [
      { name: "Belvedere Vodka", price: 55000 },
      { name: "Grey Goose", price: 55000 },
      { name: "Hennessy XO", price: 130000 },
      { name: "Moët Ice Impérial", price: 65000 },
      { name: "Ace of Spades", price: 280000 },
      { name: "Cîroc", price: 45000 },
      { name: "Patrón El Alto", price: 160000 },
      { name: "Louis XIII", price: 1800000 },
    ],
    opening_nights: "Fridays & Saturdays",
  },
];

const tables: Record<string, { name: string; capacity: number; min_spend: number; description: string }[]> = {
  "Cage": [
    { name: "Regular Table", capacity: 4, min_spend: 50000, description: "Bar-adjacent seating. Entry-level experience with bottle service." },
    { name: "VIP Table", capacity: 8, min_spend: 150000, description: "Prime reserved seating with dedicated server and full bottle service." },
    { name: "VVIP Table", capacity: 12, min_spend: 350000, description: "Front-of-house premium section. Best view of the DJ booth, sparkler entry included." },
  ],
  "Tokyo Nightlife": [
    { name: "Regular Table", capacity: 4, min_spend: 50000, description: "Main floor access with table service." },
    { name: "VIP Table", capacity: 8, min_spend: 200000, description: "Reserved booth with LED lighting, dedicated server, and sparkler parade." },
    { name: "VVIP Table", capacity: 12, min_spend: 500000, description: "Elevated section, private host, premium spirits, theatrical bottle service." },
  ],
  "Fuego": [
    { name: "Regular Table", capacity: 4, min_spend: 50000, description: "General seating area with bottle service included." },
    { name: "VIP Table", capacity: 8, min_spend: 150000, description: "Reserved table in the main section with dedicated server." },
    { name: "VVIP Table", capacity: 12, min_spend: 300000, description: "Front section premium table. Sparkler entry, host service, premium setup." },
  ],
  "Magic City": [
    { name: "Regular Table", capacity: 6, min_spend: 75000, description: "Main floor seating with access to full bottle service menu." },
    { name: "VIP Table", capacity: 10, min_spend: 250000, description: "Premium section reserved seating with dedicated server and bottle display." },
    { name: "VVIP Table", capacity: 15, min_spend: 600000, description: "Ultra-premium raised section. Private host, celebrity treatment, over-the-top bottle parade." },
  ],
  "Moscow": [
    { name: "Regular Table", capacity: 4, min_spend: 75000, description: "Bar-side seating. Access to Moscow's full premium drinks menu." },
    { name: "VIP Table", capacity: 8, min_spend: 250000, description: "Exclusive reserved booth with dedicated service and premium spirits." },
    { name: "VVIP Table", capacity: 12, min_spend: 600000, description: "Moscow's most exclusive section. Strictly limited availability, private concierge, elite experience." },
  ],
};

export async function GET() {
  try {
    // 1. Deactivate all existing clubs
    await supabase.from("clubs").update({ is_active: false }).neq("id", 0);

    const results: any[] = [];

    for (const club of clubs) {
      // 3. Check if club already exists by name
      const { data: existing } = await supabase
        .from("clubs")
        .select("id")
        .eq("name", club.name)
        .single();

      let clubId: number;

      if (existing?.id) {
        const { error } = await supabase
          .from("clubs")
          .update(club)
          .eq("id", existing.id);
        clubId = existing.id;
        results.push({ club: club.name, action: error ? `update_error: ${error.message}` : "updated", id: clubId });
      } else {
        const { data, error } = await supabase
          .from("clubs")
          .insert(club)
          .select("id")
          .single();
        clubId = data?.id;
        results.push({ club: club.name, action: error ? `insert_error: ${error.message}` : "inserted", id: clubId });
      }

      // 4. Delete old tables for this club and re-insert
      if (clubId) {
        await supabase.from("tables").delete().eq("club_id", clubId);
        const tableErrors: string[] = [];
        for (const table of tables[club.name]) {
          const { error: te } = await supabase.from("tables").insert({ club_id: clubId, ...table });
          if (te) tableErrors.push(`${table.name}: ${te.message}`);
        }
        results[results.length - 1].tables = tableErrors.length
          ? tableErrors
          : `${tables[club.name].length} tables added ✓`;
      } else {
        results[results.length - 1].tables = "skipped — no club id";
      }
    }

    return NextResponse.json({ success: true, results });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
