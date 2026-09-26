/**
 * DATA DEMO — hanya dipakai saat Supabase belum dikonfigurasi (pratinjau UI).
 *
 * PENTING:
 * - Data ini TIDAK PERNAH menjadi sumber kebenaran status Premium atau skor
 *   pada produksi. Begitu NEXT_PUBLIC_SUPABASE_URL & anon key diisi,
 *   `isSupabaseConfigured` menjadi true dan seluruh service membaca database.
 * - Isi demo mencerminkan seed.sql agar tampilan identik setelah DB terhubung.
 */

import type {
  AccessLevel,
  AnswerLetter,
  CategoryRow,
  MaterialRow,
  MaterialSectionRow,
  PackageRow,
  QuestionRow,
  SimulationRow,
  SubscriptionPlanRow,
} from "@/types/database";

// ---------------------------------------------------------------------------
// Kategori (7 subkategori: 4 TPS + 3 LITERASI)
// ---------------------------------------------------------------------------

type DemoCategory = Omit<CategoryRow, "id" | "created_at" | "updated_at"> & { id: string };

export const DEMO_CATEGORIES: DemoCategory[] = [
  {
    id: "cat-penalaran-umum",
    name: "Penalaran Umum",
    slug: "penalaran-umum",
    type: "TPS",
    description:
      "Mengukur kemampuan bernalar secara logis, menarik kesimpulan, dan menemukan pola.",
    icon: "Brain",
    order_number: 1,
    is_active: true,
  },
  {
    id: "cat-ppu",
    name: "Pengetahuan dan Pemahaman Umum",
    slug: "pengetahuan-dan-pemahaman-umum",
    type: "TPS",
    description: "Mengukur pemahaman makna kata, sinonim, serta gagasan dalam teks umum.",
    icon: "Lightbulb",
    order_number: 2,
    is_active: true,
  },
  {
    id: "cat-pbm",
    name: "Pemahaman Bacaan dan Menulis",
    slug: "pemahaman-bacaan-dan-menulis",
    type: "TPS",
    description:
      "Mengukur kemampuan memahami, menganalisis, dan memperbaiki tulisan sesuai kaidah.",
    icon: "BookOpenText",
    order_number: 3,
    is_active: true,
  },
  {
    id: "cat-kuantitatif",
    name: "Pengetahuan Kuantitatif",
    slug: "pengetahuan-kuantitatif",
    type: "TPS",
    description:
      "Mengukur kemampuan berhitung, aljabar, geometri, statistika, dan penalaran angka.",
    icon: "Calculator",
    order_number: 4,
    is_active: true,
  },
  {
    id: "cat-literasi-id",
    name: "Literasi Bahasa Indonesia",
    slug: "literasi-bahasa-indonesia",
    type: "LITERASI",
    description:
      "Mengukur kemampuan memahami, menganalisis, dan menyimpulkan teks berbahasa Indonesia.",
    icon: "BookMarked",
    order_number: 1,
    is_active: true,
  },
  {
    id: "cat-literasi-en",
    name: "Literasi Bahasa Inggris",
    slug: "literasi-bahasa-inggris",
    type: "LITERASI",
    description:
      "Mengukur kemampuan memahami teks berbahasa Inggris: gagasan utama, detail, dan inferensi.",
    icon: "Languages",
    order_number: 2,
    is_active: true,
  },
  {
    id: "cat-penalaran-matematika",
    name: "Penalaran Matematika",
    slug: "penalaran-matematika",
    type: "LITERASI",
    description: "Mengukur kemampuan menerapkan matematika pada masalah nyata berbasis konteks.",
    icon: "Ruler",
    order_number: 3,
    is_active: true,
  },
];

// ---------------------------------------------------------------------------
// Materi
// ---------------------------------------------------------------------------

type DemoMaterial = Omit<MaterialRow, "id" | "created_at" | "updated_at"> & { id: string };

