-- Supabase project: abhi-command-centre (tuhrpfwjiskcuenyapbn, ap-south-1)
create table public.docs (
  owner text not null default (auth.jwt() ->> 'email'),
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (owner, collection, id)
);
alter table public.docs enable row level security;
-- Only the signed-in owner (abhi.jain@strideschool.ai) can read or write rows.
create policy "owner reads" on public.docs for select to authenticated
  using (owner = (select auth.jwt() ->> 'email') and owner = 'abhi.jain@strideschool.ai');
create policy "owner inserts" on public.docs for insert to authenticated
  with check (owner = (select auth.jwt() ->> 'email') and owner = 'abhi.jain@strideschool.ai');
create policy "owner updates" on public.docs for update to authenticated
  using (owner = (select auth.jwt() ->> 'email') and owner = 'abhi.jain@strideschool.ai')
  with check (owner = (select auth.jwt() ->> 'email'));
create policy "owner deletes" on public.docs for delete to authenticated
  using (owner = (select auth.jwt() ->> 'email') and owner = 'abhi.jain@strideschool.ai');
revoke all on public.docs from anon;
