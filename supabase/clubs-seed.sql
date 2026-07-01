-- ============================================================
-- BOOKT — Abuja Clubs Seed Data
-- Run this in Supabase SQL Editor
-- ============================================================

-- Add drinks_menu + opening_nights columns if they don't exist
ALTER TABLE clubs ADD COLUMN IF NOT EXISTS drinks_menu JSONB;
ALTER TABLE clubs ADD COLUMN IF NOT EXISTS opening_nights TEXT;
ALTER TABLE clubs ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;

-- ============================================================
-- INSERT CLUBS
-- ============================================================

INSERT INTO clubs (name, location, description, image_url, rating, is_active, drinks_menu, opening_nights, featured)
VALUES
(
  'Cage',
  'Drip Mall, Aminu Kano Crescent, Wuse 2, Abuja',
  'One of Abuja''s most electrifying nightlife experiences. Cage brings an industrial-chic aesthetic with cage-themed décor, pulsating Afrobeats and Amapiano sets, and a crowd that defines the city''s young professional scene. Known for unforgettable weekend nights and headline DJ bookings.',
  'https://images.unsplash.com/photo-1687511844598-165c1fc387cc?w=1600&q=85&auto=format&fit=crop',
  4.7,
  true,
  '["Hennessy VS", "Hennessy VSOP", "Ciroc Vodka", "Don Julio 1942", "Moët & Chandon", "Belaire Rosé", "Johnnie Walker Black", "Grey Goose"]',
  'Fridays & Saturdays',
  true
),
(
  'Tokyo Nightlife',
  '5 Lobito Crescent, Wuse 2, Abuja',
  'Abuja''s most visually stunning venue. Tokyo Nightlife fuses Asian-inspired neon aesthetics with premium Nigerian hospitality. From the LED-lit walls to the theatrical sparkler bottle parades, every night here is a full experience. The go-to spot for Abuja''s fashion-forward elite.',
  'https://images.unsplash.com/photo-1556035511-3168381ea4d4?w=1600&q=85&auto=format&fit=crop',
  4.8,
  true,
  '["Hennessy XO", "D''Ussé VSOP", "Grey Goose", "Ace of Spades", "Moët Impérial", "Patrón Silver", "Belvedere Vodka", "Dom Pérignon"]',
  'Thursdays, Fridays & Saturdays',
  true
),
(
  'Fuego',
  'Plot 124 Aminu Kano Crescent, Wuse 2, Abuja',
  'Turn up the heat at Fuego — Abuja''s fire-themed nightlife destination. This Latin-inspired venue blends fiery décor with an electric mix of Afrobeats, dancehall, and Latin rhythms. Consistently packed for birthday celebrations, corporate events, and weekend parties.',
  'https://images.unsplash.com/photo-1583120371797-60dfd58f573a?w=1600&q=85&auto=format&fit=crop',
  4.6,
  true,
  '["Hennessy VS", "Patrón Silver", "Ciroc Peach", "Belaire Rosé", "Moët & Chandon", "Captain Morgan", "Jameson", "Jack Daniel''s"]',
  'Fridays, Saturdays & Sundays',
  true
),
(
  'Magic City',
  'Discovery Mall, Adetokunbo Ademola Crescent, Wuse 2, Abuja',
  'Step into the extraordinary at Magic City — Abuja''s grandest nightlife destination. With multiple rooms, world-class sound systems, and an unmatched atmosphere, Magic City is where Abuja''s elite gather. Expect celebrity sightings, A-list DJ bookings, and bottle presentations like nothing else.',
  'https://images.unsplash.com/photo-1545128485-c400e7702796?w=1600&q=85&auto=format&fit=crop',
  4.9,
  true,
  '["Hennessy Paradis", "Don Julio 1942", "Ace of Spades", "Moët Grand Vintage", "D''Ussé XO", "Belvedere Vodka", "Grey Goose", "Armand de Brignac"]',
  'Fridays & Saturdays',
  true
),
(
  'Moscow Underground',
  'Adetokunbo Ademola Crescent, Wuse 2, Abuja',
  'Abuja''s most exclusive nightlife address. Moscow Underground operates on invitation and strict door policy — this is where Abuja''s top-tier clientele come to escape the ordinary. Russian-inspired interiors, a vodka-forward premium drinks menu, and an intimate atmosphere that money alone cannot buy.',
  'https://images.unsplash.com/photo-1558043279-a860bfe6d3b5?w=1600&q=85&auto=format&fit=crop',
  4.9,
  true,
  '["Belvedere Vodka", "Grey Goose", "Hennessy XO", "Moët Ice Impérial", "Ace of Spades", "Cîroc", "Patrón El Alto", "Louis XIII (on request)"]',
  'Fridays & Saturdays',
  true
)
ON CONFLICT DO NOTHING;