export const DEMO_MATERIALS: DemoMaterial[] = [
  {
    id: "mat-dasar-penalaran",
    category_id: "cat-penalaran-umum",
    title: "Dasar Penalaran",
    slug: "dasar-penalaran",
    description: "Memahami apa itu penalaran dan bagaimana SNBT mengujinya.",
    content:
      "Penalaran adalah proses menarik kesimpulan dari informasi yang diketahui. Pada SNBT, penalaran diuji dalam dua bentuk: deduktif (dari umum ke khusus, kesimpulannya pasti) dan induktif (dari khusus ke umum, kesimpulannya berupa dugaan paling mungkin).",
    tips: "Biasakan menandai kata kunci premis: semua, sebagian, tidak ada, jika-maka.",
    access_level: "FREE",
    order_number: 1,
    is_published: true,
  },
  {
    id: "mat-deduktif",
    category_id: "cat-penalaran-umum",
    title: "Penalaran Deduktif",
    slug: "penalaran-deduktif",
    description: "Silogisme, modus ponens, dan modus tolens yang paling sering keluar.",
    content:
      "Penalaran deduktif menghasilkan kesimpulan yang pasti benar selama premisnya benar. Tiga pola wajib: modus ponens, modus tolens, dan silogisme.",
    tips: "Tulis premis dalam simbol p dan q sebelum memilih jawaban.",
    access_level: "FREE",
    order_number: 2,
    is_published: true,
  },
  {
    id: "mat-induktif",
    category_id: "cat-penalaran-umum",
    title: "Penalaran Induktif",
    slug: "penalaran-induktif",
    description: "Menarik dugaan umum dari pola-pola khusus.",
    content:
      "Penalaran induktif bergerak dari beberapa fakta khusus menuju kesimpulan umum yang bersifat dugaan.",
    tips: "Eliminasi dulu pilihan yang memakai kata mutlak seperti pasti dan selalu.",
    access_level: "PREMIUM",
    order_number: 3,
    is_published: true,
  },
  {
    id: "mat-analogi",
    category_id: "cat-penalaran-umum",
    title: "Analogi",
    slug: "analogi",
    description: "Menemukan hubungan antar kata dan menerapkannya pada pasangan baru.",
    content:
      "Soal analogi menguji kemampuan menemukan relasi, bukan sekadar makna kata.",
    tips: "Buat kalimat penghubung lalu pakai pola yang sama untuk pasangan kedua.",
    access_level: "FREE",
    order_number: 4,
    is_published: true,
  },
  {
    id: "mat-silogisme",
    category_id: "cat-penalaran-umum",
    title: "Silogisme",
    slug: "silogisme",
    description: "Struktur premis mayor, premis minor, dan kesimpulan.",
    content:
      "Silogisme terdiri dari premis mayor, premis minor, dan kesimpulan. Kesalahan paling sering adalah membalik arah implikasi.",
    tips: "Gambar diagram Venn kecil di kertas buram.",
    access_level: "PREMIUM",
    order_number: 5,
    is_published: true,
  },
  {
    id: "mat-pola-logika",
    category_id: "cat-penalaran-umum",
    title: "Pola Logika dan Barisan",
    slug: "pola-logika-dan-barisan",
    description: "Mengenali pola bilangan, huruf, dan gambar.",
    content:
      "Pola bilangan terbagi tiga tingkat: aritmetika, geometri, dan pola tingkat dua.",
    tips: "Selalu hitung selisih antar suku lebih dulu.",
    access_level: "PREMIUM",
    order_number: 6,
    is_published: true,
  },
  {
    id: "mat-kesimpulan",
    category_id: "cat-penalaran-umum",
    title: "Menarik Kesimpulan",
    slug: "menarik-kesimpulan",
    description: "Strategi memilih kesimpulan paling tepat dari sebuah teks atau premis.",
    content:
      "Kesimpulan yang benar tidak boleh menambahkan informasi baru yang tidak ada di teks.",
    tips: "Buang pilihan yang memakai kata semua bila teksnya menyebut sebagian.",
    access_level: "PREMIUM",
    order_number: 7,
    is_published: true,
  },
  {
    id: "mat-kaidah-bahasa",
    category_id: "cat-pbm",
    title: "Kaidah Bahasa dan Kalimat Efektif",
    slug: "kaidah-bahasa-dan-kalimat-efektif",
    description: "Ejaan, tanda baca, dan keefektifan kalimat.",
    content:
      "Kalimat efektif memenuhi lima syarat: kesatuan gagasan, kesejajaran, kehematan, kelogisan, dan ketepatan ejaan.",
    tips: "Hitung jumlah kata hubung dalam satu kalimat.",
    access_level: "FREE",
    order_number: 1,
    is_published: true,
  },
  {
    id: "mat-reading-en",
    category_id: "cat-literasi-en",
    title: "Strategi Membaca Teks Bahasa Inggris",
    slug: "strategi-membaca-teks-bahasa-inggris",
    description: "Skimming, scanning, dan cara menemukan main idea dengan cepat.",
    content:
      "Gunakan skimming untuk gagasan utama dan scanning untuk detail tertentu.",
    tips: "Baca soal lebih dulu, bukan teksnya.",
    access_level: "PREMIUM",
    order_number: 1,
    is_published: true,
  },
  {
    id: "mat-strategi-matematika",
    category_id: "cat-penalaran-matematika",
    title: "Strategi Penalaran Matematika",
    slug: "strategi-penalaran-matematika",
    description: "Menerjemahkan soal cerita menjadi model matematika.",
    content:
      "Langkahnya: tulis yang diketahui, tulis yang ditanya, pilih model, selesaikan, cek masuk akal.",
    tips: "Lihat pilihan jawaban sebelum menghitung penuh.",
    access_level: "FREE",
    order_number: 1,
    is_published: true,
  },
];

