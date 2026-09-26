# Palisademy

Platform latihan & persiapan **SNBT/UTBK**: materi per subtes, latihan soal dengan pembahasan,
tes simulasi berskor 1000, dan modul paket latihan. Model bisnis **freemium** — pembayaran
Premium diproses di luar aplikasi melalui **Lynk.id**, lalu diverifikasi admin.

Stack: **Next.js 15 (App Router) + TypeScript strict + Bootstrap 5 (SCSS kustom) + Supabase
(PostgreSQL, Auth Google OAuth, RLS, RPC)**. Tanpa Tailwind. Siap deploy ke Vercel.

---

## Status implementasi

| Fase | Isi | Status |
| --- | --- | --- |
| Fase 0 | Skema database (23 tabel), RLS, trigger, RPC, seed | ✅ selesai |
| Fase 1 | Landing, auth Google, setup profil, dashboard, kategori, materi, latihan, simulasi, modul paket, riwayat, profil, pengaturan, premium, privacy/terms | ✅ selesai |
| Fase 2–6 | Admin panel, notifikasi lanjutan, bookmark/catatan UI, analitik, hardening | ⏳ menunggu instruksi |

---

## Menjalankan proyek

```bash
npm install
cp .env.example .env.local   # isi kredensial Supabase (lihat bagian di bawah)
npm run dev                  # http://localhost:3000
```

Perintah lain:

```bash
npm run typecheck   # tsc --noEmit (strict)
npm run build       # build produksi
npm run start       # jalankan hasil build
```

### Mode demo (tanpa Supabase)

Bila `NEXT_PUBLIC_SUPABASE_URL` / anon key belum diisi, aplikasi otomatis masuk **mode demo**:
seluruh halaman tetap bisa dibuka memakai data contoh di `src/lib/demo-data.ts` sehingga UI dapat
ditinjau lebih dulu.

- `NEXT_PUBLIC_DEMO_MODE=true` (default di `.env.local` pengembangan) → demo aktif.
- Mode demo **tidak pernah** memengaruhi skor sungguhan maupun status Premium di database.
- Melihat tampilan Premium saat demo:

  ```bash
  curl -X POST http://localhost:3000/api/demo/premium -H 'Content-Type: application/json' -d '{"on":true}'
  ```

  Endpoint ini menolak (403) begitu Supabase terkonfigurasi. Toggle disimpan sebagai cookie
  `palisademy_demo_premium`.
- Melihat landing page publik saat demo (identitas demo membuat `/` redirect ke dashboard):
  buka `/?preview=public`.

---

## Setup Supabase

### 1. Buat project & jalankan migrasi

