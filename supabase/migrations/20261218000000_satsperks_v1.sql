-- SatsPerks v1 additive schema (docs/03_DATABASE_DESIGN.md).
--
-- APPLY AFTER the retained SatsMeal migrations. This migration assumes the
-- existing core tables exist: profiles(id), universities(id), vendors(id).
-- It does not rename or drop any SatsMeal table.
--
-- Production path: the hackathon demo store (src/lib/demo-store.ts) is
-- replaced by these tables; transition rules stay in
-- src/lib/workflow-machine.ts and the transactional functions below.
-- Server routes must still enforce role/membership (service role bypasses
-- RLS, it does not replace authorization).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- merchant_offers
-- ---------------------------------------------------------------------------
create table if not exists public.merchant_offers (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id),
  university_id uuid not null references public.universities(id),
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  category text not null check (category in ('meal','printing','transport','books','data','retail','other')),
  offer_type text not null check (offer_type in ('discount','cashback','discount_cashback','sponsored_voucher')),
  list_price_sats integer not null check (list_price_sats > 0),
  discount_bps integer not null default 0 check (discount_bps between 0 and 10000),
  cashback_bps integer not null default 0 check (cashback_bps between 0 and 10000),
  fixed_cashback_sats integer check (fixed_cashback_sats is null or fixed_cashback_sats >= 0),
  min_purchase_sats integer not null default 0 check (min_purchase_sats >= 0),
  max_cashback_sats integer check (max_cashback_sats is null or max_cashback_sats >= 0),
  budget_total_sats integer not null default 0 check (budget_total_sats >= 0),
  budget_reserved_sats integer not null default 0 check (budget_reserved_sats >= 0),
  budget_spent_sats integer not null default 0 check (budget_spent_sats >= 0),
  budget_backing_status text not null default 'unfunded'
    check (budget_backing_status in ('unfunded','funded','sandbox_backed','unknown')),
  max_redemptions integer check (max_redemptions is null or max_redemptions > 0),
  max_per_student integer not null default 1 check (max_per_student > 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'draft'
    check (status in ('draft','pending_approval','active','paused','ended','rejected')),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (budget_reserved_sats + budget_spent_sats <= budget_total_sats),
  check (ends_at > starts_at),
  -- An active cashback offer must be backed.
  check (status <> 'active' or (cashback_bps = 0 and coalesce(fixed_cashback_sats, 0) = 0)
         or budget_backing_status in ('funded','sandbox_backed'))
);
create index if not exists merchant_offers_public_idx
  on public.merchant_offers (university_id, category, starts_at, ends_at) where status = 'active';
create index if not exists merchant_offers_vendor_idx on public.merchant_offers (vendor_id, status);

-- ---------------------------------------------------------------------------
-- purchases (server snapshots; client never submits amounts)
-- ---------------------------------------------------------------------------
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id),
  offer_id uuid not null references public.merchant_offers(id),
  vendor_id uuid not null references public.vendors(id),
  university_id uuid not null references public.universities(id),
  list_price_sats integer not null check (list_price_sats > 0),
  discount_sats integer not null default 0 check (discount_sats >= 0),
  amount_due_sats integer not null check (amount_due_sats > 0),
  cashback_sats integer not null default 0 check (cashback_sats >= 0),
  status text not null default 'creating'
    check (status in ('creating','pending_payment','paid','completed','expired','failed','unknown','reconciliation_required','cancelled')),
  idempotency_key text not null check (char_length(idempotency_key) between 8 and 128),
  request_fingerprint text not null,
  expires_at timestamptz,
  paid_at timestamptz,
  fulfilled_at timestamptz,
  created_at timestamptz not null default now(),
  unique (student_id, idempotency_key)
);
create index if not exists purchases_student_idx on public.purchases (student_id, created_at desc);
create index if not exists purchases_vendor_status_idx on public.purchases (vendor_id, status);

-- ---------------------------------------------------------------------------
-- offer_payments (separate from retained SatsMeal payments table)
-- bolt11 is private: never exposed to other students/merchants via API.
-- ---------------------------------------------------------------------------
create table if not exists public.offer_payments (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null unique references public.purchases(id),
  provider text not null,
  wallet_config_ref text not null default '',
  provider_invoice_id text,
  payment_hash text not null unique,
  bolt11 text not null,
  amount_msats bigint not null check (amount_msats > 0),
  status text not null default 'pending'
    check (status in ('pending','settled','expired','failed','unknown')),
  expires_at timestamptz,
  settled_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- offer_redemptions (raw token never stored — hash only)
-- ---------------------------------------------------------------------------
create table if not exists public.offer_redemptions (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null unique references public.purchases(id),
  vendor_id uuid not null references public.vendors(id),
  vendor_staff_id uuid references public.profiles(id),
  token_hash text not null unique,
  status text not null default 'issued' check (status in ('issued','redeemed','expired','cancelled')),
  idempotency_key text not null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (vendor_id, idempotency_key)
);

-- ---------------------------------------------------------------------------
-- reward_ledger (append-only entitlements; NOT a custodial wallet balance)
-- ---------------------------------------------------------------------------
create table if not exists public.reward_ledger (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id),
  purchase_id uuid not null unique references public.purchases(id),
  offer_id uuid not null references public.merchant_offers(id),
  source_type text not null check (source_type in ('merchant','sponsor','ipaybtc_campaign')),
  amount_sats integer not null check (amount_sats > 0),
  status text not null default 'earned'
    check (status in ('earned','reserved_for_payout','paid','payout_unknown','cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists reward_ledger_student_idx on public.reward_ledger (student_id, status);

-- ---------------------------------------------------------------------------
-- reward_payouts (one attempt per row; at most one active/unknown/paid
-- attempt per ledger entry — enforced by the partial unique index)
-- ---------------------------------------------------------------------------
create table if not exists public.reward_payouts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id),
  reward_ledger_id uuid not null references public.reward_ledger(id),
  amount_sats integer not null check (amount_sats > 0),
  invoice_hash text not null unique,
  provider_payment_id text,
  status text not null default 'creating'
    check (status in ('creating','pending','paid','failed','unknown')),
  idempotency_key text not null check (char_length(idempotency_key) between 8 and 128),
  created_at timestamptz not null default now(),
  unique (student_id, idempotency_key)
);
create unique index if not exists reward_payouts_one_active_idx
  on public.reward_payouts (reward_ledger_id)
  where status in ('creating','pending','paid','unknown');

-- ---------------------------------------------------------------------------
-- RLS: enable everywhere. Server routes enforce authorization regardless.
-- NOTE: policies assume profiles.id = auth.users.id (Supabase Auth).
-- Service-role access bypasses RLS and must still check role/membership.
-- ---------------------------------------------------------------------------
alter table public.merchant_offers enable row level security;
alter table public.purchases enable row level security;
alter table public.offer_payments enable row level security;
alter table public.offer_redemptions enable row level security;
alter table public.reward_ledger enable row level security;
alter table public.reward_payouts enable row level security;

create policy merchant_offers_public_read on public.merchant_offers
  for select using (status = 'active');

create policy purchases_student_read on public.purchases
  for select using (auth.uid() = student_id);

create policy reward_ledger_student_read on public.reward_ledger
  for select using (auth.uid() = student_id);

create policy reward_payouts_student_read on public.reward_payouts
  for select using (auth.uid() = student_id);

-- No policies on offer_payments / offer_redemptions: server-only access.
-- No INSERT/UPDATE/DELETE policies for clients on any table above:
-- all money/state mutations go through server routes / SQL transactions.