// ---------------------------------------------------------------------------
// Sections materi
// ---------------------------------------------------------------------------

type DemoSection = Omit<MaterialSectionRow, "id" | "created_at" | "updated_at"> & { id: string };

function demoSections(materialSlug: string): DemoSection[] {
  const material = DEMO_MATERIALS.find((m) => m.slug === materialSlug);
  if (!material) return [];
  return [
    {
      id: `sec-${materialSlug}-1`,
      material_id: material.id,
      title: "Pendahuluan",
      content: `${material.title} adalah bagian penting dari persiapan SNBT. ${material.description ?? ""}`,
      order_number: 1,
    },
    {
      id: `sec-${materialSlug}-2`,
      material_id: material.id,
      title: "Konsep Utama",
      content: material.content ?? "",
      order_number: 2,
    },
    {
      id: `sec-${materialSlug}-3`,
      material_id: material.id,
      title: "Contoh Soal",
      content:
        "Semua siswa yang lulus SNBT rajin berlatih. Andi rajin berlatih. Kesimpulan yang paling tepat adalah ... (A) Andi pasti lulus SNBT (B) Andi mungkin lulus SNBT.",
      order_number: 3,
    },
    {
      id: `sec-${materialSlug}-4`,
      material_id: material.id,
      title: "Pembahasan",
      content:
        "Premis hanya menyatakan bahwa yang lulus pasti rajin. Rajin berlatih adalah syarat perlu, bukan syarat cukup. Karena itu kesimpulan yang aman adalah Andi mungkin lulus.",
      order_number: 4,
    },
    {
      id: `sec-${materialSlug}-5`,
      material_id: material.id,
      title: "Cara Cepat",
      content: material.tips ?? "",
      order_number: 5,
    },
  ];
}

export const DEMO_MATERIAL_SECTIONS: DemoSection[] = DEMO_MATERIALS.flatMap((m) =>
  demoSections(m.slug),
);

// ---------------------------------------------------------------------------
// Soal
// ---------------------------------------------------------------------------

type DemoQuestion = Omit<QuestionRow, "id" | "created_at" | "updated_at"> & { id: string };

function q(
  id: string,
  categoryId: string,
  text: string,
  options: [string, string, string, string, string],
  correct: AnswerLetter,
  explanation: string,
  quickTip: string,
  difficulty: QuestionRow["difficulty"],
  accessLevel: AccessLevel,
): DemoQuestion {
  return {
    id,
    category_id: categoryId,
    question_text: text,
    option_a: options[0],
    option_b: options[1],
    option_c: options[2],
    option_d: options[3],
    option_e: options[4],
    correct_answer: correct,
    explanation,
    quick_tip: quickTip,
    difficulty,
    access_level: accessLevel,
    is_active: true,
  };
}

