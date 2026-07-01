# Bookt

[![CI](https://github.com/yourusername/bookt/actions/workflows/ci.yml/badge.svg)](https://github.com/Aaron24-gif/bookt/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A full-stack nightclub table booking platform built for the Nigerian nightlife market. Customers browse venues and reserve VIP tables with a 20% deposit via Paystack, promoters earn tiered referral commissions, and admins manage the entire operation through a dedicated portal.

## Features

- **Customer Booking Flow** — browse clubs, select tables (Regular/VIP/VVIP), choose dates (Fri/Sat only), add bottle pre-orders, pay 20% deposit via Paystack, receive email confirmation
- **Promoter Affiliate System** — referral link tracking, tiered commission (Bronze 10% / Gold 15% / Platinum 20%), real-time wallet with earnings dashboard, WhatsApp sharing, leaderboard
- **Admin Portal** — club management, booking oversight, revenue analytics, promoter management, dispute resolution, settlement tracking
- **Payment Integration** — Paystack inline checkout with NGN currency, automatic commission calculation, wallet crediting on successful payment
- **Transactional Email** — booking confirmation emails via Resend with venue details, payment breakdown, and bottle pre-order summary
- **Real-time Data** — Supabase for auth, database, and row-level security policies

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript, React 19 |
| Styling | Tailwind CSS 4 |
| Database | Supabase (PostgreSQL + Auth + RLS) |
| Payments | Paystack (inline checkout, NGN) |
| Email | Resend (transactional) |
| Deployment | Vercel |
| CI | GitHub Actions |

## Project Structure

```
bookt/
├── app/
│   ├── page.tsx                    # Landing page with club listings
│   ├── layout.tsx                  # Root layout with metadata + fonts
│   ├── clubs/                      # All clubs browsing page
│   ├── club/[id]/                  # Club detail + table selection
│   ├── checkout/                   # Booking checkout with Paystack
│   ├── booking/confirmation/       # Post-payment confirmation
│   ├── customer/                   # Customer login + booking history
│   ├── promoter/
│   │   ├── register/               # Promoter registration
│   │   ├── login/                  # Promoter auth
│   │   ├── dashboard/              # Earnings overview + recent bookings
│   │   ├── wallet/                 # Balance + withdrawal requests
│   │   ├── earnings/               # Detailed commission history
│   │   ├── leaderboard/            # Top promoters ranking
│   │   ├── link/                   # Referral link management
│   │   └── profile/                # Promoter profile settings
│   ├── admin/
│   │   ├── page.tsx                # Admin dashboard with KPIs
│   │   ├── clubs/                  # CRUD for venues
│   │   ├── bookings/               # Reservation management
│   │   ├── analytics/              # Revenue + trend analytics
│   │   ├── promoters/              # Promoter tier management
│   │   ├── disputes/               # Customer issue resolution
│   │   ├── settlements/            # Venue payout tracking
│   │   └── wallet/                 # Platform wallet overview
│   └── api/
│       ├── credit-wallet/          # Promoter commission crediting
│       ├── send-confirmation/      # Booking confirmation email
│       └── seed-clubs/             # Database seeding endpoint
│
├── components/
│   ├── ads/AdSlideshow.tsx         # Promotional banner carousel
│   └── ui/                         # Toast, LoadingSpinner, SupportWidget
│
├── lib/
│   ├── supabase.ts                 # Supabase client initialization
│   └── paystack.ts                 # Paystack script loader
│
├── supabase/
│   ├── schema-additions.sql        # Bottle orders, chat, disputes tables
│   ├── clubs-seed.sql              # Venue seed data
│   └── clubs-update.sql            # Schema migrations
│
└── types/index.ts                  # Club, Table, Ad type definitions
```

## Getting Started

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project
- A [Paystack](https://paystack.com) account (for Nigerian Naira payments)
- A [Resend](https://resend.com) account (optional — emails are skipped gracefully if not configured)

### Setup

```bash
git clone https://github.com/yourusername/bookt.git
cd bookt
npm install
cp .env.example .env.local
# Fill in your Supabase, Paystack, and Resend credentials
```

### Database Setup

Run the SQL files in your Supabase SQL editor in order:

1. Create the core tables (clubs, tables, bookings, users) — see Supabase dashboard
2. Run `supabase/schema-additions.sql` for bottle orders, chat, and disputes
3. Run `supabase/clubs-seed.sql` to populate sample venues

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture Highlights

**Booking Flow:** Club selection → table + date picker → checkout with guest info → Paystack inline payment (20% deposit) → booking saved to Supabase → promoter wallet credited → confirmation email sent via Resend → redirect to confirmation page.

**Commission System:** Promoters share referral links (`?ref=CODE`). The ref is persisted in `localStorage` across page navigations. On successful payment, the API route calculates tiered commission and atomically updates the promoter's wallet balance and transaction history.

**API Routes:** Server-side Next.js routes handle sensitive operations — `credit-wallet` uses the Supabase service role key to bypass RLS for wallet updates, while `send-confirmation` integrates with Resend for transactional email.

## License

[MIT](LICENSE)
