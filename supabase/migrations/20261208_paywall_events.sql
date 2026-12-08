-- 20261208_paywall_events.sql — run in Supabase SQL Editor (idempotent)
create table if not exists public.paywall_events (
  id          bigserial primary key,
  user_id     uuid references auth.users(id) on delete set null,
  reason      text not null,
  stage       smallint,
  metadata    jsonb default '{}'::jsonb,
  created_at  timestamptz default now()
);
create index if not exists idx_paywall_events_created on public.paywall_events (created_at desc);
create index if not exists idx_paywall_events_user    on public.paywall_events (user_id);
create index if not exists idx_paywall_events_reason  on public.paywall_events (reason);

alter table public.paywall_events enable row level security;
drop policy if exists "user_insert_own_paywall" on public.paywall_events;
create policy "user_insert_own_paywall" on public.paywall_events
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "user_select_own_paywall" on public.paywall_events;
create policy "user_select_own_paywall" on public.paywall_events
  for select to authenticated using (auth.uid() = user_id);

do $$ begin
  alter publication supabase_realtime add table public.site_settings;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.paywall_events;
exception when duplicate_object then null; end $$;