export const DEMO_QUESTIONS: DemoQuestion[] = [
  q(
    "q-pu-1",
    "cat-penalaran-umum",
    "Semua siswa yang lulus SNBT rajin berlatih. Andi rajin berlatih. Kesimpulan yang paling tepat adalah ...",
    [
      "Andi pasti lulus SNBT",
      "Andi mungkin lulus SNBT",
      "Andi tidak lulus SNBT",
      "Semua yang rajin berlatih lulus SNBT",
      "Tidak dapat ditarik kesimpulan",
    ],
    "B",
    "Premis tidak menyatakan bahwa semua yang rajin berlatih pasti lulus. Andi berada di kelompok yang berpeluang lulus, jadi kesimpulan paling aman adalah mungkin lulus.",
    "Waspadai jebakan membalik premis. A → B tidak sama dengan B → A.",
    "MEDIUM",
    "FREE",
  ),
  q(
    "q-pu-2",
    "cat-penalaran-umum",
    "Jika hujan turun, maka jalanan basah. Hari ini jalanan tidak basah. Kesimpulan yang valid adalah ...",
    ["Hari ini hujan", "Hari ini tidak hujan", "Jalanan mungkin basah", "Hujan berhenti siang tadi", "Tidak dapat disimpulkan"],
    "B",
    "Bentuk ini adalah modus tolens: p → q dan ~q, maka ~p.",
    "Hafal modus ponens dan modus tolens. Keduanya menyumbang banyak soal.",
    "EASY",
    "FREE",
  ),
  q(
    "q-pu-3",
    "cat-penalaran-umum",
    "Perhatikan barisan berikut: 2, 4, 8, 16, ... Angka selanjutnya adalah ...",
    ["18", "20", "24", "32", "64"],
    "D",
    "Setiap suku dikalikan 2 (barisan geometri rasio 2), sehingga 16 × 2 = 32.",
    "Cek selisih dulu. Bila tidak konstan, cek rasio.",
    "EASY",
    "FREE",
  ),
  q(
    "q-pu-4",
    "cat-penalaran-umum",
    "Semua atlet harus berlatih dengan disiplin. Rina adalah seorang atlet. Simpulan yang benar adalah ...",
    [
      "Rina harus berlatih dengan disiplin",
      "Rina mungkin berlatih dengan disiplin",
      "Rina bukan atlet",
      "Semua yang berlatih disiplin adalah atlet",
      "Tidak ada simpulan yang benar",
    ],
    "A",
    "Premis mayor berlaku untuk semua atlet dan Rina termasuk atlet (modus ponens).",
    "Bila premisnya memakai kata semua, simpulannya bersifat pasti.",
    "EASY",
    "FREE",
  ),
  q(
    "q-pu-5",
    "cat-penalaran-umum",
    "Setiap hari Senin, jalanan menuju pusat kota selalu padat. Hari ini adalah hari Senin. Simpulan yang paling mungkin adalah ...",
    [
      "Jalanan menuju pusat kota hari ini padat",
      "Jalanan menuju pusat kota hari ini lengang",
      "Kemacetan hanya terjadi pada hari Senin",
      "Hari ini bukan hari Senin",
      "Tidak dapat ditarik simpulan",
    ],
    "A",
    "Penalaran induktif bergerak dari pola berulang menuju dugaan umum yang paling mungkin.",
    "Untuk soal induktif, cari jawaban paling mungkin, bukan paling pasti.",
    "MEDIUM",
    "PREMIUM",
  ),
  q(
    "q-pu-6",
    "cat-penalaran-umum",
    "Dokter berhubungan dengan rumah sakit sebagaimana guru berhubungan dengan ...",
    ["buku", "sekolah", "murid", "pelajaran", "kampus"],
    "B",
    "Relasinya adalah profesi dan tempat kerja: dokter di rumah sakit, guru di sekolah.",
    "Tentukan relasi antar kata dulu, lalu terapkan pada pasangan kedua.",
    "EASY",
    "FREE",
  ),
  q(
    "q-pu-7",
    "cat-penalaran-umum",
    "Perhatikan barisan berikut: 3, 6, 11, 18, 27, ... Angka selanjutnya adalah ...",
    ["34", "36", "38", "40", "42"],
    "C",
    "Selisih antar suku adalah 3, 5, 7, 9 (ganjil naik). Selisih berikutnya 11, maka 27 + 11 = 38.",
    "Bila pola suku tak terlihat, cari pola pada selisihnya (pola tingkat dua).",
    "MEDIUM",
    "PREMIUM",
  ),
  q(
    "q-pu-8",
    "cat-penalaran-umum",
    "Semua peserta yang membawa kartu ujian diperbolehkan masuk ruangan. Dina diperbolehkan masuk ruangan. Simpulan yang tepat adalah ...",
    [
      "Dina membawa kartu ujian",
      "Dina mungkin membawa kartu ujian",
      "Dina tidak membawa kartu ujian",
      "Semua yang masuk ruangan adalah peserta",
      "Tidak dapat disimpulkan",
    ],
    "A",
    "Membawa kartu ujian adalah syarat masuk ruangan, sehingga Dina pasti memenuhinya.",
    "Bedakan syarat cukup dan syarat perlu sebelum memilih jawaban.",
    "HARD",
    "PREMIUM",
  ),
  q(
    "q-ppu-1",
    "cat-ppu",
    'Kata "signifikan" dalam kalimat "Hasil penelitian menunjukkan peningkatan yang signifikan" bermakna ...',
    ["kecil sekali", "berarti penting", "tidak menentu", "berulang kali", "sangat lambat"],
    "B",
    "Signifikan berarti mempunyai arti atau pengaruh yang penting.",
    "Uji dengan substitusi tiap pilihan ke dalam kalimat.",
    "EASY",
    "FREE",
  ),
  q(
    "q-ppu-2",
    "cat-ppu",
    "Kalimat berikut yang menggunakan kata baku adalah ...",
    [
      "Ia membeli obat di apotik.",
      "Kegiatan itu dijadwalkan ulang.",
      "Mereka sedang menganalisa data.",
      "Saya pergi ke praktek dokter.",
      "Dia sudah ijin kepada guru.",
    ],
    "B",
    "Bentuk baku: apotek, menganalisis, praktik, izin. Pilihan B memakai kata baku dijadwalkan.",
    "Hafal pasangan jebakan: apotek, praktik, izin, analisis, standar, karier.",
    "MEDIUM",
    "PREMIUM",
  ),
  q(
    "q-ppu-3",
    "cat-ppu",
    'Gagasan utama paragraf: "Olahraga rutin dapat meningkatkan daya tahan tubuh. Selain itu, olahraga juga membantu menjaga berat badan ideal. Tidak kalah penting, olahraga terbukti mengurangi stres." adalah ...',
    [
      "Olahraga menurunkan berat badan",
      "Manfaat olahraga bagi tubuh dan pikiran",
      "Stres dapat dikurangi dengan tidur",
      "Daya tahan tubuh sangat penting",
      "Olahraga harus dilakukan setiap pagi",
    ],
    "B",
    "Ketiga kalimat merinci manfaat olahraga, sehingga gagasan utamanya adalah manfaat olahraga secara menyeluruh.",
    "Cari kata yang merangkum semua kalimat, bukan hanya satu.",
    "MEDIUM",
    "FREE",
  ),
  q(
    "q-pbm-1",
    "cat-pbm",
    'Perbaikan yang tepat untuk kalimat "Dia tidak masuk sekolah karena sakit, sehingga ia harus dirawat di rumah sakit." adalah ...',
    [
      'Menghilangkan kata "sehingga"',
      'Mengubah "ia" menjadi "dia"',
      'Menghilangkan kata "karena"',
      'Menambahkan tanda koma setelah "sekolah"',
      'Mengubah "rumah sakit" menjadi "rumahsakit"',
    ],
    "A",
    "Kalimat memakai dua konjungsi untuk satu hubungan sebab-akibat sehingga tidak hemat.",
    "Cek keefektifan, kesejajaran, dan ejaan secara berurutan.",
    "HARD",
    "PREMIUM",
  ),
  q(
    "q-pbm-2",
    "cat-pbm",
    "Penggunaan tanda baca yang tepat terdapat pada kalimat ...",
    [
      "Ibu membeli: sayur, buah, dan ikan.",
      "Ibu membeli sayur, buah, dan ikan.",
      "Ibu membeli sayur, buah dan, ikan.",
      "Ibu, membeli sayur buah dan ikan.",
      "Ibu membeli sayur; buah; dan ikan.",
    ],
    "B",
    "Tanda koma dipakai di antara unsur perincian, termasuk sebelum dan pada unsur terakhir.",
    "Rumus perincian: A, B, dan C. Selalu ada koma sebelum dan.",
    "EASY",
    "FREE",
  ),
  q(
    "q-pk-1",
    "cat-kuantitatif",
    "Jika 3x + 5 = 20, maka nilai x adalah ...",
    ["3", "4", "5", "6", "7"],
    "C",
    "3x + 5 = 20 → 3x = 15 → x = 5.",
    "Pindahkan konstanta dengan mengubah tanda, lalu bagi koefisien x.",
    "EASY",
    "FREE",
  ),
  q(
    "q-pk-2",
    "cat-kuantitatif",
    "Hasil dari 25% dari 240 adalah ...",
    ["50", "60", "70", "80", "90"],
    "B",
    "25% = 1/4, maka 1/4 × 240 = 60.",
    "Ganti persen dengan pecahan: 25% = 1/4, 20% = 1/5, 12,5% = 1/8.",
    "EASY",
    "FREE",
  ),
  q(
    "q-pk-3",
    "cat-kuantitatif",
    "Nilai rata-rata dari data 6, 8, 10, 12, dan 14 adalah ...",
    ["8", "9", "10", "11", "12"],
    "C",
    "Jumlah data 50 dibagi banyak data 5 menghasilkan rata-rata 10.",
    "Untuk barisan berurutan, rata-rata sama dengan suku tengah.",
    "MEDIUM",
    "FREE",
  ),
  q(
    "q-pk-4",
    "cat-kuantitatif",
    "Perbandingan uang Ani dan Budi adalah 2 : 3. Jika jumlah uang mereka Rp150.000, maka uang Budi adalah ...",
    ["Rp50.000", "Rp60.000", "Rp75.000", "Rp90.000", "Rp100.000"],
    "D",
    "Total bagian 5, maka uang Budi = 3/5 × Rp150.000 = Rp90.000.",
    "Rumus: (bagian ditanya ÷ jumlah bagian) × nilai total.",
    "MEDIUM",
    "PREMIUM",
  ),
  q(
    "q-pk-5",
    "cat-kuantitatif",
    "Sebuah sepatu dijual dengan harga Rp180.000 setelah diskon 25%. Harga awal sepatu tersebut adalah ...",
    ["Rp200.000", "Rp225.000", "Rp240.000", "Rp250.000", "Rp260.000"],
    "C",
    "Harga setelah diskon adalah 75% harga awal, maka harga awal = Rp180.000 ÷ 0,75 = Rp240.000.",
    "Bagi harga akhir dengan (100% − diskon), jangan hitung diskon dari harga akhir.",
    "HARD",
    "PREMIUM",
  ),
  q(
    "q-lid-1",
    "cat-literasi-id",
    'Bacalah kutipan berikut. "Penebangan hutan secara liar menyebabkan berkurangnya daerah resapan air. Akibatnya, saat musim hujan tiba, air tidak terserap tanah dan meluap menjadi banjir." Simpulan yang tepat adalah ...',
    [
      "Banjir hanya terjadi di daerah perkotaan",
      "Penebangan liar meningkatkan risiko banjir",
      "Musim hujan selalu menyebabkan banjir",
      "Daerah resapan air tidak diperlukan",
      "Penebangan hutan dapat meningkatkan ekonomi",
    ],
    "B",
    "Teks merangkai sebab dan akibat, sehingga simpulannya adalah penebangan liar meningkatkan risiko banjir.",
    "Buang pilihan yang menambah informasi baru di luar teks.",
    "MEDIUM",
    "FREE",
  ),
  q(
    "q-lid-2",
    "cat-literasi-id",
    'Kata "mengambang" pada kalimat "Nilai tukar rupiah sempat mengambang sepanjang pekan lalu" bermakna ...',
    [
      "terapung di air",
      "tidak memiliki arah yang tetap",
      "meningkat tajam",
      "turun secara perlahan",
      "dihentikan sementara",
    ],
    "B",
    "Dalam konteks ekonomi, mengambang berarti bergerak naik-turun tanpa arah tetap.",
    "Makna kata selalu kontekstual; sesuaikan dengan bidang kalimatnya.",
    "MEDIUM",
    "PREMIUM",
  ),
  q(
    "q-len-1",
    "cat-literasi-en",
    'Read the sentence: "Regular exercise is essential for maintaining a healthy heart." The word "essential" is closest in meaning to ...',
    ["optional", "necessary", "difficult", "temporary", "expensive"],
    "B",
    "Essential means absolutely necessary, so the closest meaning is necessary.",
    "Ganti kata yang ditanya dengan tiap pilihan; makna kalimat tidak boleh berubah.",
    "EASY",
    "FREE",
  ),
  q(
    "q-len-2",
    "cat-literasi-en",
    'Read the text: "Many students skip breakfast because they wake up late. However, studies show that eating breakfast improves concentration during morning classes." What is the main idea of the text?',
    [
      "Students should wake up earlier",
      "Breakfast helps students concentrate better",
      "Morning classes are too difficult",
      "Skipping breakfast is a good habit",
      "Studies are hard to understand",
    ],
    "B",
    "The text contrasts a habit with a research finding. The main idea is the research finding.",
    "Main idea sering muncul setelah kata transisi seperti however.",
    "MEDIUM",
    "FREE",
  ),
  q(
    "q-pm-1",
    "cat-penalaran-matematika",
    "Sebuah perpustakaan memiliki 240 buku yang akan dibagikan ke dua rak dengan perbandingan 3 : 5. Selisih jumlah buku pada kedua rak adalah ...",
    ["30 buku", "45 buku", "60 buku", "90 buku", "150 buku"],
    "C",
    "Jumlah bagian 8. Rak pertama 90 buku, rak kedua 150 buku, selisihnya 60 buku.",
    "Cara cepat: selisih bagian 2, maka 2/8 × 240 = 60.",
    "MEDIUM",
    "FREE",
  ),
  q(
    "q-pm-2",
    "cat-penalaran-matematika",
    "Sebuah kebun berbentuk persegi panjang dengan panjang 25 m dan lebar 15 m. Keliling kebun tersebut adalah ...",
    ["40 m", "60 m", "70 m", "80 m", "375 m"],
    "D",
    "Keliling = 2 × (25 + 15) = 80 m.",
    "Bedakan keliling 2(p + l) dan luas p × l.",
    "EASY",
    "FREE",
  ),
  q(
    "q-pm-3",
    "cat-penalaran-matematika",
    "Rata-rata nilai ulangan 4 siswa adalah 80. Jika nilai seorang siswa lagi digabungkan, rata-ratanya menjadi 82. Nilai siswa kelima adalah ...",
    ["84", "86", "88", "90", "92"],
    "D",
    "Jumlah nilai 4 siswa 320 dan 5 siswa 410, maka nilai siswa kelima 90.",
    "Cara cepat: kenaikan 2 poin × 5 orang = 10, lalu 80 + 10 = 90.",
    "HARD",
    "PREMIUM",
  ),
];

