-- SupaLand park: attractions built by attendees, plus cheers.
create table public.attractions (
  id uuid primary key default gen_random_uuid(),
  builder uuid not null unique default auth.uid() references auth.users(id) on delete cascade,
  builder_name text not null check (char_length(builder_name) between 1 and 24),
  name text not null check (char_length(name) between 1 and 40),
  tagline text not null default '' check (char_length(tagline) <= 120),
  link text check (link is null or link ~* '^https?://'),
  icon text not null default '🎠' check (char_length(icon) <= 8),
  pos_x int not null check (pos_x between 0 and 2000),
  pos_y int not null check (pos_y between 0 and 2000),
  cheer_count int not null default 0,
  created_at timestamptz not null default now()
);

create table public.cheers (
  attraction_id uuid not null references public.attractions(id) on delete cascade,
  fan uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (attraction_id, fan)
);

alter table public.attractions enable row level security;
alter table public.cheers enable row level security;

create policy "anyone can view attractions" on public.attractions for select using (true);
create policy "build your own attraction" on public.attractions for insert to authenticated with check (builder = auth.uid());
create policy "edit your own attraction" on public.attractions for update to authenticated using (builder = auth.uid()) with check (builder = auth.uid());

create policy "anyone can view cheers" on public.cheers for select using (true);
create policy "cheer as yourself" on public.cheers for insert to authenticated with check (fan = auth.uid());

-- cheer_count is only ever changed by the trigger below
revoke update on public.attractions from anon, authenticated;
grant update (builder_name, name, tagline, link, icon, pos_x, pos_y) on public.attractions to authenticated;

create function public.count_cheer() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.attractions set cheer_count = cheer_count + 1 where id = new.attraction_id;
  return new;
end $$;

create trigger on_cheer after insert on public.cheers
for each row execute function public.count_cheer();

alter publication supabase_realtime add table public.attractions;
