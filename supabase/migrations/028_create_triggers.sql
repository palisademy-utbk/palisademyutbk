-- ============================================================================
-- PALISADEMY — 028 Triggers (auth signup, notifikasi, maintenance)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. handle_new_user() — dipanggil otomatis setelah signup Google OAuth.
--    Membuat baris profiles (diisi nama & avatar dari metadata Google) dan
--    mengirim notifikasi sambutan. SECURITY DEFINER karena RLS profiles
--    tidak mengizinkan INSERT dari client.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name  text;
  v_avatar_url text;
begin
  v_full_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(btrim(split_part(coalesce(new.email, ''), '@', 1)), '')
  );

  v_avatar_url := coalesce(
    new.raw_user_meta_data ->> 'avatar_url',
    new.raw_user_meta_data ->> 'picture'
  );

  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, v_full_name, v_avatar_url)
  on conflict (id) do nothing;

  insert into public.notifications (user_id, title, message, type)
  values (
    new.id,
    'Selamat datang di Palisademy 👋',
    'Lengkapi profilmu lalu mulai latihan soal SNBT pertamamu.',
    'SYSTEM'
  );

  return new;
end;
$$;

comment on function public.handle_new_user() is
  'Trigger auth.users: buat profil + notifikasi sambutan saat user baru mendaftar.';

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. Sinkronkan avatar/nama dari Google ke profiles saat user login ulang
--    (hanya bila field terkait masih kosong — tidak menimpa editan user).
-- ----------------------------------------------------------------------------
create or replace function public.sync_auth_identity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles p
     set avatar_url = coalesce(p.avatar_url, new.raw_user_meta_data ->> 'avatar_url',
                                              new.raw_user_meta_data ->> 'picture'),
         full_name  = coalesce(nullif(btrim(p.full_name), ''),
                               nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
                               nullif(btrim(new.raw_user_meta_data ->> 'name'), ''))
   where p.id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of raw_user_meta_data on auth.users
  for each row execute function public.sync_auth_identity();

-- ----------------------------------------------------------------------------
-- 3. Reminder premium hampir habis saat user membuka aplikasi (ringan,
--    dedup 1 notifikasi per 7 hari). Alternatif dari cron.
-- ----------------------------------------------------------------------------
create or replace function public.notify_premium_expiring()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'ACTIVE'
     and new.expires_at is not null
     and new.expires_at > now()
     and new.expires_at <= now() + interval '7 days' then
    insert into public.notifications (user_id, title, message, type)
    select
      new.user_id,
      'Premium kamu akan segera berakhir',
      'Masa Premium kamu berakhir dalam ' ||
        greatest(0, ceil(extract(epoch from (new.expires_at - now())) / 86400.0))::int ||
        ' hari. Perpanjang agar akses belajar tidak terputus.',
      'PREMIUM_EXPIRING'
    where not exists (
      select 1 from public.notifications n
      where n.user_id = new.user_id
        and n.type = 'PREMIUM_EXPIRING'
        and n.created_at > now() - interval '7 days'
    );
  end if;

  return new;
end;
$$;

drop trigger if exists subscriptions_notify_expiring on public.subscriptions;
create trigger subscriptions_notify_expiring
  after insert or update on public.subscriptions
  for each row execute function public.notify_premium_expiring();

-- ----------------------------------------------------------------------------
-- 4. Audit: setiap perubahan status pembayaran dicatat waktunya
--    (memudahkan rekonsiliasi manual Lynk.id).
-- ----------------------------------------------------------------------------
alter table public.payments add column if not exists verified_at timestamptz;
alter table public.payments add column if not exists verified_by uuid references auth.users (id);

comment on column public.payments.verified_at is 'Waktu pembayaran diverifikasi admin.';
comment on column public.payments.verified_by is 'Admin yang memverifikasi pembayaran.';

create or replace function public.track_payment_verification()
returns trigger
language plpgsql
as $$
begin
  if new.payment_status is distinct from old.payment_status
     and new.payment_status in ('PAID', 'FAILED', 'REFUNDED') then
    new.verified_at := now();
    new.verified_by := auth.uid();
  end if;
  return new;
end;
$$;

drop trigger if exists payments_track_verification on public.payments;
create trigger payments_track_verification
  before update on public.payments
  for each row execute function public.track_payment_verification();