-- ============================================================
-- ADD DESCRIPTION COLUMN TO TABLES (if it doesn't exist)
-- ============================================================
ALTER TABLE tables ADD COLUMN IF NOT EXISTS description TEXT;

-- ============================================================
-- INSERT TABLES FOR EACH CLUB
-- ============================================================

-- CAGE tables
INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'Regular Table', 4, 50000, 'Bar-adjacent seating. Entry-level experience with bottle service.' FROM clubs WHERE name = 'Cage'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VIP Table', 8, 150000, 'Prime reserved seating with dedicated server and full bottle service.' FROM clubs WHERE name = 'Cage'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VVIP Table', 12, 350000, 'Front-of-house premium section. Best view of the DJ booth, sparkler entry included.' FROM clubs WHERE name = 'Cage'
ON CONFLICT DO NOTHING;

-- TOKYO NIGHTLIFE tables
INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'Regular Table', 4, 50000, 'Access to the main floor with table service.' FROM clubs WHERE name = 'Tokyo Nightlife'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VIP Table', 8, 200000, 'Reserved booth with LED lighting, dedicated server, and sparkler parade.' FROM clubs WHERE name = 'Tokyo Nightlife'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VVIP Table', 12, 500000, 'Elevated section with the best view. Private host, premium spirits, theatrical bottle service.' FROM clubs WHERE name = 'Tokyo Nightlife'
ON CONFLICT DO NOTHING;

-- FUEGO tables
INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'Regular Table', 4, 50000, 'General seating area with bottle service included.' FROM clubs WHERE name = 'Fuego'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VIP Table', 8, 150000, 'Reserved table in the main section with dedicated server.' FROM clubs WHERE name = 'Fuego'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VVIP Table', 12, 300000, 'Front section premium table. Sparkler entry, host service, premium setup.' FROM clubs WHERE name = 'Fuego'
ON CONFLICT DO NOTHING;

-- MAGIC CITY tables
INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'Regular Table', 6, 75000, 'Main floor seating with access to full bottle service menu.' FROM clubs WHERE name = 'Magic City'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VIP Table', 10, 250000, 'Premium section reserved seating with dedicated server and bottle display.' FROM clubs WHERE name = 'Magic City'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VVIP Table', 15, 600000, 'Ultra-premium raised section. Private host, celebrity treatment, over-the-top bottle parade.' FROM clubs WHERE name = 'Magic City'
ON CONFLICT DO NOTHING;

-- MOSCOW tables
INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'Regular Table', 4, 75000, 'Bar-side seating. Access to Moscow''s full premium drinks menu.' FROM clubs WHERE name = 'Moscow Underground'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VIP Table', 8, 250000, 'Exclusive reserved booth with dedicated service and premium spirits.' FROM clubs WHERE name = 'Moscow Underground'
ON CONFLICT DO NOTHING;

INSERT INTO tables (club_id, name, capacity, min_spend, description)
SELECT id, 'VVIP Table', 12, 600000, 'Moscow''s most exclusive section. Strictly limited availability, private concierge, elite experience.' FROM clubs WHERE name = 'Moscow Underground'
ON CONFLICT DO NOTHING;