// ---------------------------------------------------------------------------
// Paket & simulasi
// ---------------------------------------------------------------------------

type DemoPackage = Omit<PackageRow, "id" | "created_at" | "updated_at"> & { id: string };

export const DEMO_PACKAGES: DemoPackage[] = [
  {
    id: "pkg-1",
    name: "Paket 1 — Pemanasan",
    slug: "paket-1",
    description:
      "Paket pemanasan gratis berisi soal-soal dasar TPS dan literasi untuk mengukur kemampuan awalmu.",
    total_questions: 8,
    time_limit: 30,
    max_score: 1000,
    access_level: "FREE",
    is_published: true,
    order_number: 1,
  },
  {
    id: "pkg-2",
    name: "Paket 2 — Pemantapan",
    slug: "paket-2",
    description:
      "Paket pemantapan dengan tingkat kesulitan sedang hingga sulit untuk memperkuat penalaran dan kuantitatif.",
    total_questions: 8,
    time_limit: 45,
    max_score: 1000,
    access_level: "PREMIUM",
    is_published: true,
    order_number: 2,
  },
  {
    id: "pkg-3",
    name: "Paket 3 — Uji Kemampuan",
    slug: "paket-3",
    description:
      "Paket paling menantang: campuran seluruh subtes SNBT dengan waktu ketat seperti ujian sebenarnya.",
    total_questions: 8,
    time_limit: 60,
    max_score: 1000,
    access_level: "PREMIUM",
    is_published: true,
    order_number: 3,
  },
];

