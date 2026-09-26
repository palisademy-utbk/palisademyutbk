import { Footer } from "@/components/layout/footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { APP_NAME } from "@/lib/constants";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Kebijakan privasi ${APP_NAME}: data apa yang kami simpan dan bagaimana kami melindunginya.`,
};

/** Privacy Policy (tautan footer — Bagian 10.1). */
export default function PrivacyPage() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <PublicNavbar />
      <main id="konten-utama" className="flex-grow-1 pal-section">
        <div className="pal-container pal-narrow">
          <h1 className="h3 fw-bold mb-2">Privacy Policy</h1>
          <p className="small text-muted-pal mb-4">Terakhir diperbarui: Januari 2026</p>

          <div className="pal-prose">
            <h2>1. Data yang kami kumpulkan</h2>
            <p>
              {APP_NAME} hanya mengumpulkan data yang dibutuhkan untuk menyediakan layanan belajar:
              nama, email, dan foto profil dari akun Google kamu; nama sekolah dan provinsi yang
              kamu isi sendiri; serta data aktivitas belajar seperti materi yang dibaca, jawaban
              soal, skor, dan riwayat latihan.
            </p>

            <h2>2. Cara kami memakai data</h2>
            <p>
              Data aktivitas dipakai untuk menampilkan progress, statistik, dan riwayat belajar
              milikmu sendiri. Kami tidak menjual data pribadi kepada pihak ketiga.
            </p>

            <h2>3. Autentikasi</h2>
            <p>
              Masuk ke {APP_NAME} hanya melalui Google OAuth yang dikelola Supabase Auth. Kami
              tidak menyimpan kata sandi apa pun.
            </p>

            <h2>4. Pembayaran</h2>
            <p>
              Pembayaran paket Premium diproses di luar {APP_NAME} melalui Lynk.id. Kami hanya
              mencatat status pembayaran (menunggu, berhasil, gagal) beserta referensi transaksi
              untuk keperluan verifikasi. Data kartu atau rekening tidak pernah disimpan di sistem
              kami.
            </p>

            <h2>5. Keamanan</h2>
            <p>
              Seluruh tabel database dilindungi Row Level Security sehingga setiap pengguna hanya
              dapat mengakses datanya sendiri. Perhitungan skor dan status Premium dilakukan di
              server, bukan di browser.
            </p>

            <h2>6. Hak kamu</h2>
            <p>
              Kamu dapat memperbarui data profil melalui halaman Pengaturan. Untuk permintaan
              penghapusan data, hubungi tim {APP_NAME} melalui kanal resmi kami.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
