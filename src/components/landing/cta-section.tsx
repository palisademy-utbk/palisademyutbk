import { ArrowRight, Check, Crown } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib/constants";

/**
 * CTA penutup (Bagian 10.1) + teaser Premium.
 * "Mulai Belajar Sekarang" → Google Login bila belum login.
 */
export function CtaSection() {
  return (
    <>
      <section id="premium-teaser" className="pal-section pal-section--soft">
        <div className="pal-container">
          <div
            className="pal-card p-4 p-lg-5"
            style={{
              background: "linear-gradient(135deg,#6C4BF4 0%,#4F8CFF 100%)",
              border: "none",
              color: "#fff",
            }}
          >
            <div className="row align-items-center g-4">
              <div className="col-12 col-lg-7">
                <span
                  className="pal-badge"
                  style={{ background: "rgba(255,255,255,.18)", color: "#fff" }}
                >
                  <Crown size={11} aria-hidden="true" />
                  Palisademy Premium
                </span>
                <h2 className="pal-section-title mt-3 mb-2" style={{ color: "#fff" }}>
                  Buka seluruh materi, latihan, simulasi, dan modul paket
                </h2>
                <p style={{ color: "rgba(255,255,255,.88)", lineHeight: 1.75 }} className="mb-0">
                  Mulai gratis selamanya. Upgrade kapan saja untuk membuka konten premium,
                  statistik lengkap, dan riwayat tanpa batas.
                </p>
              </div>
              <div className="col-12 col-lg-5">
                <ul className="list-unstyled d-grid gap-2 mb-4">
                  {[
                    "Seluruh materi & cara cepat",
                    "Semua latihan dan tes simulasi",
                    "Modul Paket 2 dan Paket 3",
                    "Statistik & riwayat lengkap",
                  ].map((item) => (
                    <li key={item} className="d-flex align-items-center gap-2" style={{ color: "#fff" }}>
                      <span
                        aria-hidden="true"
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 999,
                          background: "rgba(255,255,255,.2)",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flex: "0 0 auto",
                        }}
                      >
                        <Check size={12} />
                      </span>
                      <span className="small fw-medium">{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={ROUTES.premium}
                  className="btn btn-lg w-100"
                  style={{ background: "#fff", color: "#4C2FD9", border: "none", fontWeight: 700 }}
                >
                  Lihat Paket Premium
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <p className="small mt-3 mb-0" style={{ color: "rgba(255,255,255,.8)" }}>
                  Mulai dari Rp20.000 · pembayaran aman melalui Lynk.id
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="bantuan" className="pal-section">
        <div className="pal-container text-center">
          <h2 className="pal-section-title">Siap mulai mempersiapkan SNBT?</h2>
          <p className="pal-section-subtitle mx-auto mb-4">
            Buat akun gratis dengan Google, lengkapi profilmu, dan langsung kerjakan latihan
            pertamamu hari ini.
          </p>
          <div className="d-flex flex-wrap gap-3 justify-content-center">
            <Link href={ROUTES.login} className="btn btn-pal btn-lg">
              Mulai Belajar Sekarang
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="#fitur" className="btn btn-pal-outline btn-lg">
              Pelajari Fiturnya
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