type DemoSimulation = Omit<SimulationRow, "id" | "created_at" | "updated_at"> & { id: string };

export const DEMO_SIMULATIONS: DemoSimulation[] = [
  {
    id: "sim-pu-1",
    category_id: "cat-penalaran-umum",
    name: "Simulasi Penalaran Umum #1",
    slug: "simulasi-penalaran-umum-1",
    description:
      "Tes simulasi dengan suasana ujian sesungguhnya: timer berjalan dan pembahasan disembunyikan selama tes.",
    total_questions: 6,
    time_limit: 15,
    max_score: 1000,
    access_level: "FREE",
    is_published: true,
    order_number: 1,
  },
  {
    id: "sim-pk-1",
    category_id: "cat-kuantitatif",
    name: "Simulasi Pengetahuan Kuantitatif #1",
    slug: "simulasi-pengetahuan-kuantitatif-1",
    description:
      "Tes simulasi kuantitatif khusus pengguna Premium: aljabar, persentase, statistika, dan perbandingan.",
    total_questions: 5,
    time_limit: 20,
    max_score: 1000,
    access_level: "PREMIUM",
    is_published: true,
    order_number: 2,
  },
];

/** Komposisi soal paket (urutan tetap, berbeda tiap paket). */
export const DEMO_PACKAGE_QUESTION_IDS: Record<string, string[]> = {
  "paket-1": ["q-pu-1", "q-pu-2", "q-pu-6", "q-ppu-1", "q-pbm-2", "q-pk-1", "q-pk-2", "q-pm-2"],
  "paket-2": ["q-pu-5", "q-pu-7", "q-pu-8", "q-ppu-2", "q-pbm-1", "q-pk-4", "q-pk-5", "q-pm-3"],
  "paket-3": ["q-pu-7", "q-pu-8", "q-pk-5", "q-pm-3", "q-pbm-1", "q-ppu-2", "q-pu-5", "q-pk-4"],
};

