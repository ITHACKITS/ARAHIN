# Panduan Naskah Video 5 Menit dan Daftar Periksa Submisi Preliminary Stage

**Target Durasi Video:** 4 menit 30 detik agar aman di bawah batas maksimal 5 menit.
**Format Unggah YouTube:** Link **Unlisted** dengan judul wajib `MBOYZ - ARAHIN - Hackvidia 11.0`.
**Batas Akhir Pengumpulan:** Minggu, 6 Desember 2026, pukul 23.59 WIB tanpa toleransi keterlambatan.

---

## 1. Struktur Naskah Bicara *To The Point*

### Segmen 1: Perkenalan Tim dan Masalah Nyata · 0.00 sampai 0.45
- **Visual:** Kamera anggota tim dilanjutkan slide ringkas data lapangan Indonesia dan Diagram Fishbone Bab 2.
- **Poin Bicara:**
  Halo dewan juri Hackvidia Arkavidia 11.0. Kami dari tim MBOYZ dari Institut Teknologi Sepuluh Nopember memperkenalkan **ARAHIN**, sistem navigasi indoor berbasis Computer Vision, Voice AI, dan Augmented Reality guna memudahkan pengunjung menemukan lokasi tujuan. Masalahnya nyata di sekitar kita: begitu memasuki bangunan bertingkat, sinyal GPS melemah hingga 61 dB di beton sehingga pengunjung baru di mal Indonesia menghabiskan tambahan 8 hingga 12 menit mencari ruangan, 61,1 persen penyandang disabilitas non-kasat mata menunjuk minimnya penunjuk arah sebagai masalah dan 58,3 persen merasa cemas di ruang publik, dan riset di Kampus ITB Ganesha menunjukkan rute tangga menambah beban jalan terasa hingga 60 persen. Sementara itu, solusi pemetaan global berbiaya jutaan rupiah per bulan dan masyarakat Indonesia enggan menginstal aplikasi khusus hanya untuk sekali berkunjung.

### Segmen 2: Solusi dan Cara Kerja Dua Pilar AI · 0.45 sampai 2.00
- **Visual:** Tampilkan Diagram Arsitektur Hibrida End-to-End Gambar 2 dan Tabel Validasi Batas AI Bab 4.
- **Poin Bicara:**
  ARAHIN bekerja langsung melalui **Mobile-First Website** yang dibuka lewat satu tautan WhatsApp atau kode QR tanpa instalasi aplikasi dan tanpa memasang beacon Bluetooth di lorong. Kami membagi peran AI dan algoritma deterministik secara jujur. Pertama, di sisi pengelola, **Computer Vision API** mengekstrak foto denah lantai menjadi draf koordinat ruang skala 0 hingga 1000 meliputi titik ruang, pintu, lift, tangga, dan keterhubungan koridor untuk diverifikasi cepat oleh pengelola menjadi peta 2D serta ekstrusi dinding 3D ringan. Kedua, di sisi pengunjung, **Voice AI** melalui rekaman audio `MediaRecorder` ke Gemini Audio yang terikat ketat pada direktori `room_id` terdaftar menerjemahkan pertanyaan bahasa Indonesia seperti permintaan rute bebas tangga ke kode tujuan valid. Sementara itu, perhitungan rute terpendek dan modul pendukung jalur keluar darurat tetap dikunci pada algoritma graf `A*` lokal luring agar bebas halusinasi dan tetap berjalan saat sinyal basemen terputus.

