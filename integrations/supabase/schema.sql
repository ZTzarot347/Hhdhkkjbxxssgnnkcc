-- Skema Database Supabase untuk AI Agent Cecep — Kantor 3D
-- Cara pakai: buka Supabase -> SQL Editor -> tempel seluruh isi file ini -> klik Run.

-- 1. Tabel log aktivitas 8 staf AI
create table if not exists public.agent_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  staff_code text not null,
  mode text not null default 'chat',
  prompt_text text,
  response_text text,
  status text not null default 'ok',
  created_at timestamptz not null default now()
);

-- 2. Tabel draf konten & produk hasil Alur 4 Tahap
create table if not exists public.content_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  preset_mode text not null default 'edukasi',
  topic text not null,
  research_text text,
  script_text text,
  caption_text text,
  review_text text,
  approval_status text not null default 'draft',
  drive_doc_id text,
  social_post_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index untuk pembacaan cepat per pengguna
create index if not exists idx_agent_logs_user_created
  on public.agent_logs (user_id, created_at desc);

create index if not exists idx_content_drafts_user_created
  on public.content_drafts (user_id, created_at desc);

-- Aktifkan Row Level Security (RLS) agar tiap akun hanya bisa mengakses datanya sendiri
alter table public.agent_logs enable row level security;
alter table public.content_drafts enable row level security;

-- Kebijakan akses agent_logs
drop policy if exists "agent_logs_select_own" on public.agent_logs;
create policy "agent_logs_select_own"
  on public.agent_logs for select
  using (auth.uid() = user_id);

drop policy if exists "agent_logs_insert_own" on public.agent_logs;
create policy "agent_logs_insert_own"
  on public.agent_logs for insert
  with check (auth.uid() = user_id);

drop policy if exists "agent_logs_delete_own" on public.agent_logs;
create policy "agent_logs_delete_own"
  on public.agent_logs for delete
  using (auth.uid() = user_id);

-- Kebijakan akses content_drafts
drop policy if exists "content_drafts_select_own" on public.content_drafts;
create policy "content_drafts_select_own"
  on public.content_drafts for select
  using (auth.uid() = user_id);

drop policy if exists "content_drafts_insert_own" on public.content_drafts;
create policy "content_drafts_insert_own"
  on public.content_drafts for insert
  with check (auth.uid() = user_id);

drop policy if exists "content_drafts_update_own" on public.content_drafts;
create policy "content_drafts_update_own"
  on public.content_drafts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "content_drafts_delete_own" on public.content_drafts;
create policy "content_drafts_delete_own"
  on public.content_drafts for delete
  using (auth.uid() = user_id);
