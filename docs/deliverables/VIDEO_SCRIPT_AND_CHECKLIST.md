# Panduan Naskah Video 5 Menit dan Daftar Periksa Submisi Preliminary Stage

**Target Durasi Video:** 4 menit 30 detik agar aman di bawah batas maksimal 5 menit.
**Format Unggah YouTube:** Link **Unlisted** dengan judul wajib `<Nama Tim> - ARAHIN - Hackvidia 11.0`.
**Batas Akhir Pengumpulan:** Minggu, 6 Desember 2026, pukul 23.59 WIB tanpa toleransi keterlambatan.

---

## 1. Struktur Naskah Bicara *To The Point*

### Segmen 1: Perkenalan Tim dan Masalah Nyata · 0.00 sampai 0.45
- **Visual:** Kamera anggota tim dilanjutkan slide ringkas data lapangan Indonesia.
- **Poin Bicara:**
  Halo dewan juri Hackvidia Arkavidia 11.0. Kami dari tim [Nama Tim] memperkenalkan **ARAHIN**, sistem navigasi indoor berbasis Computer Vision, Voice AI, dan Augmented Reality guna memudahkan pengunjung menemukan lokasi tujuan. Masalahnya nyata di sekitar kita: begitu memasuki bangunan bertingkat, sinyal GPS melemah hingga 61 dB di beton sehingga pengunjung baru di mal Indonesia menghabiskan tambahan 8 hingga 12 menit mencari ruangan, 61,1 persen penyandang disabilitas non-kasat mata mengalami stres ruang akibat kurangnya penunjuk arah, dan kios tersembunyi kehilangan visibilitas. Sementara itu, solusi pemetaan global berbiaya jutaan rupiah per bulan dan masyarakat Indonesia enggan menginstal aplikasi khusus hanya untuk sekali berkunjung.

### Segmen 2: Solusi dan Cara Kerja Dua Pilar AI · 0.45 sampai 2.00
- **Visual:** Tampilkan diagram arsitektur hibrida pada Proposal Bab 4.
- **Poin Bicara:**
  ARAHIN bekerja langsung melalui **Mobile-First Website** yang dibuka lewat satu tautan pesan atau kode QR tanpa instalasi aplikasi dan tanpa memasang beacon Bluetooth di lorong. Kami membagi peran AI dan algoritma deterministik secara jujur. Pertama, di sisi pengelola, **Computer Vision API** membantu mengekstrak foto denah lantai menjadi draf poligon ruang, dinding, pintu, lift, dan tangga untuk diverifikasi cepat oleh pengelola lalu dirender menjadi peta 2D dan 3D sederhana yang ringan. Kedua, di sisi pengunjung, **Voice AI** berbahasa Indonesia yang terikat ketat pada direktori ruang terdaftar menerjemahkan pertanyaan alami seperti permintaan rute tanpa tangga ke kode tujuan valid. Sementara itu, perhitungan jalur terpendek dan jalur keluar darurat tetap dikunci memakai algoritma graf `A*` lokal luring agar bebas halusinasi dan tetap berjalan saat sinyal basemen melemah.

### Segmen 3: Walkthrough Wireframe Low-Fidelity · 2.00 sampai 3.45
- **Visual:** Sorot satu per satu Layar 1 hingga Layar 8 pada [wireframe-01-alur-pengunjung.png](../assets/wireframes/wireframe-01-alur-pengunjung.png) dan [wireframe-02-pengelola-dan-darurat.png](../assets/wireframes/wireframe-02-pengelola-dan-darurat.png).
- **Poin Bicara:**
  Mari kita lihat alur penggunaan pada *wireframe low-fidelity* berikut.
  1. Pada **Layar 1**, tamu rapat cukup mengetuk tautan WhatsApp di peramban ponsel, paket peta otomatis tersimpan luring, lalu titik mulai dikunci di Pintu Utama Lantai 1.
  2. Pada **Layar 2**, pengunjung yang tidak hafal kode ruang cukup berbicara ke **Voice AI**, dan sistem menampilkan ruang terdaftar yang cocok lengkap dengan filter rute ramah lift.
  3. Pada **Layar 3 dan 4**, rute `A*` tampil di atas peta 2D dan dinding 3D sederhana; saat ponsel diangkat, layar terbelah menampilkan panah panduan pada kamera peramban dan peta mini di bawah.
  4. Pada **Layar 5 dan 6**, ketika ponsel ditundukkan kamera otomatis dijeda agar hemat baterai dan tidak membuat lengan pegal. Di depan lift, satu ketukan tombol **Sudah Tiba di Lantai 4** menyambung rute tanpa memerlukan barometer hingga layar konfirmasi tiba di depan pintu tujuan.
  5. Pada **Layar 7 dan 8**, pengelola memverifikasi draf denah Vision AI, membagikan tautan ruang, melihat ringkasan ruangan paling dicari secara anonim patuh UU PDP 2022, serta menyediakan tombol pendukung jalur keluar tangga darurat bebas lift.

### Segmen 4: Kelayakan 24 Jam, Model Bisnis, dan Dampak · 3.45 sampai 4.30
- **Visual:** Tampilkan [NamaTim_LeanCanvas.pdf](NamaTim_LeanCanvas.pdf) dan 4 checkpoint Hacking Day.
- **Poin Bicara:**
  Karena seluruh fitur berjalan pada satu basis kode web modern menggunakan pustaka sumber terbuka MapLibre GL JS dan API AI resmi, prototipe fungsional realistis diselesaikan dalam 4 checkpoint selama 24 jam Hacking Day. Dari sisi bisnis, layanan gratis bagi pengunjung dan berlangganan B2B SaaS mulai Rp499.000 per lokasi per bulan bagi rumah sakit yang terdorong standar wayfinding Kemenkes 2026, kampus, dan penyelenggara pameran, jauh lebih hemat dibandingkan solusi asing dengan perkiraan margin kotor 80 hingga 85 persen. Terima kasih.

---

## 2. Daftar Periksa Akhir Sebelum Unggah Submisi

- [ ] Ganti `[Nama Tim]`, nama anggota, dan institusi pada [NamaTim_LeanCanvas.html](NamaTim_LeanCanvas.html) dan [NamaTim_Proposal.html](NamaTim_Proposal.html), lalu ekspor ulang dan ubah nama berkas sesuai `<Nama Tim>` resmi.
- [ ] Verifikasi `<Nama Tim>_LeanCanvas.pdf` berjumlah tepat **1 halaman**.
- [ ] Verifikasi `<Nama Tim>_Proposal.pdf` berukuran A4, Times New Roman 12pt, spasi 1.5, margin 1 inci, maksimal **10 halaman teks** di luar sampul dan lampiran wireframe.
- [ ] Unggah video ke YouTube berstatus **Unlisted**, durasi di bawah 5 menit, judul `<Nama Tim> - ARAHIN - Hackvidia 11.0`, lalu uji buka pada mode penyamaran.
- [ ] Unduh template resmi `https://s.hmif.dev/TemplateOrisinalitasHackvidia11.0`, lengkapi **tanda tangan basah Ketua Tim di atas materai** serta tanda tangan anggota lain, lalu simpan sebagai `<Nama Tim>_SuratOrisinalitas.pdf`.
- [ ] Unggah seluruh berkas melalui tautan resmi panitia sebelum **6 Desember 2026 pukul 21.00 WIB** agar aman dari kendala jaringan menjelang penutupan 23.59 WIB.
