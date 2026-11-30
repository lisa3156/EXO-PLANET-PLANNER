-- EXO PLANET 巡演账本 · 数据库初始化脚本
-- 用法：打开 Supabase 项目 → 左侧 SQL Editor → New query → 粘贴全部内容 → Run

create table if not exists public.ledgers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '[]'::jsonb,
  updated_at bigint not null default 0
);

alter table public.ledgers enable row level security;

-- 授予前端角色表级权限。行级隔离仍由下面的 RLS 策略保证：
-- 即使 anon/authenticated 能访问表，也只能读写 auth.uid() 匹配自己 user_id 的行。
grant select, insert, update, delete on table public.ledgers to anon, authenticated;

-- 每位用户只能读写自己的那一行，其他人看不到
drop policy if exists "owner select" on public.ledgers;
create policy "owner select" on public.ledgers for select using (auth.uid() = user_id);
drop policy if exists "owner insert" on public.ledgers;
create policy "owner insert" on public.ledgers for insert with check (auth.uid() = user_id);
drop policy if exists "owner update" on public.ledgers;
create policy "owner update" on public.ledgers for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "owner delete" on public.ledgers;
create policy "owner delete" on public.ledgers for delete using (auth.uid() = user_id);