Buat project baru di [supabase.com](https://supabase.com), lalu jalankan file di
`supabase/migrations/` **berurutan** melalui SQL Editor (atau `supabase db push` bila memakai CLI):

```
001_create_foundation.sql        → extension, enum, admin_users, is_admin()
002_create_profiles.sql
003_create_subscription_plans.sql
004_create_subscriptions.sql
005_create_payments.sql
006_create_categories.sql
007_create_materials.sql
008_create_material_sections.sql
009_create_questions.sql
010_create_question_tags.sql
011_create_question_tag_relations.sql
012_create_packages.sql
013_create_package_questions.sql
014_create_simulations.sql
015_create_simulation_questions.sql
016_create_attempts.sql
017_create_attempt_questions.sql
018_create_user_progress.sql
019_create_bookmarks.sql
020_create_notes.sql
021_create_user_daily_activity.sql
022_create_achievements.sql
023_create_user_achievements.sql
024_create_notifications.sql
025_create_views.sql               → view statistik & riwayat
026_functions_premium_access.sql   → get_user_subscription, is_premium_user, can_access_content, verify_payment_admin
027_rpc_scoring.sql                → start/finalize attempt (SKOR DIHITUNG DI DATABASE)
028_create_triggers.sql            → handle_new_user, streak, notifikasi
029_rpc_content_gating.sql         → get_material_list/detail dsb. (isi premium dikosongkan di server)
999_rls_audit.sql                  → laporan audit RLS (opsional, read-only)
```

Lalu jalankan `supabase/seed.sql` untuk kategori, materi, bank soal, paket, simulasi, achievement,
dan paket langganan (Free Rp0, Premium 60 Hari Rp20.000, Premium Selamanya Rp69.000).

### 2. Isi `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR-SERVICE-ROLE-KEY   # server-side only, JANGAN pakai prefix NEXT_PUBLIC_
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DEMO_MODE=false
```

`SUPABASE_SERVICE_ROLE_KEY` hanya dibaca di server (server action / route handler) untuk
finalisasi skor dan verifikasi pembayaran. Jangan pernah dikirim ke browser.

### 3. Aktifkan Google OAuth (satu-satunya provider)

1. **Google Cloud Console** → buat OAuth Client ID (Web application).
   - Authorized JavaScript origins: `https://YOUR-PROJECT.supabase.co`
   - Authorized redirect URI: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
2. **Supabase Dashboard** → Authentication → Providers → **Google** → isi Client ID & Secret.
3. **Supabase Dashboard** → Authentication → URL Configuration:
   - Site URL: `NEXT_PUBLIC_SITE_URL` (mis. `http://localhost:3000`, di produksi `https://app.palisademy.id`)
   - Redirect URLs: tambahkan `http://localhost:3000/auth/callback` dan URL produksi
     `https://domainkamu/auth/callback`.
4. Provider lain (email/password, Facebook, GitHub) **dimatikan** — sesuai spesifikasi.

Alur login: tombol "Masuk dengan Google" → server action `startGoogleSignIn` →
`supabase.auth.signInWithOAuth({ provider: "google" })` → `/auth/callback` menukar code menjadi
session → `profiles.is_complete` diperiksa → `/setup-profile` (login pertama) atau `/dashboard`.

### 4. Isi URL Lynk.id

Kolom `subscription_plans.lynk_url` berisi placeholder `URL_LYNK_ID_DISINI`. Ganti dengan URL
pembayaran Lynk.id yang kamu buat:

```sql
update public.subscription_plans
set lynk_url = 'https://lynk.id/xxxxxxx'
where slug = 'premium-60-hari';
```

Selama masih placeholder, halaman `/premium` menampilkan **"URL pembayaran belum diisi pada paket
ini"** dan tombol beli tidak mengarah ke mana pun — aplikasi tidak pernah mengarang URL.

### 5. Verifikasi pembayaran (Premium aktif)

Pembayaran dicatat `PENDING` saat user menekan "Beli Sekarang". Premium **hanya** aktif setelah
admin memverifikasi:

```sql
-- p_payment_id: id baris di tabel payments (uuid)
-- p_is_valid  : true bila pembayaran cocok/valid
select * from public.verify_payment_admin('ID_PAYMENT_UUID', true, 'Cocok dengan Lynk.id');
```

RPC ini membuat/memperbarui baris `subscriptions` (`status = 'ACTIVE'`, `expires_at = now() +
duration_days`, atau `NULL` untuk paket selamanya) dan mengirim notifikasi ke user.
Halaman `/premium/success` **tidak** mengaktifkan Premium — hanya menampilkan status.

### 6. Deploy ke Vercel

Isi environment variable yang sama seperti `.env.local` di dashboard Vercel, lalu set
`NEXT_PUBLIC_SITE_URL` ke domain produksi dan tambahkan `https://domainkamu/auth/callback` ke
Redirect URLs Supabase.

---

## Aturan keamanan yang dipegang proyek ini

1. **Skor dihitung di server.** Browser hanya mengirim `{ question_id, selected_answer }`;
   `finalize_attempt` (SECURITY DEFINER) menghitung `skor = round(max_score × benar / total)`.
2. **Kunci jawaban tidak pernah dikirim lebih dulu.** Pada mode latihan, pembahasan diambil per
   soal lewat server action `revealPracticeAnswerAction` yang memverifikasi kepemilikan attempt.
3. **Status Premium hanya dari database**: `subscriptions.status = 'ACTIVE'` dan
   (`expires_at IS NULL` atau `expires_at > now()`). Tidak ada flag localStorage/frontend.
4. **Konten premium tidak bocor**: materi/soal PREMIUM untuk user FREE dikosongkan di sisi server
   (RPC 029 + service layer); yang tampil hanya judul + kartu "terkunci".
5. **RLS di semua tabel** — user hanya bisa membaca/menulis datanya sendiri; fungsi admin
   dilindungi `is_admin()`.
6. **Tidak ada secret hardcode.** Semua kredensial lewat environment variable.

---

## Struktur folder

```
src/
  app/                    # rute App Router
    (attempt)/actions.ts  # server action simpan/finalisasi/batalkan pengerjaan
    (material)/actions.ts # server action progress baca materi
    api/demo/premium/     # toggle premium khusus mode demo
    auth/callback|error   # OAuth Google
    dashboard, tps, literasi, modul, history, profile, settings, premium
    login, setup-profile, privacy, terms
  components/
    attempt/              # runner latihan/simulasi/paket + tampilan hasil
    category/, material/, question/, history/, dashboard/, charts/
    layout/, landing/, auth/, profile/, premium/, ui/
  hooks/                  # use-countdown, use-attempt-session
  lib/                    # constants, env, utils, supabase client, demo-data
  services/               # akses data (profile, subscription, category, material,
                          #  package, attempt, stats) — satu-satunya pintu ke Supabase
  styles/                 # bootstrap.scss (override variabel) + globals.scss (pal-*)
  types/database.ts       # tipe baris 23 tabel + payload RPC
supabase/
  migrations/001–029, 999_rls_audit.sql
  seed.sql
```

Desain memakai token warna `#6C4BF4` (primary), `#4C2FD9` (dark), `#F1EDFF` (soft),
`#4F8CFF` (accent), font Inter/Plus Jakarta Sans, radius 12–20px, dan wajib responsif
(hamburger di mobile, kartu satu kolom).