export const DEMO_SIMULATION_QUESTION_IDS: Record<string, string[]> = {
  "simulasi-penalaran-umum-1": ["q-pu-1", "q-pu-2", "q-pu-3", "q-pu-4", "q-pu-6"],
  "simulasi-pengetahuan-kuantitatif-1": ["q-pk-1", "q-pk-2", "q-pk-3", "q-pk-4", "q-pk-5"],
};

// ---------------------------------------------------------------------------
// Paket berlangganan (harga & lynk_url — di produksi berasal dari database)
// ---------------------------------------------------------------------------

type DemoPlan = Omit<SubscriptionPlanRow, "id" | "created_at" | "updated_at"> & { id: string };

export const DEMO_PLANS: DemoPlan[] = [
  {
    id: "plan-free",
    name: "Free",
    slug: "free",
    description: "Akses materi gratis, latihan soal terbatas, dan Modul Paket 1.",
    price: 0,
    duration_days: null,
    lynk_url: null,
    is_active: true,
    order_number: 1,
  },
  {
    id: "plan-60",
    name: "Premium 60 Hari",
    slug: "premium-60-hari",
    description:
      "Akses penuh seluruh materi, cara cepat, latihan, simulasi, dan modul paket selama 60 hari.",
    price: 20000,
    duration_days: 60,
    lynk_url: "URL_LYNK_ID_DISINI",
    is_active: true,
    order_number: 2,
  },
  {
    id: "plan-lifetime",
    name: "Premium Selamanya",
    slug: "premium-selamanya",
    description: "Akses penuh seumur hidup tanpa perlu perpanjang. Paket paling hemat.",
    price: 69000,
    duration_days: null,
    lynk_url: "URL_LYNK_ID_DISINI",
    is_active: true,
    order_number: 3,
  },
];

