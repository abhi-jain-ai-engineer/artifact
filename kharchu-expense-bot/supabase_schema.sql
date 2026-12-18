-- Kharchu expense bot: tables for Supabase project "abhi-command-centre"
create table if not exists public.exp_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  user_nickname text, bot_name text,
  opening_balance numeric default 0, min_balance numeric default 0, reward_goal numeric default 0,
  onboarded boolean default false, created_at timestamptz default now()
);
create table if not exists public.exp_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kind text not null default 'expense' check (kind in ('expense','income','saving')),
  created_at timestamptz default now()
);
create table if not exists public.exp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('expense','income','saving')),
  amount numeric not null check (amount > 0),
  category text not null, note text,
  txn_date date not null default current_date, created_at timestamptz default now()
);
create table if not exists public.exp_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  milestone numeric not null, title text, earned_at timestamptz default now(),
  unique (user_id, milestone)
);
create index if not exists exp_txn_user_date on public.exp_transactions(user_id, txn_date desc);
alter table public.exp_profiles enable row level security;
alter table public.exp_categories enable row level security;
alter table public.exp_transactions enable row level security;
alter table public.exp_rewards enable row level security;
create policy "own profile" on public.exp_profiles for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own categories" on public.exp_categories for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own transactions" on public.exp_transactions for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rewards" on public.exp_rewards for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Upcoming (planned) expenses and income
create table if not exists public.exp_upcoming (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('expense','income')),
  amount numeric not null check (amount > 0),
  category text not null, note text, due_date date not null,
  status text not null default 'pending' check (status in ('pending','done','cancelled')),
  done_txn_id uuid references public.exp_transactions(id) on delete set null,
  created_at timestamptz default now()
);
create index if not exists exp_upcoming_user_due on public.exp_upcoming(user_id, status, due_date);
alter table public.exp_upcoming enable row level security;
create policy "own upcoming" on public.exp_upcoming for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- People ledger and savings withdrawals (new entry kinds) + indexes
alter table public.exp_transactions drop constraint if exists exp_transactions_kind_check;
alter table public.exp_transactions add constraint exp_transactions_kind_check check (kind in ('expense','income','saving','withdraw','given','taken'));
alter table public.exp_categories drop constraint if exists exp_categories_kind_check;
alter table public.exp_categories add constraint exp_categories_kind_check check (kind in ('expense','income','saving','person'));
create index if not exists exp_categories_user on public.exp_categories(user_id);
create index if not exists exp_upcoming_done_txn on public.exp_upcoming(done_txn_id);
