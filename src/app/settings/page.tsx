import { Crown, Settings as SettingsIcon, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";

import { AuthShell } from "@/components/layout/auth-shell";
import { ProfileForm } from "@/components/profile/profile-form";
import { PageHeader } from "@/components/ui/page-header";
import { getShellData } from "@/lib/shell-data";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { formatDateLong } from "@/lib/utils";

import { updateSettingsAction } from "./actions";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pengaturan Akun",
  description: `Kelola profil dan informasi akademik akun ${APP_NAME} kamu.`,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Pengaturan Akun (Bagian 10.14). */
export default async function SettingsPage() {
  const shell = await getShellData("/settings");
  const { user, profile, subscription } = shell;

  return (
    <AuthShell
      fullName={profile.full_name ?? user.full_name}
      email={user.email}
      avatarUrl={profile.avatar_url ?? user.avatar_url}
      isPremium={subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/settings"
    >
      <PageHeader
        eyebrow={
          <span className="pal-eyebrow">
            <SettingsIcon size={13} aria-hidden="true" />
            Akun
          </span>
        }
        title="Pengaturan Akun"
        description="Perbarui data diri dan informasi akademikmu. Perubahan langsung tersimpan ke database."
        crumbs={[{ label: "Dashboard", href: ROUTES.dashboard }, { label: "Pengaturan" }]}
      />

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <section className="pal-card mb-4" aria-labelledby="judul-informasi-akademik">
            <h2 id="judul-informasi-akademik" className="h6 fw-bold mb-1">
              Informasi Akademik
            </h2>
            <p className="small text-muted-pal mb-4">
              Data ini dipakai untuk menyapa kamu di dashboard dan menyesuaikan statistik belajar.
            </p>

            <ProfileForm
              action={updateSettingsAction}
              variant="settings"
              submitLabel="Simpan Perubahan"
              submittingLabel="Menyimpan perubahan..."
              showAvatar={profile.avatar_url ?? user.avatar_url}
              email={user.email}
              defaultValues={{
                fullName: profile.full_name ?? "",
                school: profile.school ?? "",
                province: profile.province ?? "",
              }}
            />
          </section>

          <section className="pal-card" aria-labelledby="judul-akun-google">
            <h2 id="judul-akun-google" className="h6 fw-bold mb-3">
              Akun Google
            </h2>
            <dl className="row small mb-0">
              <dt className="col-5 col-sm-4 text-muted-pal fw-medium">Email</dt>
              <dd className="col-7 col-sm-8 fw-semibold">{user.email ?? "-"}</dd>

              <dt className="col-5 col-sm-4 text-muted-pal fw-medium">Foto profil</dt>
              <dd className="col-7 col-sm-8">
                {profile.avatar_url || user.avatar_url ? "Diambil otomatis dari Google" : "Belum tersedia"}
              </dd>

              <dt className="col-5 col-sm-4 text-muted-pal fw-medium">Bergabung</dt>
              <dd className="col-7 col-sm-8">{formatDateLong(profile.created_at)}</dd>
            </dl>
            <p className="small text-muted-pal mt-3 mb-0" style={{ lineHeight: 1.7 }}>
              Email dan foto profil dikelola oleh akun Google kamu, sehingga tidak dapat diubah dari
              {APP_NAME}. Masuk ke {APP_NAME} hanya menggunakan Google.
            </p>
          </section>
        </div>

        <div className="col-12 col-lg-5">
          <section className="pal-card mb-4" aria-labelledby="judul-status-langganan">
            <h2 id="judul-status-langganan" className="h6 fw-bold mb-3">
              Status Langganan
            </h2>
            {subscription.is_premium ? (
              <>
                <span className="pal-status-pill pal-status-pill--premium mb-3">
                  <Crown size={15} aria-hidden="true" />
                  {subscription.plan_name ?? "Premium"} Aktif
                </span>
                <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
                  {subscription.expires_at
                    ? `Berlaku sampai ${formatDateLong(subscription.expires_at)}.`
                    : "Paket selamanya — berlaku tanpa batas waktu."}
                </p>
                <Link href={ROUTES.premium} className="btn btn-pal-soft btn-sm w-100">
                  Kelola Paket
                </Link>
              </>
            ) : (
              <>
                <span className="pal-status-pill pal-status-pill--free mb-3">
                  <UserRound size={15} aria-hidden="true" />
                  Free Plan
                </span>
                <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
                  Kamu memakai paket gratis. Upgrade untuk membuka seluruh materi, latihan,
                  simulasi, dan modul paket.
                </p>
                <Link href={ROUTES.premium} className="btn btn-pal btn-sm w-100">
                  <Crown size={15} aria-hidden="true" />
                  Upgrade ke Premium
                </Link>
              </>
            )}
          </section>

          <section className="pal-card" aria-labelledby="judul-keamanan">
            <h2 id="judul-keamanan" className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
              <ShieldCheck size={16} className="text-primary-pal" aria-hidden="true" />
              Keamanan & Privasi
            </h2>
            <ul className="small text-muted-pal ps-3 mb-3" style={{ lineHeight: 1.8 }}>
              <li>Masuk hanya dengan Google OAuth — tidak ada kata sandi yang disimpan.</li>
              <li>Skor dan status Premium dihitung di server, bukan di browser.</li>
              <li>Data belajar hanya bisa diakses oleh akunmu sendiri.</li>
            </ul>
            <div className="d-flex flex-wrap gap-2">
              <Link href={ROUTES.profile} className="btn btn-pal-outline btn-sm">
                Lihat Profil Publik
              </Link>
              <Link href="/privacy" className="btn btn-pal-outline btn-sm">
                Privacy Policy
              </Link>
            </div>
          </section>
        </div>
      </div>
    </AuthShell>
  );
}