### Segmen 3: Walkthrough Wireframe Low-Fidelity · 2.00 sampai 3.45
- **Visual:** Sorot satu per satu Layar 1 hingga Layar 8 pada [wireframe-01-alur-pengunjung.png](../assets/wireframes/wireframe-01-alur-pengunjung.png) dan [wireframe-02-pengelola-dan-darurat.png](../assets/wireframes/wireframe-02-pengelola-dan-darurat.png).
- **Poin Bicara:**
  Mari kita lihat alur penggunaan pada *wireframe low-fidelity* berikut.
  1. Pada **Layar 1**, tamu atau pasien cukup mengetuk tautan WhatsApp di peramban ponsel, paket peta GeoJSON otomatis tersimpan luring di `IndexedDB`, lalu titik mulai dikunci di Pintu Utama Lantai 1.
  2. Pada **Layar 2**, pengunjung yang tidak hafal kode ruang cukup berbicara ke **Voice AI**, dan sistem menampilkan ruang terdaftar yang cocok lengkap dengan filter rute ramah lift tanpa tangga.
  3. Pada **Layar 3 dan 4**, rute `A*` tampil di atas peta 2D dan ekstrusi dinding 3D sederhana; saat ponsel diangkat, layar terbelah menampilkan panah panduan pada kamera peramban dengan fallback lintas Android serta iOS dan peta mini di bawah, dengan opsi pindai papan ruang sebagai pengembangan pasca-MVP.
  4. Pada **Layar 5 dan 6**, ketika ponsel ditundukkan kamera otomatis dijeda agar hemat daya dan tidak membuat lengan pegal. Di depan lift, satu ketukan tombol **Sudah Tiba di Lantai Tujuan** menyambung rute tanpa memerlukan barometer hingga layar konfirmasi tiba di depan pintu sasaran.
  5. Pada **Layar 7 dan 8**, pengelola memverifikasi draf denah Vision AI, membagikan tautan ruang, melihat ringkasan ruangan paling dicari secara anonim patuh UU PDP 2022, serta menyediakan tombol pendukung jalur keluar tangga darurat bebas lift via WebSocket atau SSE sesi aktif dan mode luring.

### Segmen 4: Kelayakan 24 Jam, Model Bisnis, dan Dampak · 3.45 sampai 4.30
- **Visual:** Tampilkan [MBOYZ_LeanCanvas.pdf](MBOYZ_LeanCanvas.pdf), Gambar 4 Linimasa 4 Checkpoint 24 Jam, dan Tabel Sensitivitas ROI.
- **Poin Bicara:**
  Karena seluruh fitur berjalan pada satu basis kode web modern menggunakan pustaka sumber terbuka MapLibre GL JS dan API AI resmi, prototipe fungsional realistis diselesaikan dalam 4 checkpoint selama 24 jam Hacking Day, sementara Aplikasi Mobile Native dijadwalkan pasca-finalisasi proposal. Dari sisi bisnis, layanan gratis penuh bagi pengunjung dan berlangganan B2B SaaS mulai Rp499.000 per lokasi per bulan termasuk kuota dasar Voice AI bagi rumah sakit yang terdorong standar wayfinding Kemenkes 2026, kampus, dan penyelenggara pameran, 44 hingga 84 persen lebih hemat tergantung paket dibanding solusi global dengan estimasi margin kotor 81 hingga 85 persen serta titik impas operasional sekitar 4 hingga 5 lokasi Pro atau 10 hingga 15 lokasi Starter. Terima kasih.

---

## 2. Daftar Periksa Akhir Sebelum Unggah Submisi

- [ ] Periksa tautan resmi panitia `https://s.hmif.dev/DokumenPendukungArkavidia11.0` untuk memastikan tidak ada ketentuan kop tambahan.
- [x] Ganti identitas tim, nama anggota, foto, dan institusi menjadi **Tim MBOYZ (ITS)** pada Cover, Proposal, dan Lean Canvas, lalu ekspor sebagai `MBOYZ_Proposal.pdf` dan `MBOYZ_LeanCanvas.pdf`.
- [x] Verifikasi `MBOYZ_LeanCanvas.pdf` berjumlah tepat **1 halaman** A4 Landscape dan seluruh angka sinkron dengan Proposal.
- [x] Verifikasi `MBOYZ_Proposal.pdf` berukuran A4, **Times New Roman 12pt asli bukan LiberationSerif**, spasi 1,5 termasuk Daftar Pustaka 19 rujukan, margin 1 inci, maksimal **10 halaman teks** di luar sampul dan 2 halaman lampiran wireframe ukuran penuh.
- [ ] Unggah video ke YouTube berstatus **Unlisted**, durasi di bawah 5 menit, judul `MBOYZ - ARAHIN - Hackvidia 11.0`, lalu uji buka pada mode penyamaran.
- [ ] Unduh template resmi `https://s.hmif.dev/TemplateOrisinalitasHackvidia11.0`, lengkapi **tanda tangan basah Ketua Tim di atas materai** serta tanda tangan anggota lain, lalu simpan sebagai `MBOYZ_SuratOrisinalitas.pdf`.
- [ ] Unggah seluruh berkas melalui tautan resmi panitia sebelum **6 Desember 2026 pukul 21.00 WIB** agar aman dari kendala jaringan menjelang penutupan 23.59 WIB.
