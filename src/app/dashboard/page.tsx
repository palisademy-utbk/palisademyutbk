import { Award, BarChart3, ListChecks, Target, TrendingUp } from "lucide-react";

import { ActivityBarChart } from "@/components/charts/activity-bar-chart";
import { ScoreTrendChart } from "@/components/charts/score-trend-chart";
import { ContinueLearning } from "@/components/dashboard/continue-learning";
import { MainMenuCards } from "@/components/dashboard/main-menu-cards";
import { PremiumStatusCard } from "@/components/dashboard/premium-status-card";
import { ProgressCard } from "@/components/dashboard/progress-card";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { AuthShell } from "@/components/layout/auth-shell";
import { StatCard } from "@/components/ui/stat-card";
import { APP_NAME } from "@/lib/constants";
import { getShellData } from "@/lib/shell-data";
import { formatDuration, getFirstName } from "@/lib/utils";
import { getDashboardData } from "@/services/stats-service";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: `Ringkasan progress belajar, latihan, dan simulasi SNBT kamu di ${APP_NAME}.`,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Dashboard user (Bagian 10.2).
 * Urutan: Greeting → Progress Belajar → Status Premium → 3 Menu Utama →
 * Continue Learning & Recent Activity → Statistik → Grafik skor → Footer.
 */
export default async function DashboardPage() {
  const [shell, dashboard] = await Promise.all([
    getShellData("/dashboard"),
    getDashboardData(),
  ]);

  const { user, profile, subscription, notifications } = shell;
  const { stats, scoreTrend, weeklyActivity, recentAttempts, continueLearning, achievements } =
    dashboard;

  const firstName = getFirstName(profile.full_name ?? user.full_name);

  return (
    <AuthShell
      fullName={profile.full_name ?? user.full_name}
      email={user.email}
      avatarUrl={profile.avatar_url ?? user.avatar_url}
      isPremium={subscription.is_premium}
      notifications={notifications}
      currentPath="/dashboard"
    >
      {/* Greeting */}
      <div className="pal-page-header">
        <h1 className="h3 fw-bold mb-1 pal-animate-in">Halo, {firstName} 👋</h1>
        <p className="pal-section-subtitle mb-0 pal-animate-in pal-delay-1">
          Siap melanjutkan persiapan SNBT hari ini?
        </p>
      </div>

      <div className="d-grid gap-3 gap-lg-4">
        {/* Progress Belajar */}
        <ProgressCard
          percent={stats.progressPercent}
          completed={stats.materialsCompleted}
          total={stats.materialsTotal}
          streakDays={stats.currentStreak}
          studyMinutes={stats.studyMinutes}
        />

        {/* Status Premium / Free */}
        <PremiumStatusCard subscription={subscription} />

        {/* 3 Menu Utama */}
        <MainMenuCards />

        {/* Continue Learning & Recent Activity */}
        <div className="row g-3 g-lg-4">
          <div className="col-12 col-lg-6">
            <ContinueLearning items={continueLearning} />
          </div>
          <div className="col-12 col-lg-6">
            <RecentActivity items={recentAttempts} />
          </div>
        </div>

        {/* Statistik */}
        <section aria-labelledby="judul-statistik">
          <h2 id="judul-statistik" className="h5 fw-bold mb-3">
            Statistik Belajar
          </h2>
          <div className="row g-3">
            <div className="col-6 col-xl-3">
              <StatCard
                icon={ListChecks}
                label="Total Latihan"
                value={stats.totalAttempts}
                suffix="sesi"
                hint="Latihan, simulasi, dan paket yang diselesaikan"
              />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard
                icon={Target}
                label="Total Soal"
                value={stats.totalQuestionsAnswered}
                suffix="soal"
                hint={`${stats.totalCorrect} di antaranya dijawab benar`}
                tone="blue"
              />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard
                icon={BarChart3}
                label="Rata-rata Skor"
                value={stats.averageScore}
                suffix={`/ ${scoreTrend[0]?.maxScore ?? 1000}`}
                hint={`Skor terbaik ${stats.bestScore}`}
              />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard
                icon={Award}
                label="Materi Selesai"
                value={`${stats.materialsCompleted}/${stats.materialsTotal}`}
                hint={`${formatDuration(stats.studyMinutes * 60)} waktu belajar`}
                tone="blue"
              />
            </div>
          </div>
        </section>

        {/* Grafik */}
        <div className="row g-3 g-lg-4">
          <div className="col-12 col-lg-7">
            <section className="pal-card h-100" aria-labelledby="judul-grafik-skor">
              <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                <div>
                  <h2 id="judul-grafik-skor" className="h6 fw-bold mb-1">
                    Perkembangan Skor
                  </h2>
                  <p className="small text-muted-pal mb-0">
                    10 tes terakhir · skor maksimum mengikuti paket/simulasi
                  </p>
                </div>
                <span className="pal-icon-badge" aria-hidden="true">
                  <TrendingUp size={18} />
                </span>
              </div>
              <ScoreTrendChart data={scoreTrend} />
            </section>
          </div>

          <div className="col-12 col-lg-5">
            <section className="pal-card h-100" aria-labelledby="judul-aktivitas-harian">
              <h2 id="judul-aktivitas-harian" className="h6 fw-bold mb-1">
                Aktivitas Harian
              </h2>
              <p className="small text-muted-pal mb-3">14 hari terakhir</p>
              <ActivityBarChart data={weeklyActivity} />

              {achievements.length > 0 ? (
                <>
                  <hr className="pal-divider" />
                  <h3 className="h6 fw-bold mb-2">Pencapaian Terbaru</h3>
                  <ul className="list-unstyled d-flex flex-wrap gap-2 mb-0">
                    {achievements.slice(0, 4).map((achievement) => (
                      <li key={achievement.id}>
                        <span className="pal-status-pill pal-status-pill--premium" style={{ padding: "0.3125rem 0.625rem", fontSize: "0.8125rem" }}>
                          🏅 {achievement.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
