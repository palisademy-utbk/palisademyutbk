-- ============================================================================
-- PALISADEMY — 024 notifications
-- Notifikasi in-app: premium mau habis, konten baru, pencapaian, sistem.
-- ============================================================================

create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  title      text not null,
  message    text,
  type       text not null default 'SYSTEM',
  is_read    boolean not null default false,
  created_at timestamptz not null default now(),

  constraint notifications_type_check check (
    type in ('PREMIUM_EXPIRING', 'NEW_CONTENT', 'SYSTEM', 'ACHIEVEMENT')
  ),
  constraint notifications_title_not_blank check (char_length(btrim(title)) >= 2)
);

comment on table public.notifications is 'Notifikasi in-app per user.';

create index if not exists notifications_user_idx       on public.notifications (user_id, created_at desc);
create index if not exists notifications_user_unread_idx on public.notifications (user_id) where is_read = false;

alter table public.notifications enable row level security;

drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (user_id = auth.uid());

-- Client hanya boleh menandai dibaca (is_read), tidak boleh membuat/mengubah isi.
drop policy if exists "notifications_update_read_own" on public.notifications;
create policy "notifications_update_read_own"
  on public.notifications for update
  to authenticated
  using (user_id = auth.uid() and is_read = false)
  with check (user_id = auth.uid() and is_read = true);
