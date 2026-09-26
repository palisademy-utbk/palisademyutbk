import { Footer } from "@/components/layout/footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { APP_NAME } from "@/lib/constants";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Syarat dan ketentuan penggunaan ${APP_NAME}.`,
};

/** Terms of Service (tautan footer — Bagian 10.1). */
export default function TermsPage() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <PublicNavbar />
      <main id="konten-utama" className="flex-grow-1 pal-section">
        <div className="pal-container pal-narrow">
          <h1 className="h3 fw-bold mb-2">Terms of Service</h1>
          <p className="small text-muted-pal mb-4">Terakhir diperbarui: Januari 2026</p>

          <div className="pal-prose">
            <h2>1. Layanan</h2>
            <p>
              {APP_NAME} adalah platform latihan dan persiapan SNBT yang menyediakan materi,
              latihan soal, tes simulasi, dan modul paket latihan.
            </p>

            <h2>2. Akun</h2>
            <p>
              Satu akun digunakan oleh satu pelajar. Kamu bertanggung jawab menjaga akses ke akun
              Google yang dipakai untuk masuk.
            </p>

            <h2>3. Paket Free dan Premium</h2>
            <p>
              Paket Free tersedia tanpa biaya dengan akses terbatas. Paket Premium membuka seluruh
              materi, latihan, simulasi, dan modul. Status Premium aktif setelah pembayaran
              terverifikasi, dan berakhir sesuai durasi paket — kecuali paket selamanya yang tidak
              memiliki tanggal kedaluwarsa.
            </p>

            <h2>4. Pembayaran &amp; verifikasi</h2>
            <p>
              Pembayaran dilakukan melalui Lynk.id. Setelah membayar, transaksi tercatat berstatus
              menunggu verifikasi. Premium tidak aktif hanya karena kamu kembali dari halaman
              pembayaran; aktivasi terjadi setelah verifikasi selesai.
            </p>

            <h2>5. Integritas akademik</h2>
            <p>
              Skor dihitung oleh sistem {APP_NAME} di server. Upaya memanipulasi skor, menjawab
              dengan bantuan yang tidak diizinkan saat simulasi, atau menyalahgunakan sistem dapat
              mengakibatkan penangguhan akun.
            </p>

            <h2>6. Konten</h2>
            <p>
              Materi dan soal disusun untuk tujuan latihan. Kami berupaya menjaga akurasi, tetapi
              hasil SNBT resmi tetap ditentukan oleh penyelenggara ujian.
            </p>

            <h2>7. Perubahan ketentuan</h2>
            <p>
              Ketentuan ini dapat diperbarui sewaktu-waktu. Perubahan penting akan diumumkan
              melalui notifikasi di dalam aplikasi.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
