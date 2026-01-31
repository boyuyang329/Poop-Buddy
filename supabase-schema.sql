-- PoopBuddy Supabase Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Groups table (create first because profiles references it)
create table groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text unique not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- User profiles
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  nickname text,
  avatar_emoji text default '💩',
  group_id uuid references groups(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Poop records
create table poop_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null,
  shape text not null,  -- banana/grape/perfect/flood
  duration text not null,  -- flash/normal/marathon
  satisfaction int not null check (satisfaction >= 1 and satisfaction <= 5),
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Achievements
create table achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null,
  achievement_type text not null,
  unlocked_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, achievement_type)
);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table poop_records enable row level security;
alter table groups enable row level security;
alter table achievements enable row level security;

-- Profiles policies
create policy "Users can view all profiles"
  on profiles for select
  using (true);

create policy "Users can insert their own profile"
  on profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

-- Poop records policies
create policy "Users can view their own records"
  on poop_records for select
  using (auth.uid() = user_id);

create policy "Users can view group members records"
  on poop_records for select
  using (
    exists (
      select 1 from profiles p1
      join profiles p2 on p1.group_id = p2.group_id
      where p1.id = auth.uid()
      and p2.id = poop_records.user_id
      and p1.group_id is not null
    )
  );

create policy "Users can insert their own records"
  on poop_records for insert
  with check (auth.uid() = user_id);

-- Groups policies
create policy "Anyone can view groups"
  on groups for select
  using (true);

create policy "Authenticated users can create groups"
  on groups for insert
  with check (auth.uid() is not null);

-- Achievements policies
create policy "Users can view their own achievements"
  on achievements for select
  using (auth.uid() = user_id);

create policy "Users can insert their own achievements"
  on achievements for insert
  with check (auth.uid() = user_id);

-- Create indexes for better performance
create index idx_poop_records_user_id on poop_records(user_id);
create index idx_poop_records_created_at on poop_records(created_at);
create index idx_profiles_group_id on profiles(group_id);
create index idx_achievements_user_id on achievements(user_id);