// ---------------------------------------------------------------------------
// Statistik demo dashboard
// ---------------------------------------------------------------------------

export const DEMO_STATS = {
  progress_percent: 35,
  materials_completed: 12,
  materials_total: 34,
  total_attempts: 8,
  total_questions_answered: 164,
  average_score: 712,
  best_score: 845,
  study_minutes: 342,
  current_streak: 4,
};

export const DEMO_SCORE_TREND = [
  { label: "Tes 1", score: 650 },
  { label: "Tes 2", score: 710 },
  { label: "Tes 3", score: 688 },
  { label: "Tes 4", score: 742 },
  { label: "Tes 5", score: 782 },
  { label: "Tes 6", score: 845 },
];

export const DEMO_WEEKLY_ACTIVITY = [
  { label: "Sen", questions: 18 },
  { label: "Sel", questions: 24 },
  { label: "Rab", questions: 12 },
  { label: "Kam", questions: 30 },
  { label: "Jum", questions: 8 },
  { label: "Sab", questions: 26 },
  { label: "Min", questions: 16 },
];

export const DEMO_RECENT_ATTEMPTS = [
  {
    id: "att-demo-1",
    title: "Paket 1 — Pemanasan",
    attempt_type: "PACKAGE" as const,
    score: 845,
    max_score: 1000,
    accuracy_percent: 85,
    completed_at: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: "att-demo-2",
    title: "Simulasi Penalaran Umum #1",
    attempt_type: "SIMULATION" as const,
    score: 782,
    max_score: 1000,
    accuracy_percent: 78,
    completed_at: new Date(Date.now() - 3 * 86_400_000).toISOString(),
  },
  {
    id: "att-demo-3",
    title: "Penalaran Umum",
    attempt_type: "PRACTICE" as const,
    score: 700,
    max_score: 1000,
    accuracy_percent: 70,
    completed_at: new Date(Date.now() - 5 * 86_400_000).toISOString(),
  },
];

export const DEMO_PROFILE = {
  id: "demo-user-id",
  email: "pelajar@example.com",
  full_name: "Pelajar Palisademy",
  school: "SMA Negeri 1 Surabaya",
  province: "Jawa Timur",
  avatar_url: null as string | null,
};
