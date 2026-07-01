-- ============================================================
-- BOOKT — Clubs UPDATE Migration
-- Run this in Supabase SQL Editor on the existing database
-- to apply corrected locations, the Moscow → Moscow Underground
-- rename, and refreshed images.
--
-- Safe to re-run: each statement matches by current name.
-- ============================================================

-- 1) CAGE — confirm location, refresh image
UPDATE clubs
SET
  location = 'Drip Mall, Aminu Kano Crescent, Wuse 2, Abuja',
  image_url = 'https://images.unsplash.com/photo-1687511844598-165c1fc387cc?w=1600&q=85&auto=format&fit=crop'
WHERE name = 'Cage';

-- 2) TOKYO NIGHTLIFE — fix wrong location (was Maitama; actually Wuse 2)
UPDATE clubs
SET
  location = '5 Lobito Crescent, Wuse 2, Abuja',
  image_url = 'https://images.unsplash.com/photo-1556035511-3168381ea4d4?w=1600&q=85&auto=format&fit=crop'
WHERE name = 'Tokyo Nightlife';

-- 3) FUEGO — fix wrong location (was Jabi; actually Wuse 2)
UPDATE clubs
SET
  location = 'Plot 124 Aminu Kano Crescent, Wuse 2, Abuja',
  image_url = 'https://images.unsplash.com/photo-1583120371797-60dfd58f573a?w=1600&q=85&auto=format&fit=crop'
WHERE name = 'Fuego';

-- 4) MAGIC CITY — confirm location, refresh image
UPDATE clubs
SET
  location = 'Discovery Mall, Adetokunbo Ademola Crescent, Wuse 2, Abuja',
  image_url = 'https://images.unsplash.com/photo-1545128485-c400e7702796?w=1600&q=85&auto=format&fit=crop'
WHERE name = 'Magic City';

-- 5) MOSCOW → MOSCOW UNDERGROUND — rename, fix wrong location (was Asokoro), refresh image
UPDATE clubs
SET
  name = 'Moscow Underground',
  location = 'Adetokunbo Ademola Crescent, Wuse 2, Abuja',
  description = 'Abuja''s most exclusive nightlife address. Moscow Underground operates on invitation and strict door policy — this is where Abuja''s top-tier clientele come to escape the ordinary. Russian-inspired interiors, a vodka-forward premium drinks menu, and an intimate atmosphere that money alone cannot buy.',
  image_url = 'https://images.unsplash.com/photo-1558043279-a860bfe6d3b5?w=1600&q=85&auto=format&fit=crop'
WHERE name IN ('Moscow', 'Moscow Underground');

-- ============================================================
-- VERIFY (optional)
-- ============================================================
SELECT name, location, image_url FROM clubs ORDER BY name;
