-- ============================================================================
-- PALISADEMY — SEED DATA
-- Cukup untuk menguji SEMUA flow: materi (FREE+PREMIUM), latihan, simulasi,
-- paket, premium/Lynk.id, tag, dan achievement.
--
-- CARA PAKAI: jalankan SETELAH seluruh file di supabase/migrations/*.sql.
-- Aman dijalankan ulang: memakai ON CONFLICT DO NOTHING (kecuali questions,
-- yang mengandalkan unique index questions_category_text_unique di bawah ini).
-- ============================================================================

-- Unique constraint agar seed soal idempotent & tidak dobel
create unique index if not exists questions_category_text_unique
  on public.questions (category_id, md5(question_text));

-- ----------------------------------------------------------------------------
-- 1. SUBSCRIPTION PLANS (harga & lynk_url dari DB — Bagian 6.2 & 9)
--    lynk_url sengaja PLACEHOLDER. Jangan pernah dikarang.
-- ----------------------------------------------------------------------------
insert into public.subscription_plans (name, slug, description, price, duration_days, lynk_url, is_active, order_number) values
  ('Free', 'free',
   'Akses materi gratis, latihan soal terbatas, dan Modul Paket 1.',
   0, null, null, true, 1),
  ('Premium 60 Hari', 'premium-60-hari',
   'Akses penuh seluruh materi, cara cepat, latihan, simulasi, dan modul paket selama 60 hari.',
   20000, 60, 'URL_LYNK_ID_DISINI', true, 2),
  ('Premium Selamanya', 'premium-selamanya',
   'Akses penuh seumur hidup tanpa perlu perpanjang. Paket paling hemat.',
   69000, null, 'URL_LYNK_ID_DISINI', true, 3)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES — 4 TPS + 3 LITERASI
-- ----------------------------------------------------------------------------
insert into public.categories (name, slug, type, description, icon, order_number, is_active) values
  ('Penalaran Umum', 'penalaran-umum', 'TPS',
   'Mengukur kemampuan bernalar secara logis, menarik kesimpulan, dan menemukan pola.',
   'Brain', 1, true),
  ('Pengetahuan dan Pemahaman Umum', 'pengetahuan-dan-pemahaman-umum', 'TPS',
   'Mengukur pemahaman makna kata, sinonim, serta gagasan dalam teks umum.',
   'Lightbulb', 2, true),
  ('Pemahaman Bacaan dan Menulis', 'pemahaman-bacaan-dan-menulis', 'TPS',
   'Mengukur kemampuan memahami, menganalisis, dan memperbaiki tulisan sesuai kaidah.',
   'BookOpenText', 3, true),
  ('Pengetahuan Kuantitatif', 'pengetahuan-kuantitatif', 'TPS',
   'Mengukur kemampuan berhitung, aljabar, geometri, statistika, dan penalaran angka.',
   'Calculator', 4, true),
  ('Literasi Bahasa Indonesia', 'literasi-bahasa-indonesia', 'LITERASI',
   'Mengukur kemampuan memahami, menganalisis, dan menyimpulkan teks berbahasa Indonesia.',
   'BookMarked', 1, true),
  ('Literasi Bahasa Inggris', 'literasi-bahasa-inggris', 'LITERASI',
   'Mengukur kemampuan memahami teks berbahasa Inggris: gagasan utama, detail, dan inferensi.',
   'Languages', 2, true),
  ('Penalaran Matematika', 'penalaran-matematika', 'LITERASI',
   'Mengukur kemampuan menerapkan matematika pada masalah nyata berbasis konteks.',
   'Ruler', 3, true)
on conflict (type, slug) do nothing;

-- ----------------------------------------------------------------------------
-- 3. QUESTION TAGS
-- ----------------------------------------------------------------------------
insert into public.question_tags (name, slug) values
  ('Logika', 'logika'),
  ('Silogisme', 'silogisme'),
  ('Analogi', 'analogi'),
  ('Pola Bilangan', 'pola-bilangan'),
  ('Aljabar', 'aljabar'),
  ('Geometri', 'geometri'),
  ('Statistika', 'statistika'),
  ('Persentase', 'persentase'),
  ('Reading', 'reading'),
  ('Grammar', 'grammar'),
  ('Vocabulary', 'vocabulary'),
  ('Inferensi', 'inferensi'),
  ('Gagasan Utama', 'gagasan-utama'),
  ('Bahasa Indonesia', 'bahasa-indonesia'),
  ('Matematika', 'matematika')
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 4. QUESTIONS (24 soal: campuran FREE/PREMIUM & EASY/MEDIUM/HARD)
-- ----------------------------------------------------------------------------
insert into public.questions (
  category_id, question_text, option_a, option_b, option_c, option_d, option_e,
  correct_answer, explanation, quick_tip, difficulty, access_level, is_active
)
select c.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.option_e,
       q.correct_answer, q.explanation, q.quick_tip, q.difficulty, q.access_level, true
from (values
  -- ===== PENALARAN UMUM =====
  ('Penalaran Umum',
   'Semua siswa yang lulus SNBT rajin berlatih. Andi rajin berlatih. Kesimpulan yang paling tepat adalah ...',
   'Andi pasti lulus SNBT',
   'Andi mungkin lulus SNBT',
   'Andi tidak lulus SNBT',
   'Semua yang rajin berlatih lulus SNBT',
   'Tidak dapat ditarik kesimpulan',
   'B',
   'Premis "semua yang lulus SNBT rajin berlatih" tidak berarti semua yang rajin berlatih pasti lulus. Karena Andi rajin berlatih, ia berada di dalam kelompok yang BERPELUANG lulus, sehingga kesimpulan paling aman adalah "mungkin lulus".',
   'Waspadai jebakan "membalik premis". A → B tidak sama dengan B → A. Pilih jawaban yang paling mungkin, bukan yang paling pasti.',
   'MEDIUM', 'FREE'),

  ('Penalaran Umum',
   'Jika hujan turun, maka jalanan basah. Hari ini jalanan tidak basah. Kesimpulan yang valid adalah ...',
   'Hari ini hujan',
   'Hari ini tidak hujan',
   'Jalanan mungkin basah',
   'Hujan berhenti siang tadi',
   'Tidak dapat disimpulkan',
   'B',
   'Bentuk ini adalah modus tolens: p → q dan ~q, maka ~p. Karena jalanan tidak basah, pasti hujan tidak turun.',
   'Hafal dua pola wajib SNBT: modus ponens (p→q, p, maka q) dan modus tolens (p→q, ~q, maka ~p).',
   'EASY', 'FREE'),

  ('Penalaran Umum',
   'Perhatikan barisan berikut: 2, 4, 8, 16, ... Angka selanjutnya adalah ...',
   '18', '20', '24', '32', '64',
   'D',
   'Setiap suku dikalikan 2 (barisan geometri dengan rasio 2). Setelah 16, suku berikutnya adalah 16 × 2 = 32.',
   'Cek selisih dulu. Bila selisihnya tidak konstan, cek rasio (perkalian). Pola geometri sangat sering muncul.',
   'EASY', 'FREE'),

  ('Penalaran Umum',
   'Semua atlet harus berlatih dengan disiplin. Rina adalah seorang atlet. Simpulan yang benar adalah ...',
   'Rina harus berlatih dengan disiplin',
   'Rina mungkin berlatih dengan disiplin',
   'Rina bukan atlet',
   'Semua yang berlatih disiplin adalah atlet',
   'Tidak ada simpulan yang benar',
   'A',
   'Premis mayor berlaku untuk SEMUA atlet, dan Rina termasuk atlet, maka Rina pasti harus berlatih dengan disiplin (modus ponens).',
   'Kalau premisnya memakai kata "semua", simpulannya pun bersifat pasti, bukan mungkin.',
   'EASY', 'FREE'),

  ('Penalaran Umum',
   'Setiap hari Senin, jalanan menuju pusat kota selalu padat. Hari ini adalah hari Senin. Simpulan yang paling mungkin adalah ...',
   'Jalanan menuju pusat kota hari ini padat',
   'Jalanan menuju pusat kota hari ini lengang',
   'Kemacetan hanya terjadi pada hari Senin',
   'Hari ini bukan hari Senin',
   'Tidak dapat ditarik simpulan',
   'A',
   'Penalaran induktif bergerak dari pola khusus yang berulang menuju dugaan umum. Karena pola kemacetan terjadi setiap Senin dan hari ini Senin, dugaan paling mungkin adalah jalanan padat.',
   'Untuk soal induktif, cari jawaban dengan kata "paling mungkin", bukan "pasti".',
   'MEDIUM', 'PREMIUM'),

  ('Penalaran Umum',
   'Dokter berhubungan dengan rumah sakit sebagaimana guru berhubungan dengan ...',
   'buku', 'sekolah', 'murid', 'pelajaran', 'kampus',
   'B',
   'Hubungannya adalah "profesi dan tempat kerjanya". Dokter bekerja di rumah sakit, guru bekerja di sekolah.',
   'Untuk analogi, tentukan dulu RELASI antar kata (tempat, fungsi, sebab-akibat, ukuran), lalu terapkan relasi yang sama pada pasangan kedua.',
   'EASY', 'FREE'),

  ('Penalaran Umum',
   'Perhatikan barisan berikut: 3, 6, 11, 18, 27, ... Angka selanjutnya adalah ...',
   '34', '36', '38', '40', '42',
   'C',
   'Selisih antar suku berturut-turut adalah 3, 5, 7, 9 (bilangan ganjil naik). Selisih berikutnya adalah 11, sehingga 27 + 11 = 38.',
   'Bila pola suku tidak terlihat, hitung SELISIHnya lalu cari pola pada selisih tersebut (pola tingkat dua).',
   'MEDIUM', 'PREMIUM'),

  ('Penalaran Umum',
   'Semua peserta yang membawa kartu ujian diperbolehkan masuk ruangan. Dina diperbolehkan masuk ruangan. Simpulan yang tepat adalah ...',
   'Dina membawa kartu ujian',
   'Dina mungkin membawa kartu ujian',
   'Dina tidak membawa kartu ujian',
   'Semua yang masuk ruangan adalah peserta',
   'Tidak dapat disimpulkan',
   'A',
   'Syarat masuk ruangan adalah membawa kartu ujian. Karena Dina diperbolehkan masuk, maka ia memenuhi syarat tersebut, yaitu membawa kartu ujian.',
   'Bedakan "syarat cukup" dan "syarat perlu". Bila kalimatnya "semua yang A boleh B", lalu diketahui B terjadi, maka A pasti terjadi.',
   'HARD', 'PREMIUM'),

  -- ===== PENGETAHUAN DAN PEMAHAMAN UMUM =====
  ('Pengetahuan dan Pemahaman Umum',
   'Kata "signifikan" dalam kalimat "Hasil penelitian menunjukkan peningkatan yang signifikan" bermakna ...',
   'kecil sekali', 'berarti penting', 'tidak menentu', 'berulang kali', 'sangat lambat',
   'B',
   'Signifikan berarti mempunyai arti atau pengaruh yang penting/nyata. Dalam konteks kalimat, peningkatan yang signifikan berarti peningkatan yang berarti besar.',
   'Uji dengan substitusi: masukkan tiap pilihan ke kalimat. Jawaban benar selalu membuat kalimat tetap logis dan wajar.',
   'EASY', 'FREE'),

  ('Pengetahuan dan Pemahaman Umum',
   'Kalimat berikut yang menggunakan kata baku adalah ...',
   'Ia membeli obat di apotik.',
   'Kegiatan itu dijadwalkan ulang.',
   'Mereka sedang menganalisa data.',
   'Saya pergi ke praktek dokter.',
   'Dia sudah ijin kepada guru.',
   'B',
   'Bentuk baku: apotek (bukan apotik), menganalisis (bukan menganalisa), praktik (bukan praktek), izin (bukan ijin). Pilihan B memakai kata baku "dijadwalkan".',
   'Hafal pasangan jebakan baku-tidak baku yang paling sering keluar: apotek, praktik, izin, analisis, standar, teknik, karier.',
   'MEDIUM', 'PREMIUM'),

  ('Pengetahuan dan Pemahaman Umum',
   'Gagasan utama paragraf: "Olahraga rutin dapat meningkatkan daya tahan tubuh. Selain itu, olahraga juga membantu menjaga berat badan ideal. Tidak kalah penting, olahraga terbukti mengurangi stres." adalah ...',
   'Olahraga menurunkan berat badan',
   'Manfaat olahraga bagi tubuh dan pikiran',
   'Stres dapat dikurangi dengan tidur',
   'Daya tahan tubuh sangat penting',
   'Olahraga harus dilakukan setiap pagi',
   'B',
   'Ketiga kalimat merinci berbagai manfaat olahraga: daya tahan tubuh, berat badan, dan stres. Gagasan utamanya adalah manfaat olahraga secara menyeluruh.',
   'Cari kata yang MERANGKUM semua kalimat, bukan yang hanya mewakili satu kalimat saja.',
   'MEDIUM', 'FREE'),

  -- ===== PEMAHAMAN BACAAN DAN MENULIS =====
  ('Pemahaman Bacaan dan Menulis',
   'Perbaikan yang tepat untuk kalimat "Dia tidak masuk sekolah karena sakit demam berdarah, sehingga ia harus dirawat di rumah sakit." adalah ...',
   'Menghilangkan kata "sehingga"',
   'Mengubah "ia" menjadi "dia"',
   'Menghilangkan kata "karena"',
   'Menambahkan tanda koma setelah "sekolah"',
   'Mengubah "rumah sakit" menjadi "rumahsakit"',
   'A',
   'Kalimat tersebut memiliki dua konjungsi penyebab-akibat yang bertumpuk ("karena" dan "sehingga") sehingga tidak efektif. Menghilangkan "sehingga" membuat kalimat menjadi jelas: sebab (sakit) lalu akibat (dirawat) tersirat dalam satu kesatuan.',
   'Untuk soal perbaikan kalimat, cek tiga hal: keefektifan (konjungsi ganda), kesejajaran bentuk, dan ketepatan ejaan.',
   'HARD', 'PREMIUM'),

  ('Pemahaman Bacaan dan Menulis',
   'Penggunaan tanda baca yang tepat terdapat pada kalimat ...',
   'Ibu membeli: sayur, buah, dan ikan.',
   'Ibu membeli sayur, buah, dan ikan.',
   'Ibu membeli sayur, buah dan, ikan.',
   'Ibu, membeli sayur buah dan ikan.',
   'Ibu membeli sayur; buah; dan ikan.',
   'B',
   'Tanda koma dipakai di antara unsur-unsur perincian, termasuk sebelum "dan" pada perincian terakhir. Tanda titik dua tidak dipakai bila perincian melengkapi kalimat secara langsung.',
   'Rumus cepat perincian: A, B, dan C. Selalu ada koma sebelum "dan".',
   'EASY', 'FREE'),

  ('Pemahaman Bacaan dan Menulis',
   'Judul yang paling tepat untuk teks tentang manfaat membaca buku bagi perkembangan otak adalah ...',
   'Membaca Itu Membosankan',
   'Manfaat Membaca bagi Perkembangan Otak',
   'Cara Membeli Buku Murah',
   'Sejarah Percetakan Buku',
   'Jenis-Jenis Kertas',
   'B',
   'Judul harus mewakili isi keseluruhan teks. Teks membahas manfaat membaca bagi otak, sehingga pilihan B paling tepat dan paling spesifik.',
   'Judul yang benar = mencakup seluruh isi, bukan hanya sebagian, dan tidak melenceng ke topik lain.',
   'EASY', 'FREE'),

  -- ===== PENGETAHUAN KUANTITATIF =====
  ('Pengetahuan Kuantitatif',
   'Jika 3x + 5 = 20, maka nilai x adalah ...',
   '3', '4', '5', '6', '7',
   'C',
   '3x + 5 = 20 → 3x = 15 → x = 5.',
   'Pindahkan konstanta ke ruas lain dengan mengubah tandanya, lalu bagi dengan koefisien x.',
   'EASY', 'FREE'),

  ('Pengetahuan Kuantitatif',
   'Hasil dari 25% dari 240 adalah ...',
   '50', '60', '70', '80', '90',
   'B',
   '25% = 1/4. Maka 1/4 × 240 = 60.',
   'Ganti persen dengan pecahan yang mudah: 25% = 1/4, 20% = 1/5, 12,5% = 1/8, 33,3% = 1/3.',
   'EASY', 'FREE'),

  ('Pengetahuan Kuantitatif',
   'Nilai rata-rata dari data 6, 8, 10, 12, dan 14 adalah ...',
   '8', '9', '10', '11', '12',
   'C',
   'Jumlah data = 6 + 8 + 10 + 12 + 14 = 50. Banyak data = 5. Rata-rata = 50 ÷ 5 = 10.',
   'Untuk barisan aritmetika berurutan, rata-rata = suku tengah. Langsung ambil angka tengahnya tanpa menjumlah.',
   'MEDIUM', 'FREE'),

  ('Pengetahuan Kuantitatif',
   'Perbandingan uang Ani dan Budi adalah 2 : 3. Jika jumlah uang mereka Rp150.000, maka uang Budi adalah ...',
   'Rp50.000', 'Rp60.000', 'Rp75.000', 'Rp90.000', 'Rp100.000',
   'D',
   'Total bagian = 2 + 3 = 5. Uang Budi = 3/5 × Rp150.000 = Rp90.000.',
   'Rumus perbandingan: (bagian yang ditanya ÷ jumlah bagian) × nilai total. Hitung bagian dulu, baru kalikan.',
   'MEDIUM', 'PREMIUM'),

  ('Pengetahuan Kuantitatif',
   'Sebuah sepatu dijual dengan harga Rp180.000 setelah diskon 25%. Harga awal sepatu tersebut adalah ...',
   'Rp200.000', 'Rp225.000', 'Rp240.000', 'Rp250.000', 'Rp260.000',
   'C',
   'Harga setelah diskon = 75% dari harga awal. Maka harga awal = Rp180.000 ÷ 0,75 = Rp240.000.',
   'Untuk soal diskon, jangan hitung 25% dari harga akhir. Bagi harga akhir dengan (100% − diskon).',
   'HARD', 'PREMIUM'),

  -- ===== LITERASI BAHASA INDONESIA =====
  ('Literasi Bahasa Indonesia',
   'Bacalah kutipan berikut. "Penebangan hutan secara liar menyebabkan berkurangnya daerah resapan air. Akibatnya, saat musim hujan tiba, air tidak terserap tanah dan meluap menjadi banjir." Simpulan yang tepat adalah ...',
   'Banjir hanya terjadi di daerah perkotaan',
   'Penebangan liar meningkatkan risiko banjir',
   'Musim hujan selalu menyebabkan banjir',
   'Daerah resapan air tidak diperlukan',
   'Penebangan hutan dapat meningkatkan ekonomi',
   'B',
   'Teks menghubungkan sebab (penebangan liar → berkurangnya resapan air) dengan akibat (banjir). Simpulan yang mengikuti alur logika teks adalah pilihan B.',
   'Simpulan = gabungan sebab dan akibat dalam teks. Buang pilihan yang menambah informasi baru yang tidak ada di teks.',
   'MEDIUM', 'FREE'),

  ('Literasi Bahasa Indonesia',
   'Kata "mengambang" pada kalimat "Nilai tukar rupiah sempat mengambang sepanjang pekan lalu" bermakna ...',
   'terapung di air',
   'tidak memiliki arah yang tetap',
   'meningkat tajam',
   'turun secara perlahan',
   'dihentikan sementara',
   'B',
   'Dalam konteks ekonomi, "mengambang" adalah makna kias yang berarti bergerak naik-turun tanpa arah yang tetap.',
   'Soal makna kata selalu kontekstual. Baca kalimat utuh, lalu pilih makna yang masuk untuk BIDANG kalimat itu.',
   'MEDIUM', 'PREMIUM'),

  -- ===== LITERASI BAHASA INGGRIS =====
  ('Literasi Bahasa Inggris',
   'Read the sentence: "Regular exercise is essential for maintaining a healthy heart." The word "essential" is closest in meaning to ...',
   'optional', 'necessary', 'difficult', 'temporary', 'expensive',
   'B',
   'Essential means absolutely necessary or extremely important. Therefore the closest meaning is "necessary".',
   'Untuk soal vocabulary, ganti kata yang ditanya dengan tiap pilihan. Jawaban benar membuat makna kalimat tidak berubah.',
   'EASY', 'FREE'),

  ('Literasi Bahasa Inggris',
   'Read the text: "Many students skip breakfast because they wake up late. However, studies show that eating breakfast improves concentration during morning classes." What is the main idea of the text?',
   'Students should wake up earlier',
   'Breakfast helps students concentrate better',
   'Morning classes are too difficult',
   'Skipping breakfast is a good habit',
   'Studies are hard to understand',
   'B',
   'The text contrasts a habit (skipping breakfast) with a research finding (breakfast improves concentration). The main idea is the research finding, which is answer B.',
   'Main idea biasanya muncul setelah kata transisi seperti "however", "but", atau "in fact". Baca kalimat setelah kata itu.',
   'MEDIUM', 'FREE'),

  ('Literasi Bahasa Inggris',
   'Read the sentence: "The new library, which was built last year, has more than ten thousand books." The phrase "which was built last year" functions as ...',
   'the main clause',
   'a relative clause giving extra information',
   'an imperative sentence',
   'a conditional clause',
   'the object of the verb',
   'B',
   'The phrase is a non-defining relative clause introduced by "which". It adds extra information about the library and can be removed without breaking the sentence.',
   'Klausa yang diapit dua koma hampir selalu berupa non-defining relative clause = informasi tambahan, bukan inti kalimat.',
   'HARD', 'PREMIUM'),

  -- ===== PENALARAN MATEMATIKA =====
  ('Penalaran Matematika',
   'Sebuah perpustakaan memiliki 240 buku yang akan dibagikan ke dua rak dengan perbandingan 3 : 5. Selisih jumlah buku pada kedua rak adalah ...',
   '30 buku', '45 buku', '60 buku', '90 buku', '150 buku',
   'C',
   'Jumlah bagian = 3 + 5 = 8. Rak pertama = 3/8 × 240 = 90 buku. Rak kedua = 5/8 × 240 = 150 buku. Selisih = 150 − 90 = 60 buku.',
   'Cara cepat: selisih bagian = 5 − 3 = 2. Maka selisih buku = 2/8 × 240 = 60. Tidak perlu menghitung tiap rak.',
   'MEDIUM', 'FREE'),

  ('Penalaran Matematika',
   'Sebuah kebun berbentuk persegi panjang dengan panjang 25 m dan lebar 15 m. Keliling kebun tersebut adalah ...',
   '40 m', '60 m', '70 m', '80 m', '375 m',
   'D',
   'Keliling persegi panjang = 2 × (panjang + lebar) = 2 × (25 + 15) = 2 × 40 = 80 m.',
   'Bedakan keliling dan luas: keliling = 2(p + l), luas = p × l. Pilihan 375 adalah jebakan luas.',
   'EASY', 'FREE'),

  ('Penalaran Matematika',
   'Harga 5 pulpen adalah Rp15.000. Harga 8 pulpen dengan jenis yang sama adalah ...',
   'Rp20.000', 'Rp22.000', 'Rp24.000', 'Rp25.000', 'Rp30.000',
   'C',
   'Harga satu pulpen = Rp15.000 ÷ 5 = Rp3.000. Maka harga 8 pulpen = 8 × Rp3.000 = Rp24.000.',
   'Soal perbandingan senilai: cari harga satuan dulu, lalu kalikan. Bisa juga 8/5 × Rp15.000.',
   'EASY', 'FREE'),

  ('Penalaran Matematika',
   'Sebuah mobil menempuh jarak 180 km dalam 3 jam. Jika kecepatannya tetap, jarak yang ditempuh dalam 5 jam adalah ...',
   '250 km', '280 km', '300 km', '320 km', '360 km',
   'C',
   'Kecepatan = 180 km ÷ 3 jam = 60 km/jam. Jarak dalam 5 jam = 60 × 5 = 300 km.',
   'Untuk perbandingan senilai, gunakan rasio: 5/3 × 180 = 300. Lebih cepat daripada mencari kecepatan dulu.',
   'MEDIUM', 'PREMIUM'),

  ('Penalaran Matematika',
   'Rata-rata nilai ulangan 4 siswa adalah 80. Jika nilai seorang siswa lagi digabungkan, rata-ratanya menjadi 82. Nilai siswa kelima adalah ...',
   '84', '86', '88', '90', '92',
   'D',
   'Jumlah nilai 4 siswa = 4 × 80 = 320. Jumlah nilai 5 siswa = 5 × 82 = 410. Nilai siswa kelima = 410 − 320 = 90.',
   'Cara cepat: kenaikan rata-rata 2 untuk 5 orang = 10 poin tambahan, ditambah rata-rata lama 80 → 90.',
   'HARD', 'PREMIUM')
) as q(category_name, question_text, option_a, option_b, option_c, option_d, option_e,
       correct_answer, explanation, quick_tip, difficulty, access_level)
join public.categories c on c.name = q.category_name
on conflict (category_id, md5(question_text)) do nothing;

-- ----------------------------------------------------------------------------
-- 5. RELASI TAG SOAL
-- ----------------------------------------------------------------------------
insert into public.question_tag_relations (question_id, tag_id)
select q.id, t.id
from public.questions q
join public.question_tags t
  on t.slug = case
    when q.question_text ilike '%silogisme%' or q.question_text ilike '%semua siswa%'
      or q.question_text ilike '%semua atlet%' or q.question_text ilike '%hujan turun%'
      or q.question_text ilike '%kartu ujian%' then 'silogisme'
    when q.question_text ilike '%barisan%' then 'pola-bilangan'
    when q.question_text ilike '%dokter berhubungan%' then 'analogi'
    when q.question_text ilike '%3x + 5%' then 'aljabar'
    when q.question_text ilike '%persegi panjang%' then 'geometri'
    when q.question_text ilike '%rata-rata%' then 'statistika'
    when q.question_text ilike '%diskon%' or q.question_text ilike '%25% dari%' then 'persentase'
    when q.question_text ilike '%perbandingan%' then 'matematika'
    when q.question_text ilike '%essential%' or q.question_text ilike '%relative clause%' then 'grammar'
    when q.question_text ilike '%main idea%' then 'gagasan-utama'
    when q.question_text ilike '%makna%' or q.question_text ilike '%signifikan%' or q.question_text ilike '%kata baku%' then 'bahasa-indonesia'
    when q.question_text ilike '%simpulan%' or q.question_text ilike '%kesimpulan%' then 'inferensi'
    else 'logika'
  end
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 6. MATERIALS (campuran FREE & PREMIUM)
-- ----------------------------------------------------------------------------
insert into public.materials (
  category_id, title, slug, description, content, tips, access_level, order_number, is_published
)
select c.id, m.title, m.slug, m.description, m.content, m.tips, m.access_level, m.order_number, true
from (values
  ('Penalaran Umum', 'Dasar Penalaran', 'dasar-penalaran',
   'Memahami apa itu penalaran dan bagaimana SNBT mengujinya.',
   'Penalaran adalah proses menarik kesimpulan dari informasi yang diketahui. Pada SNBT, penalaran diuji dalam dua bentuk: deduktif (dari umum ke khusus, kesimpulannya pasti) dan induktif (dari khusus ke umum, kesimpulannya berupa dugaan paling mungkin). Kuasai kedua bentuk ini sebelum masuk ke pola soal yang lebih rumit.',
   'Biasakan menandai kata kunci premis: semua, sebagian, tidak ada, jika-maka, hanya bila.',
   'FREE', 1),

  ('Penalaran Umum', 'Penalaran Deduktif', 'penalaran-deduktif',
   'Silogisme, modus ponens, dan modus tolens yang paling sering keluar.',
   'Penalaran deduktif menghasilkan kesimpulan yang PASTI benar selama premisnya benar. Tiga pola wajib: (1) Modus ponens: p→q, p, maka q. (2) Modus tolens: p→q, ~q, maka ~p. (3) Silogisme: p→q, q→r, maka p→r. Hampir separuh soal penalaran umum memakai salah satu dari tiga pola ini.',
   'Tulis premis dalam simbol p dan q sebelum memilih jawaban. Cara ini memangkas waktu hingga setengahnya.',
   'FREE', 2),

  ('Penalaran Umum', 'Penalaran Induktif', 'penalaran-induktif',
   'Menarik dugaan umum dari pola-pola khusus.',
   'Penalaran induktif bergerak dari beberapa fakta khusus menuju kesimpulan umum yang bersifat dugaan. Ciri khas soal induktif di SNBT adalah pilihan jawaban memakai kata "paling mungkin", "umumnya", atau "cenderung". Jangan memilih jawaban yang bersifat pasti mutlak karena induksi tidak menjamin kepastian.',
   'Eliminasi dulu pilihan yang memakai kata mutlak seperti "pasti" dan "selalu".',
   'PREMIUM', 3),

  ('Penalaran Umum', 'Analogi', 'analogi',
   'Menemukan hubungan antar kata dan menerapkannya pada pasangan baru.',
   'Soal analogi menguji kemampuan menemukan RELASI, bukan sekadar makna kata. Relasi yang umum diuji: profesi dan tempat kerja, benda dan fungsinya, sebab dan akibat, bagian dan keseluruhan, serta tingkat intensitas. Setelah relasi ditemukan pada pasangan pertama, terapkan relasi yang sama persis pada pasangan kedua.',
   'Buat kalimat penghubung, misalnya "dokter bekerja di rumah sakit", lalu pakai pola kalimat yang sama untuk pasangan kedua.',
   'FREE', 4),

  ('Penalaran Umum', 'Silogisme', 'silogisme',
   'Struktur premis mayor, premis minor, dan kesimpulan.',
   'Silogisme terdiri dari premis mayor (pernyataan umum), premis minor (pernyataan khusus), dan kesimpulan. Kesalahan paling sering adalah membalik arah implikasi: dari "semua A adalah B" tidak boleh disimpulkan "semua B adalah A". Perhatikan juga kata "sebagian" yang membuat kesimpulan hanya berlaku mungkin, bukan pasti.',
   'Gambar diagram Venn kecil di kertas buram. Dua menit menggambar sering menyelamatkan satu soal jebakan.',
   'PREMIUM', 5),

  ('Penalaran Umum', 'Pola Logika dan Barisan', 'pola-logika-dan-barisan',
   'Mengenali pola bilangan, huruf, dan gambar.',
   'Pola bilangan terbagi tiga tingkat: (1) aritmetika dengan selisih tetap, (2) geometri dengan rasio tetap, (3) pola tingkat dua ketika selisihnya sendiri membentuk pola. Bila soal berbentuk huruf, ubah huruf menjadi angka urutannya terlebih dahulu, lalu cari pola seperti pada bilangan.',
   'Selalu hitung selisih antar suku lebih dulu. Jika selisih tidak konstan, hitung selisih dari selisih tersebut.',
   'PREMIUM', 6),

  ('Penalaran Umum', 'Menarik Kesimpulan', 'menarik-kesimpulan',
   'Strategi memilih kesimpulan paling tepat dari sebuah teks atau premis.',
   'Kesimpulan yang benar tidak boleh menambahkan informasi baru yang tidak ada di teks, tidak boleh bertentangan dengan premis, dan harus mencakup seluruh isi. Tiga langkah praktis: rangkum premis dalam satu kalimat, buang pilihan yang melampaui informasi, lalu pilih yang paling mengikuti alur sebab-akibat teks.',
   'Buang lebih dulu pilihan yang mengandung kata "semua" atau "tidak pernah" bila teksnya hanya menyebut "sebagian".',
   'PREMIUM', 7),

  ('Pemahaman Bacaan dan Menulis', 'Kaidah Bahasa dan Kalimat Efektif', 'kaidah-bahasa-dan-kalimat-efektif',
   'Ejaan, tanda baca, dan keefektifan kalimat.',
   'Kalimat efektif memenuhi lima syarat: kesatuan gagasan, kesejajaran bentuk, kehematan kata, kelogisan, dan ketepatan ejaan. Kesalahan yang paling sering diuji adalah konjungsi ganda (karena ... sehingga ...), subjek yang hilang, serta pemakaian kata tidak baku seperti apotik, praktek, ijin, dan analisa.',
   'Baca kalimat tanpa tanda bacanya lebih dulu. Bila terasa ada dua kata hubung untuk satu hubungan, kalimat itu tidak hemat.',
   'FREE', 1),

  ('Literasi Bahasa Inggris', 'Strategi Membaca Teks Bahasa Inggris', 'strategi-membaca-teks-bahasa-inggris',
   'Skimming, scanning, dan cara menemukan main idea dengan cepat.',
   'Gunakan skimming untuk menangkap gagasan utama (baca kalimat pertama dan terakhir tiap paragraf) dan scanning untuk mencari detail tertentu seperti angka atau nama. Pada soal main idea, perhatikan kata transisi seperti however, in fact, dan therefore karena gagasan utama biasanya muncul tepat setelahnya.',
   'Jangan menerjemahkan kata per kata. Cari kata kunci pada soal, lalu temukan padanannya di teks.',
   'PREMIUM', 1),

  ('Penalaran Matematika', 'Strategi Penalaran Matematika', 'strategi-penalaran-matematika',
   'Menerjemahkan soal cerita menjadi model matematika.',
   'Penalaran matematika selalu berangkat dari konteks nyata. Langkahnya: (1) tulis apa yang diketahui, (2) tulis apa yang ditanya, (3) pilih model (perbandingan, persamaan, luas/keliling, statistika), (4) selesaikan, (5) cek masuk akal atau tidak. Soal perbandingan dan rata-rata mendominasi, jadi kuasai kedua model itu lebih dulu.',
   'Sebelum menghitung, lihat dulu pilihan jawaban. Sering kali estimasi kasar sudah cukup untuk menyingkirkan tiga pilihan.',
   'FREE', 1)
) as m(category_name, title, slug, description, content, tips, access_level, order_number)
join public.categories c on c.name = m.category_name
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 7. MATERIAL SECTIONS (Pendahuluan, Konsep, Contoh Soal, Pembahasan, Cara Cepat)
-- ----------------------------------------------------------------------------
insert into public.material_sections (material_id, title, content, order_number)
select m.id, s.title, s.content, s.order_number
from public.materials m
join (values
  ('dasar-penalaran', 'Pendahuluan',
   'Subtes Penalaran Umum menguji kemampuan bernalar secara induktif, deduktif, dan kuantitatif. Waktu per soal sangat singkat, sehingga strategi sama pentingnya dengan pemahaman konsep.', 1),
  ('dasar-penalaran', 'Konsep Utama',
   'Deduktif: dari pernyataan umum menuju kesimpulan khusus yang pasti. Induktif: dari fakta-fakta khusus menuju dugaan umum yang paling mungkin. Kuantitatif: mengenali pola angka dan hubungan matematis.', 2),
  ('dasar-penalaran', 'Contoh Soal',
   'Semua siswa yang lulus SNBT rajin berlatih. Andi rajin berlatih. Kesimpulan yang paling tepat adalah ... (A) Andi pasti lulus SNBT (B) Andi mungkin lulus SNBT.', 3),
  ('dasar-penalaran', 'Pembahasan',
   'Premis hanya menyatakan bahwa yang lulus pasti rajin. Rajin berlatih adalah syarat perlu, bukan syarat cukup. Karena itu kesimpulan yang aman adalah "mungkin lulus", bukan "pasti lulus".', 4),
  ('dasar-penalaran', 'Cara Cepat',
   'Begitu melihat kata "semua" diikuti dua premis, langsung cek apakah pilihan jawaban membalik arah implikasi. Bila ya, pilihan itu pasti salah.', 5),

  ('penalaran-deduktif', 'Pendahuluan',
   'Penalaran deduktif adalah penyumbang soal terbesar di subtes Penalaran Umum. Menguasai tiga pola dasarnya sudah mengamankan banyak poin.', 1),
  ('penalaran-deduktif', 'Konsep Utama',
   'Modus ponens: p→q, p, maka q. Modus tolens: p→q, ~q, maka ~p. Silogisme: p→q, q→r, maka p→r. Ketiganya menghasilkan kesimpulan yang pasti benar bila premisnya benar.', 2),
  ('penalaran-deduktif', 'Contoh Soal',
   'Jika hujan turun, maka jalanan basah. Hari ini jalanan tidak basah. Kesimpulan yang valid adalah ...', 3),
  ('penalaran-deduktif', 'Pembahasan',
   'Bentuk soal adalah p→q dan ~q. Sesuai modus tolens, kesimpulannya ~p, yaitu hari ini tidak hujan.', 4),
  ('penalaran-deduktif', 'Cara Cepat',
   'Tandai kalimat kedua. Bila kalimat itu menegasi bagian AKIBAT, jawabannya pasti menegasi bagian SEBAB. Selesai dalam lima detik.', 5),

  ('penalaran-induktif', 'Pendahuluan',
   'Soal induktif menuntut kehati-hatian memilih kata: dugaan umum tidak boleh dinyatakan sebagai kepastian.', 1),
  ('penalaran-induktif', 'Konsep Utama',
   'Induksi mengumpulkan pola dari beberapa kasus lalu merumuskan dugaan. Kekuatan dugaan bergantung pada banyaknya dan konsistennya kasus yang diamati.', 2),
  ('penalaran-induktif', 'Contoh Soal',
   'Setiap hari Senin jalanan menuju pusat kota selalu padat. Hari ini hari Senin. Simpulan yang paling mungkin adalah ...', 3),
  ('penalaran-induktif', 'Pembahasan',
   'Karena pola berulang setiap Senin dan hari ini Senin, dugaan paling mungkin adalah jalanan padat. Perhatikan kata "paling mungkin" pada pilihan jawaban.', 4),
  ('penalaran-induktif', 'Cara Cepat',
   'Coret semua pilihan yang memakai kata "pasti", "selalu", atau "tidak pernah". Pada soal induktif, jawaban benar hampir selalu yang bernada dugaan.', 5),

  ('analogi', 'Pendahuluan',
   'Analogi tampak mudah tetapi paling sering menjebak karena relasi antar kata bisa berlapis.', 1),
  ('analogi', 'Konsep Utama',
   'Relasi yang umum diuji: profesi-tempat kerja, benda-fungsi, sebab-akibat, bagian-keseluruhan, dan tingkat intensitas.', 2),
  ('analogi', 'Contoh Soal',
   'Dokter : rumah sakit = guru : ...', 3),
  ('analogi', 'Pembahasan',
   'Relasinya adalah profesi dan tempat kerjanya. Guru bekerja di sekolah, sehingga jawabannya sekolah.', 4),
  ('analogi', 'Cara Cepat',
   'Susun satu kalimat penghubung, misalnya "X bekerja di Y", lalu paksa kalimat yang sama untuk pasangan kedua. Pilihan yang tidak cocok dengan kalimat itu langsung gugur.', 5),

  ('silogisme', 'Pendahuluan',
   'Silogisme adalah bentuk baku penalaran deduktif dan menjadi sumber soal jebakan terbanyak.', 1),
  ('silogisme', 'Konsep Utama',
   'Struktur: premis mayor (umum), premis minor (khusus), kesimpulan. Kata "semua" menghasilkan kesimpulan pasti, kata "sebagian" menghasilkan kesimpulan mungkin.', 2),
  ('silogisme', 'Contoh Soal',
   'Semua atlet harus berlatih disiplin. Rina adalah atlet. Simpulan yang benar adalah ...', 3),
  ('silogisme', 'Pembahasan',
   'Premis mayor berlaku untuk semua atlet dan Rina termasuk atlet, maka kesimpulannya pasti: Rina harus berlatih disiplin.', 4),
  ('silogisme', 'Cara Cepat',
   'Ganti subjek dengan simbol. "Semua A adalah B. x adalah A. Maka x adalah B." Pola ini langsung memastikan jawaban tanpa membaca pilihan lain.', 5),

  ('pola-logika-dan-barisan', 'Pendahuluan',
   'Barisan bilangan menguji kecepatan mengenali pola, bukan kemampuan menghitung rumit.', 1),
  ('pola-logika-dan-barisan', 'Konsep Utama',
   'Tiga tingkat pola: selisih tetap (aritmetika), rasio tetap (geometri), dan pola tingkat dua ketika selisihnya sendiri berpola.', 2),
  ('pola-logika-dan-barisan', 'Contoh Soal',
   '3, 6, 11, 18, 27, ... Angka selanjutnya adalah ...', 3),
  ('pola-logika-dan-barisan', 'Pembahasan',
   'Selisihnya 3, 5, 7, 9 — bilangan ganjil yang naik dua-dua. Selisih berikutnya 11, maka 27 + 11 = 38.', 4),
  ('pola-logika-dan-barisan', 'Cara Cepat',
   'Hitung selisih dua suku pertama lebih dulu. Bila selisihnya tidak sama dengan selisih berikutnya, langsung naik ke pola tingkat dua tanpa mencoba rasio.', 5),

  ('menarik-kesimpulan', 'Pendahuluan',
   'Soal kesimpulan menguji disiplin membaca: jawaban harus berasal dari teks, bukan dari pengetahuan umum.', 1),
  ('menarik-kesimpulan', 'Konsep Utama',
   'Kesimpulan yang sah: tidak menambah informasi baru, tidak bertentangan dengan premis, dan mewakili seluruh isi teks.', 2),
  ('menarik-kesimpulan', 'Contoh Soal',
   'Penebangan hutan liar mengurangi daerah resapan air sehingga air meluap menjadi banjir. Simpulan yang tepat adalah ...', 3),
  ('menarik-kesimpulan', 'Pembahasan',
   'Teks merangkai sebab dan akibat, sehingga simpulannya adalah penebangan liar meningkatkan risiko banjir.', 4),
  ('menarik-kesimpulan', 'Cara Cepat',
   'Cari kalimat yang memuat DUA unsur teks sekaligus (sebab dan akibat). Pilihan yang hanya memuat satu unsur biasanya pengecoh.', 5),

  ('kaidah-bahasa-dan-kalimat-efektif', 'Pendahuluan',
   'Subtes Pemahaman Bacaan dan Menulis menuntut ketelitian pada ejaan dan struktur, bukan pada isi bacaan.', 1),
  ('kaidah-bahasa-dan-kalimat-efektif', 'Konsep Utama',
   'Syarat kalimat efektif: kesatuan gagasan, kesejajaran, kehematan, kelogisan, ketepatan ejaan. Kata baku yang sering diuji: apotek, praktik, izin, analisis, standar, karier, teknik.', 2),
  ('kaidah-bahasa-dan-kalimat-efektif', 'Contoh Soal',
   'Perbaikan kalimat "Dia tidak masuk sekolah karena sakit, sehingga ia harus dirawat di rumah sakit."', 3),
  ('kaidah-bahasa-dan-kalimat-efektif', 'Pembahasan',
   'Kalimat itu memakai dua konjungsi untuk satu hubungan sebab-akibat sehingga tidak hemat. Menghilangkan "sehingga" membuat kalimat efektif.', 4),
  ('kaidah-bahasa-dan-kalimat-efektif', 'Cara Cepat',
   'Hitung jumlah kata hubung. Bila ada dua kata hubung untuk satu hubungan, kalimat pasti tidak efektif — buang salah satunya.', 5),

  ('strategi-membaca-teks-bahasa-inggris', 'Pendahuluan',
   'Teks literasi bahasa Inggris lebih panjang sehingga manajemen waktu menjadi penentu skor.', 1),
  ('strategi-membaca-teks-bahasa-inggris', 'Konsep Utama',
   'Skimming untuk gagasan utama, scanning untuk detail. Gagasan utama sering muncul setelah kata transisi seperti however, in fact, therefore.', 2),
  ('strategi-membaca-teks-bahasa-inggris', 'Contoh Soal',
   '"Many students skip breakfast... However, studies show that eating breakfast improves concentration." What is the main idea?', 3),
  ('strategi-membaca-teks-bahasa-inggris', 'Pembahasan',
   'Kata however menandai peralihan ke gagasan utama, yaitu manfaat sarapan terhadap konsentrasi.', 4),
  ('strategi-membaca-teks-bahasa-inggris', 'Cara Cepat',
   'Baca SOAL dulu, bukan teksnya. Kata kunci pada soal menuntun langsung ke kalimat yang memuat jawaban.', 5),

  ('strategi-penalaran-matematika', 'Pendahuluan',
   'Penalaran matematika memakai konteks nyata: harga, jarak, rata-rata, dan perbandingan.', 1),
  ('strategi-penalaran-matematika', 'Konsep Utama',
   'Model yang paling sering muncul: perbandingan senilai dan berbalik nilai, rata-rata gabungan, keliling dan luas, serta persentase.', 2),
  ('strategi-penalaran-matematika', 'Contoh Soal',
   'Rata-rata nilai 4 siswa adalah 80. Setelah siswa kelima bergabung, rata-ratanya menjadi 82. Berapa nilai siswa kelima?', 3),
  ('strategi-penalaran-matematika', 'Pembahasan',
   'Jumlah nilai 4 siswa = 320, jumlah 5 siswa = 410, maka nilai siswa kelima = 90.', 4),
  ('strategi-penalaran-matematika', 'Cara Cepat',
   'Rata-rata naik 2 poin untuk 5 orang = tambahan 10 poin. 80 + 10 = 90. Selesai tanpa menghitung jumlah seluruh nilai.', 5)
) as s(material_slug, title, content, order_number)
  on s.material_slug = m.slug::text
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 8. PACKAGES — Paket 1 FREE, Paket 2 & 3 PREMIUM (skor maks 1000)
-- ----------------------------------------------------------------------------
insert into public.packages (name, slug, description, time_limit, max_score, access_level, is_published, order_number) values
  ('Paket 1 — Pemanasan', 'paket-1',
   'Paket pemanasan gratis berisi soal-soal dasar TPS dan literasi untuk mengukur kemampuan awalmu.',
   30, 1000, 'FREE', true, 1),
  ('Paket 2 — Pemantapan', 'paket-2',
   'Paket pemantapan dengan tingkat kesulitan sedang hingga sulit untuk memperkuat penalaran dan kuantitatif.',
   45, 1000, 'PREMIUM', true, 2),
  ('Paket 3 — Uji Kemampuan', 'paket-3',
   'Paket paling menantang: campuran seluruh subtes SNBT dengan waktu ketat seperti ujian sebenarnya.',
   60, 1000, 'PREMIUM', true, 3)
on conflict (slug) do nothing;

-- Komposisi soal paket (urutan tetap, diambil dari bank soal per kategori)
insert into public.package_questions (package_id, question_id, order_number)
select p.id, q.id,
       row_number() over (partition by p.id order by c.order_number, q.created_at, q.id)
from public.packages p
join public.categories c on true
join public.questions q on q.category_id = c.id and q.is_active = true
where (p.slug = 'paket-1' and q.access_level = 'FREE' and c.order_number <= 4)
   or (p.slug = 'paket-2' and q.access_level = 'PREMIUM')
   or (p.slug = 'paket-3' and q.difficulty in ('MEDIUM', 'HARD'))
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 9. SIMULATIONS — Simulasi Penalaran Umum #1 (FREE) & Kuantitatif #1 (PREMIUM)
-- ----------------------------------------------------------------------------
insert into public.simulations (category_id, name, slug, description, time_limit, max_score, access_level, is_published, order_number)
select c.id, s.name, s.slug, s.description, s.time_limit, s.max_score, s.access_level, true, s.order_number
from (values
  ('Penalaran Umum', 'Simulasi Penalaran Umum #1', 'simulasi-penalaran-umum-1',
   'Tes simulasi penalaran umum dengan suasana ujian sesungguhnya: timer berjalan dan pembahasan disembunyikan selama tes.',
   15, 1000, 'FREE', 1),
  ('Pengetahuan Kuantitatif', 'Simulasi Pengetahuan Kuantitatif #1', 'simulasi-pengetahuan-kuantitatif-1',
   'Tes simulasi kuantitatif khusus pengguna Premium: aljabar, persentase, statistika, dan perbandingan.',
   20, 1000, 'PREMIUM', 2)
) as s(category_name, name, slug, description, time_limit, max_score, access_level, order_number)
join public.categories c on c.name = s.category_name
on conflict (category_id, slug) do nothing;

insert into public.simulation_questions (simulation_id, question_id, order_number)
select sim.id, q.id,
       row_number() over (partition by sim.id order by q.difficulty, q.created_at, q.id)
from public.simulations sim
join public.questions q on q.category_id = sim.category_id and q.is_active = true
where (sim.slug = 'simulasi-penalaran-umum-1' and q.access_level = 'FREE')
   or (sim.slug = 'simulasi-pengetahuan-kuantitatif-1')
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 10. ACHIEVEMENTS
-- ----------------------------------------------------------------------------
insert into public.achievements (name, slug, description, icon, requirement_type, requirement_value) values
  ('Langkah Pertama', 'first-practice',
   'Selesaikan latihan pertamamu di Palisademy.', 'Sparkles', 'FIRST_PRACTICE', 1),
  ('100 Soal Terjawab', '100-questions',
   'Jawab 100 soal latihan maupun simulasi.', 'Target', 'QUESTIONS_ANSWERED', 100),
  ('Konsisten 7 Hari', '7-day-streak',
   'Belajar tanpa putus selama 7 hari berturut-turut.', 'Flame', 'STREAK_DAYS', 7),
  ('Konsisten 30 Hari', '30-day-streak',
   'Belajar tanpa putus selama 30 hari berturut-turut.', 'Flame', 'STREAK_DAYS', 30),
  ('Skor 900+', 'score-900',
   'Raih skor minimal 900 pada paket atau simulasi.', 'Medal', 'SCORE_MIN', 900),
  ('Lima Materi Tuntas', '5-materials',
   'Selesaikan lima materi sampai tuntas.', 'BookOpenCheck', 'MATERIALS_COMPLETED', 5),
  ('Tiga Simulasi Selesai', '3-simulations',
   'Selesaikan tiga tes simulasi penuh.', 'GraduationCap', 'SIMULATIONS_COMPLETED', 3)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 11. VALIDASI SEED
--     Jalankan query ini setelah seed untuk memastikan data lengkap.
-- ----------------------------------------------------------------------------
-- select 'categories'    as objek, count(*) from public.categories
-- union all select 'materials',          count(*) from public.materials
-- union all select 'material_sections',  count(*) from public.material_sections
-- union all select 'questions',          count(*) from public.questions
-- union all select 'question_tags',      count(*) from public.question_tags
-- union all select 'tag_relations',      count(*) from public.question_tag_relations
-- union all select 'packages',           count(*) from public.packages
-- union all select 'package_questions',  count(*) from public.package_questions
-- union all select 'simulations',        count(*) from public.simulations
-- union all select 'simulation_questions', count(*) from public.simulation_questions
-- union all select 'subscription_plans', count(*) from public.subscription_plans
-- union all select 'achievements',       count(*) from public.achievements;
