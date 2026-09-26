import { redirect } from "next/navigation";

import { CategoriesSection } from "@/components/landing/categories-section";
import { CtaSection } from "@/components/landing/cta-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { HeroSection } from "@/components/landing/hero-section";
import { LearningPathSection } from "@/components/landing/learning-path-section";
import { Footer } from "@/components/layout/footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { ROUTES } from "@/lib/constants";
import { isDemoMode } from "@/lib/env";
import { getCurrentUser, getProfile } from "@/services/profile-service";

/**
 * Landing page publik (Bagian 4 & 10.1).
 * Bila user SUDAH login → redirect ke /dashboard.
 *
 * `force-dynamic` dipakai karena halaman ini harus mengecek status login pada
 * setiap request (Bagian 4: "Jika sudah login → redirect /dashboard").
 *
 * Pratinjau tanpa Supabase: buka "/?preview=public" untuk melihat landing page
 * walau identitas demo sedang aktif (cookie disimpan agar tetap konsisten).
 */
export const dynamic = "force-dynamic";

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  // Cookie pratinjau publik diset oleh middleware (halaman tidak boleh menulis
  // cookie). Bila middleware belum sempat berjalan, param ?preview=public tetap
  // dihormati pada request ini.
  const { preview } = await searchParams;
  const publicPreview = isDemoMode && preview === "public";

  if (!publicPreview) {
    const user = await getCurrentUser();

    if (user) {
      const profile = await getProfile(user.id);
      redirect(profile?.is_complete ? ROUTES.dashboard : ROUTES.setupProfile);
    }
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <PublicNavbar />
      {publicPreview ? <PublicPreviewNote /> : null}
      <main id="konten-utama" className="flex-grow-1">
        <HeroSection />
        <FeaturesSection />
        <CategoriesSection />
        <LearningPathSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}

/** Penanda kecil agar jelas bahwa ini pratinjau landing page mode demo. */
function PublicPreviewNote() {
  return (
    <div
      role="status"
      style={{
        background: "#F1EDFF",
        color: "#4C2FD9",
        borderBottom: "1px solid #ddd3ff",
        fontSize: "0.8125rem",
        fontWeight: 600,
        textAlign: "center",
        padding: "0.5rem 1rem",
      }}
    >
      Pratinjau landing page publik ·{" "}
      <a href="/dashboard" style={{ color: "#4C2FD9", textDecoration: "underline" }}>
        kembali ke dashboard demo
      </a>
    </div>
  );
}
