-- Bottle orders table
create table if not exists bottle_orders (
  id bigint primary key generated always as identity,
  booking_id bigint references bookings(id) on delete cascade,
  items jsonb not null,
  total_amount integer not null,
  paystack_reference text,
  status text default 'confirmed',
  created_at timestamptz default now()
);

-- Chat messages table
create table if not exists messages (
  id bigint primary key generated always as identity,
  booking_id bigint references bookings(id) on delete cascade,
  sender_type text not null check (sender_type in ('customer', 'admin')),
  content text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- Disputes table
create table if not exists disputes (
  id bigint primary key generated always as identity,
  booking_id bigint references bookings(id) on delete cascade,
  guest_name text,
  guest_email text,
  reason text not null,
  details text,
  status text default 'open' check (status in ('open', 'in_review', 'resolved')),
  admin_notes text,
  created_at timestamptz default now()
);

-- Enable RLS
alter table bottle_orders enable row level security;
alter table messages enable row level security;
alter table disputes enable row level security;

-- Allow anon to read/write all (app handles auth)
create policy "anon all" on bottle_orders for all using (true) with check (true);
create policy "anon all" on messages for all using (true) with check (true);
create policy "anon all" on disputes for all using (true) with check (true);
