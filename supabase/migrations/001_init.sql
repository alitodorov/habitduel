-- Extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

create table public.users (
  id         uuid primary key references auth.users(id) on delete cascade,
  username   text not null unique check (char_length(username) between 2 and 30),
  created_at timestamptz default now() not null
);

create type duel_status  as enum ('pending', 'active', 'completed');
create type stake_badge  as enum ('trophy', 'streak_king', 'champion');

create table public.duels (
  id          uuid primary key default uuid_generate_v4(),
  slug        text not null unique check (char_length(slug) = 8),
  habit_name  text not null check (char_length(habit_name) between 1 and 50),
  duration    integer not null check (duration in (7, 14, 30)),
  stake_badge stake_badge not null,
  creator_id  uuid not null references public.users(id) on delete cascade,
  opponent_id uuid references public.users(id) on delete set null,
  status      duel_status not null default 'pending',
  winner_id   uuid references public.users(id) on delete set null,
  start_date  date,
  end_date    date,
  created_at  timestamptz default now() not null
);

create table public.checkins (
  id           uuid primary key default uuid_generate_v4(),
  duel_id      uuid not null references public.duels(id) on delete cascade,
  user_id      uuid not null references public.users(id) on delete cascade,
  date         date not null,
  validated    boolean not null default false,
  validated_at timestamptz,
  created_at   timestamptz default now() not null,
  unique(duel_id, user_id, date)
);

create table public.user_badges (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.users(id) on delete cascade,
  badge_type stake_badge not null,
  duel_id    uuid not null references public.duels(id) on delete cascade,
  earned_at  timestamptz default now() not null
);

-- ============================================================
-- INDEXES
-- ============================================================

create index idx_duels_creator   on public.duels(creator_id);
create index idx_duels_opponent  on public.duels(opponent_id);
create index idx_duels_slug      on public.duels(slug);
create index idx_checkins_duel   on public.checkins(duel_id);
create index idx_checkins_user   on public.checkins(user_id);
create index idx_badges_user     on public.user_badges(user_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.users       enable row level security;
alter table public.duels       enable row level security;
alter table public.checkins    enable row level security;
alter table public.user_badges enable row level security;

-- users: lecture propre profil + profils publics (pour affichage adversaire)
create policy "users_select_own" on public.users
  for select using (true);

create policy "users_insert_own" on public.users
  for insert with check (auth.uid() = id);

create policy "users_update_own" on public.users
  for update using (auth.uid() = id);

-- duels: voir ses propres duels (créateur ou adversaire) + duel par slug (pour rejoindre)
create policy "duels_select_participant" on public.duels
  for select using (
    auth.uid() = creator_id
    or auth.uid() = opponent_id
    or status = 'pending'
  );

create policy "duels_insert_creator" on public.duels
  for insert with check (auth.uid() = creator_id);

create policy "duels_update_participant" on public.duels
  for update using (
    auth.uid() = creator_id
    or auth.uid() = opponent_id
    -- Allow joining a pending duel (opponent_id is null, joiner is not creator)
    or (status = 'pending' and opponent_id is null and auth.uid() != creator_id)
  );

-- checkins: voir checkins de ses duels uniquement
create policy "checkins_select_participant" on public.checkins
  for select using (
    exists (
      select 1 from public.duels d
      where d.id = duel_id
        and (d.creator_id = auth.uid() or d.opponent_id = auth.uid())
    )
  );

create policy "checkins_insert_own" on public.checkins
  for insert with check (auth.uid() = user_id);

create policy "checkins_update_validate" on public.checkins
  for update using (
    -- adversaire peut valider, pas son propre checkin
    exists (
      select 1 from public.duels d
      where d.id = duel_id
        and (d.creator_id = auth.uid() or d.opponent_id = auth.uid())
        and auth.uid() != user_id
    )
  );

-- user_badges: voir ses propres badges
create policy "badges_select_own" on public.user_badges
  for select using (auth.uid() = user_id);

create policy "badges_insert_system" on public.user_badges
  for insert with check (auth.uid() = user_id);

-- ============================================================
-- FUNCTION: Auto-complete duel when end_date passed
-- ============================================================

create or replace function public.complete_expired_duels()
returns void
language plpgsql
security definer
as $$
declare
  d record;
  creator_streak integer;
  opponent_streak integer;
  winner uuid;
begin
  for d in
    select * from public.duels
    where status = 'active' and end_date < current_date
  loop
    select count(*) into creator_streak
    from public.checkins
    where duel_id = d.id and user_id = d.creator_id and validated = true;

    select count(*) into opponent_streak
    from public.checkins
    where duel_id = d.id and user_id = d.opponent_id and validated = true;

    if creator_streak > opponent_streak then
      winner := d.creator_id;
    elsif opponent_streak > creator_streak then
      winner := d.opponent_id;
    else
      winner := null;
    end if;

    update public.duels
    set status = 'completed', winner_id = winner
    where id = d.id;

    if winner is not null then
      insert into public.user_badges(user_id, badge_type, duel_id)
      values (winner, d.stake_badge, d.id)
      on conflict do nothing;
    end if;
  end loop;
end;
$$;

-- ============================================================
-- REALTIME: enable for live scoreboard
-- ============================================================

alter publication supabase_realtime add table public.checkins;
alter publication supabase_realtime add table public.duels;
