-- 20261208_streak.sql — run in Supabase SQL Editor
alter table public.profiles add column if not exists streak_days int default 0;
alter table public.profiles add column if not exists last_active_date date;