import {
  Award,
  BookOpenCheck,
  Crown,
  Flame,
  ListChecks,
  MapPin,
  School,
  Settings,
  Target,
  TrendingUp,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import { ScoreTrendChart } from "@/components/charts/score-trend-chart";
import { AuthShell } from "@/components/layout/auth-shell";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatCard } from "@/components/ui/stat-card";
import { ROUTES } from "@/lib/constants";
import { getLucideIcon } from "@/lib/lucide";
import { getShellData } from "@/lib/shell-data";
import { formatDateLong, formatDuration, getInitials } from "@/lib/utils";
import { getDashboardData } from "@/services/stats-service";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil",
  description: "Profil belajar, pencapaian, dan perkembangan skor kamu di Palisademy.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Profil user (Bagian 4: /profile). */
export default async function ProfilePage() {
  const [shell, dashboard] = await Promise.all([
    getShellData("/profile"),
    getDashboardData(),
  ]);

  const { user, profile, subscription } = shell;
  const { stats, scoreTrend, achievements } = dashboard;
  const avatarUrl = profile.avatar_url ?? user.avatar_url;

  return (
    <AuthShell
      fullName={profile.full_name ?? user.full_name}
      email={user.email}
      avatarUrl={avatarUrl}
      isPremium={subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/profile"
    >
      <PageHeader
        eyebrow={<span className="pal-eyebrow"><UserRound size={13} aria-hidden="true" /> Akun</span>}
        title="Profil Saya"
        description="Ringkasan identitas, progress belajar, dan pencapaianmu."
        crumbs={[{ label: "Dashboard", href: ROUTES.dashboard }, { label: "Profil" }]}
        actions={
          <Link href={ROUTES.settings} className="btn btn-pal-outline btn-sm">
            <Settings size={15} aria-hidden="true" />
            Ubah Data Diri
          </Link>
        }
      />

      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <section className="pal-card text-center" aria-labelledby="judul-identitas">
            <h2 id="judul-identitas" className="visually-hidden">Identitas</h2>
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={`Foto profil ${profile.full_name ?? user.full_name ?? ""}`}
                className="pal-avatar mx-auto mb-3"
                style={{ width: 88, height: 88, fontSize: "1.5rem" }}
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="pal-avatar mx-auto mb-3" style={{ width: 88, height: 88, fontSize: "1.5rem" }} aria-hidden="true">
                {getInitials(profile.full_name ?? user.full_name)}
              </span>
            )}

            <p className="h5 fw-bold mb-1">{profile.full_name ?? user.full_name ?? "Pelajar Palisademy"}</p>
            <p className="small text-muted-pal mb-3">{user.email ?? "-"}</p>

            {subscription.is_premium ? (
              <span className="pal-status-pill pal-status-pill--premium mb-3">
                <Crown size={15} aria-hidden="true" />
                {subscription.plan_name ?? "Premium"} Aktif
              </span>
            ) : (
              <span className="pal-status-pill pal-status-pill--free mb-3">
                <UserRound size={15} aria-hidden="true" />
                Free Plan
              </span>
            )}

            <ul className="list-unstyled d-grid gap-2 small text-start mt-3 mb-0">
              <li className="d-flex align-items-center gap-2">
                <School size={15} className="text-primary-pal flex-shrink-0" aria-hidden="true" />
                <span className="text-muted-pal">{profile.school ?? "Sekolah belum diisi"}</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <MapPin size={15} className="text-primary-pal flex-shrink-0" aria-hidden="true" />
                <span className="text-muted-pal">{profile.province ?? "Provinsi belum diisi"}</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <Flame size={15} className="text-primary-pal flex-shrink-0" aria-hidden="true" />
                <span className="text-muted-pal">
                  Streak {stats.currentStreak} hari · {formatDuration(stats.studyMinutes * 60)} belajar
                </span>
              </li>
            </ul>

            {subscription.is_premium && subscription.expires_at ? (
              <p className="small text-muted-pal mt-3 mb-0">
                Berlaku sampai {formatDateLong(subscription.expires_at)}
              </p>
            ) : null}
          </section>

          <section className="pal-card mt-4" aria-labelledby="judul-progress-profil">
            <h2 id="judul-progress-profil" className="h6 fw-bold mb-3">Progress Materi</h2>
            <ProgressBar
              value={stats.progressPercent}
              label={`${stats.materialsCompleted} dari ${stats.materialsTotal} materi selesai`}
            />
            <Link href={ROUTES.tps} className="btn btn-pal-outline btn-sm w-100 mt-3">
              <BookOpenCheck size={15} aria-hidden="true" />
              Lanjutkan Belajar
            </Link>
          </section>
        </div>

        <div className="col-12 col-lg-8">
          <div className="row g-3 mb-4">
            <div className="col-6 col-xl-3">
              <StatCard icon={ListChecks} label="Total Latihan" value={stats.totalAttempts} suffix="sesi" />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard icon={Target} label="Soal Dijawab" value={stats.totalQuestionsAnswered} tone="blue" />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard icon={TrendingUp} label="Rata-rata Skor" value={stats.averageScore} />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard icon={Award} label="Skor Terbaik" value={stats.bestScore} tone="blue" />
            </div>
          </div>

          <section className="pal-card mb-4" aria-labelledby="judul-grafik-profil">
            <h2 id="judul-grafik-profil" className="h6 fw-bold mb-1">Perkembangan Skor</h2>
            <p className="small text-muted-pal mb-3">10 pengerjaan terakhir</p>
            <ScoreTrendChart data={scoreTrend} height={200} />
          </section>

          <section className="pal-card" aria-labelledby="judul-pencapaian">
            <h2 id="judul-pencapaian" className="h6 fw-bold mb-3">Pencapaian</h2>
            {achievements.length === 0 ? (
              <p className="small text-muted-pal mb-0">
                Belum ada pencapaian yang terbuka. Selesaikan latihan pertamamu untuk membuka badge
                Langkah Pertama.
              </p>
            ) : (
              <ul className="list-unstyled row g-3 mb-0">
                {achievements.map((achievement) => {
                  const Icon = getLucideIcon(achievement.icon ?? "Trophy");
                  return (
                    <li key={achievement.id} className="col-12 col-sm-6">
                      <div className="d-flex align-items-start gap-3 p-3 h-100" style={{ background: "var(--pal-bg-soft)", borderRadius: 12 }}>
                        <span className="pal-icon-badge pal-icon-badge--gradient" aria-hidden="true">
                          <Icon size={17} />
                        </span>
                        <div>
                          <p className="fw-bold mb-1" style={{ fontSize: "0.9375rem" }}>{achievement.name}</p>
                          <p className="small text-muted-pal mb-1">{achievement.description}</p>
                          <p className="small text-muted-pal mb-0">
                            Dibuka {formatDateLong(achievement.unlockedAt)}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </AuthShell>
  );
}
