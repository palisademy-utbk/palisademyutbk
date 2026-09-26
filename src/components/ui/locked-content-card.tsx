import { Crown, Lock } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib/constants";

/**
 * Locked state elegan untuk konten PREMIUM (Bagian 8).
 * Isi materi/soal TIDAK ditampilkan sama sekali (tidak diblur dari data asli),
 * sehingga tidak ada yang bocor ke user FREE.
 */

interface LockedContentCardProps {
  /** Jenis konten untuk judul: "Materi", "Simulasi", "Paket Latihan", "Soal". */
  contentType?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  /** Tampilkan pratinjau samar (tanpa data asli) agar terasa premium, bukan memaksa. */
  showTeaser?: boolean;
}

export function LockedContentCard({
  contentType = "Konten",
  title,
  description,
  ctaLabel = "Upgrade ke Premium",
  ctaHref = ROUTES.premium,
  showTeaser = true,
}: LockedContentCardProps) {
  return (
    <div className="pal-locked pal-animate-in">
      <span className="pal-locked-icon" aria-hidden="true">
        <Lock size={22} />
      </span>

      <h2 className="pal-locked-title">
        {title ?? `${contentType} Premium`}{" "}
        <span className="pal-badge pal-badge--premium ms-1 align-middle">
          <Crown size={11} aria-hidden="true" />
          Premium
        </span>
      </h2>

      <p className="pal-locked-text">
        {description ??
          `${contentType} ini tersedia untuk pengguna Premium. Dapatkan akses ke seluruh materi, latihan, simulasi, dan modul Palisademy.`}
      </p>

      {showTeaser ? (
        <div className="pal-blurred mb-4" aria-hidden="true">
          <div className="pal-mock-question text-start mx-auto" style={{ maxWidth: 520 }}>
            <div className="pal-mock-title mb-2">Contoh isi {contentType.toLowerCase()}</div>
            <div className="pal-mock-option">
              <span className="pal-mock-letter">A</span> Pilihan jawaban pertama
            </div>
            <div className="pal-mock-option">
              <span className="pal-mock-letter">B</span> Pilihan jawaban kedua
            </div>
            <div className="pal-mock-option pal-mock-option--active">
              <span className="pal-mock-letter">C</span> Pilihan jawaban ketiga
            </div>
          </div>
        </div>
      ) : null}

      <Link href={ctaHref} className="btn btn-pal btn-lg">
        <Crown size={16} aria-hidden="true" />
        {ctaLabel}
      </Link>

      <p className="small text-muted-pal mt-3 mb-0">
        Mulai dari Rp20.000 untuk 60 hari, atau Rp69.000 untuk akses selamanya.
      </p>
    </div>
  );
}
