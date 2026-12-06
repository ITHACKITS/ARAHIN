# Project Change & Decision History — DIMANAI (Hackvidia Arkavidia 11.0)

> **Fungsi Dokumen:** Mencatat jejak kronologis (*append-only changelog*) atas setiap penambahan, perubahan, pemindahan, atau penghapusan file/folder serta keputusan penting tim. Dokumen ini memastikan siapa pun anggota tim atau AI Agent (**Antigravity** maupun **Claude Code**) yang melanjutkan pekerjaan selalu memahami riwayat konteks secara utuh.

---

## Panduan Format Pencatatan (Wajib Diikuti)

Setiap kali ada perubahan file/folder atau keputusan baru, tambahkan entri terbaru di bagian paling atas daftar kronologis (atau berurutan sesuai tanggal) dengan format:
- **Tanggal & Waktu (WIB):** `YYYY-MM-DD HH:MM`
- **Kategori:** `[INIT]` / `[FILE/FOLDER]` / `[KONSEP/KEPUTUSAN]` / `[DOKUMENTASI]`
- **Perubahan File/Folder:** Daftar path file/folder yang ditambah (`+`), diubah (`~`), atau dihapus (`-`).
- **Ringkasan & Alasan Objektif:** Penjelasan singkat apa yang dilakukan dan mengapa keputusan tersebut diambil.

---

## Log Riwayat Kronologis

### [2026-12-06 19:18 WIB] `[FILE/FOLDER]` Implementasi Penuh Peta 3D Interaktif 360 Derajat, Kamera AR Langsung, dan Paket Deploy PWA HTTPS Mandiri
- **Perubahan File/Folder:**
  - `+ prototype/spatial-map-3d.js` mesin kanvas proyeksi 3D dengan putaran horizontal 360 derajat, kemiringan 0 hingga 62 derajat, perbesaran cubit dan roda tetikus, dinding ruang berekstrusi dengan celah pintu Kunyit, serta label dan simbol GSM yang selalu tegak
  - `+ prototype/ar-camera.js` pengelola aliran kamera belakang melalui getUserMedia dengan garis pita arah lantai 3D Bata berbingkai Kertas, panah bergerak Kunyit, rambu belok 3D menuju lift, kompas orientasi peramban, jeda otomatis hemat daya saat ponsel ditundukkan selama 600 milidetik, serta penghentian penuh trek video saat berpindah layar
  - `+ prototype/assets/` salinan lokal ikon aplikasi dan enam font berlisensi terbuka beserta berkas lisensi SIL OFL 1.1 agar folder prototipe dapat diunggah mandiri tanpa referensi folder induk
  - `+ prototype/manifest.webmanifest`, `+ prototype/sw.js`, dan `+ prototype/vercel.json` konfigurasi aplikasi web progresif luring dan kebijakan izin kamera serta sensor orientasi untuk hosting statis HTTPS
  - `~ prototype/index.html`, `~ prototype/styles.css`, `~ prototype/app.js`, dan `~ prototype/server.js` integrasi penuh mesin peta 3D dan kamera AR pada Layar 3 sampai Layar 5, adaptasi layar penuh otomatis pada ponsel nyata, serta jendela kode QR standar ISO untuk membuka demo di ponsel
  - `~ docs/MEMORY.md` dan `~ docs/HISTORY.md` sinkronisasi struktur berkas prototipe dan catatan kronologis proyek
- **Ringkasan & Alasan Objektif:** Mewujudkan seluruh lima tahap rencana arsitektur agar prototipe ARAHIN dapat didemonstrasikan secara meyakinkan baik melalui rekaman layar desktop maupun langsung di ponsel nyata lewat koneksi HTTPS menggunakan kamera belakang dan peta lantai 3D interaktif yang tetap patuh pada aturan warna rata GSM v0.1 tanpa gradien.

### [2026-12-06 19:05 WIB] `[DOKUMENTASI]` Penyusunan Dokumen Rencana Arsitektur Kamera AR Langsung, Peta 3D Interaktif, dan Deploy HTTPS
- **Perubahan File/Folder:**
  - `+ prototype/ARCHITECTURE_PLAN.md` spesifikasi arsitektur mesin peta 3D putar dan perbesar, kamera belakang peramban dengan garis arah lantai 3D berbasis sensor orientasi, serta paket deploy statis HTTPS mandiri
  - `~ docs/MEMORY.md` dan `~ docs/HISTORY.md` pencatatan berkas rencana arsitektur baru pada peta direktori dan riwayat proyek
- **Ringkasan & Alasan Objektif:** Mendokumentasikan rancangan teknis tiga peningkatan utama prototipe agar siap didemonstrasikan langsung pada ponsel nyata melalui koneksi HTTPS tanpa melanggar batasan anti-overclaim maupun aturan kode bersih babak Final Hacking Day.

### [2026-12-06 14:15 WIB] `[FILE/FOLDER]` Pembuatan Prototipe Interaktif 8 Layar Mobile-First Web untuk Rekaman Video Demo
- **Perubahan File/Folder:**
  - `+ prototype/index.html` kerangka viewport ponsel 390x844 piksel beserta peralihan tampilan desktop untuk Layar 7 dan bilah pindah layar cepat
  - `+ prototype/styles.css` sistem desain warna rata GSM v0.1, pemuatan font terbuka lokal, kontras aman WCAG AA, serta perspektif 2D dan 3D
  - `+ prototype/icons.js` komponen SVG logo Tumpuk dan 14 simbol aset wayfinding berpelat kotak sedikit miring tanpa sudut membulat
  - `+ prototype/app.js` alur interaktif penuh 8 layar menggunakan data simulasi tanpa backend untuk kebutuhan perekaman video kompetisi 90 detik
  - `+ prototype/server.js` peladen statis Node lokal untuk menjalankan prototipe langsung di peramban
  - `~ docs/MEMORY.md` dan `~ docs/HISTORY.md` pembaruan struktur direktori dan riwayat proyek
- **Ringkasan & Alasan Objektif:** Menyediakan prototipe klik interaktif berbasis data simulasi murni agar tim dapat merekam demonstrasi alur produk secara mulus dari pembukaan tautan ruangan tanpa instalasi, pencarian suara terikat direktori, peta rute A-star 2D hingga 3D sederhana, panduan kamera layar terbelah, perpindahan lantai satu ketukan hemat daya, konfirmasi tiba, portal pengelola dengan analitik agregat anonim patuh UU PDP 2022, hingga mode pendukung jalur keluar darurat sesuai identitas visual GSM v0.1 di Figma.

### [2026-12-06 03:10 WIB] `[DOKUMEN]` Lean Canvas Final di Figma Frame BMC
- **Perubahan File/Folder:** Tidak ada file lokal berubah. Desain final ada di Figma ARKAVVV halaman GSM REFERENSI, frame `BMC` node 47:14, memakai layout buatan tim.
- **Ringkasan & Alasan Objektif:** Isi sembilan blok diambil dari `LEAN_CANVAS.md` lalu ditajamkan. UVP kini menegaskan AI hanya dipakai untuk membaca denah dan suara, sedangkan rute dihitung A-star tanpa AI. Solution menjelaskan posisi awal dari tautan, kompas peramban, dan patokan ruang. Unfair Advantage memakai data lokasi yang terus bertambah karena lebih sulit ditiru. Cost Structure diubah menjadi pemicu biaya yang bisa dipertanggungjawabkan, yaitu API AI sekitar Rp40 ribu per lokasi per bulan untuk 3.000 kueri berdasar harga Gemini 2.5 Flash, hosting mulai dari free tier, serta tim dan akuisisi B2B sebagai biaya terbesar. Margin Revenue dikoreksi menjadi di atas 50 persen untuk semua paket karena klaim 80 hingga 85 persen tidak berlaku untuk Paket Starter, dan selisih harga dengan Mappedin Pro menjadi 40 hingga 80 persen. Teks memakai huruf kalimat tanpa titik koma, tanda kurung, dan titik tengah. Blok diberi nomor urutan pengisian Ash Maurya. `LEAN_CANVAS.md` dan proposal sengaja tidak diubah dan masih memakai angka biaya serta margin lama.

### [2026-12-06 03:10 WIB] `[KONSEP/KEPUTUSAN]` Brand Guideline v0.1 ARAHIN dengan Logo Final Tumpuk
- **Perubahan File/Folder:**
  - `+ docs/brand/index.html` halaman guideline: konsep, logo, palet, tipografi, simbol, contoh penerapan
  - `+ docs/brand/logo/` logo final Tumpuk versi utama, terang, mono, lockup, app icon, dan wordmark, serta `arsip/` berisi opsi logo yang tidak dipilih
  - `+ docs/brand/simbol/` 14 simbol wayfinding SVG dengan pelat persegi rata
  - `+ docs/brand/fonts/` Hubot Sans, Plus Jakarta Sans, Atkinson Hyperlegible Mono, beserta lisensi SIL OFL 1.1
  - `~ docs/MEMORY.md` peta folder brand dan ringkasan guideline
- **Ringkasan & Alasan Objektif:** Mengikuti moodboard Figma tim berisi ilustrasi kampung kota Asia. Palet utama Biru Lorong #22468C, Bata #D2532B, Kunyit #F0B232, dan Kertas #F4EDE0, dengan Daun #276B3B khusus jalur darurat mengikuti rambu ISO 7010. Font judul Hubot Sans, isi Plus Jakarta Sans, kode ruang dan angka Atkinson Hyperlegible Mono, semuanya berlisensi terbuka agar patuh aturan aset lomba. Tim memilih Tumpuk sebagai logo final setelah membandingkan beberapa opsi minimalis dan kolase. Simbol wayfinding dipakai untuk aplikasi dan papan cetak. Papan Logo, Warna, Font, dan Simbol ada di Figma ARKAVVV.

### [2026-12-05 14:08 WIB] — `[FILE/FOLDER]` Migrasi Bersih Repositori Git ke `https://github.com/ITHACKITS/ARAHIN.git`
- **Perubahan File/Folder:**
  - `~ AGENTS.md`, `docs/MEMORY.md`, `docs/HISTORY.md`
  - Reset inisialisasi `.git` lokal secara bersih dan sinkronisasi penuh ke remote baru `https://github.com/ITHACKITS/ARAHIN.git` pada branch `main`.
- **Ringkasan & Alasan Objektif:**
  Memisahkan proyek dokumentasi dan rancangan **ARAHIN** untuk Hackvidia Arkavidia 11.0 dari repositori lama `DIMANAI` yang sudah dipakai pengembangan proyek aplikasi mobile terpisah, agar riwayat commit bersih dari sisa catatan kuliah maupun kode pra-sesi.

---

### [2026-12-05 14:04 WIB] — `[DOKUMENTASI]` & `[KONSEP/KEPUTUSAN]` Perbaikan Judul Opsi 1, Pembersihan Pleonasme, dan Pembaruan 3 Infografis ke Identitas ARAHIN
- **Perubahan File/Folder:**
  - `+ docs/assets/arahin-alur-dua-sisi.png`, `arahin-arsitektur-sistem.png`, `arahin-tampilan-layar-ar.png`
  - `- docs/assets/dimanai-alur-dua-sisi.png`, `dimanai-arsitektur-sistem.png`, `dimanai-tampilan-layar-ar.png`
  - `~ README.md`, `AGENTS.md`, `docs/PROJECT_CONCEPT.md`, `docs/MEMORY.md`, `docs/HISTORY.md`
  - `~ docs/deliverables/LEAN_CANVAS.md`, `NamaTim_LeanCanvas.html`, `NamaTim_LeanCanvas.pdf`
  - `~ docs/deliverables/PROPOSAL_HACKVIDIA.md`, `NamaTim_Proposal.html`, `NamaTim_Proposal.pdf`, `VIDEO_SCRIPT_AND_CHECKLIST.md`
- **Ringkasan & Alasan Objektif:**
  Menetapkan perbaikan judul **Opsi 1** yaitu **ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan**, membersihkan seluruh 23 frasa pleonasme *ruang indoor*, mengganti ketiga infografis lama DIMANAI menjadi versi ARAHIN Mobile-First Web, mengekspor ulang kedua PDF submisi, serta mencatat rencana pemisahan repositori GitHub baru khusus ARAHIN dari repositori lama yang berisi kode aplikasi mobile.

---

### [2026-12-05 13:55 WIB] — `[KONSEP/KEPUTUSAN]` & `[DOKUMENTASI]` Penetapan Identitas ARAHIN, Platform Mobile-First Web, 8 Desain Hi-Fi, Lean Canvas, & Proposal Hackvidia
- **Perubahan File/Folder:**
  - `+ docs/assets/ui-hifi/01-buka-tautan-lokasi.png` s.d. `08-mode-pendukung-jalur-keluar.png` & `arahin-galeri-8-layar.png`
  - `+ docs/assets/wireframes/wireframe-01-alur-pengunjung.png` & `wireframe-02-pengelola-dan-darurat.png`
  - `+ docs/deliverables/LEAN_CANVAS.md`, `NamaTim_LeanCanvas.html`, `NamaTim_LeanCanvas.pdf`
  - `+ docs/deliverables/WIREFRAME_LOW_FI.md`
  - `+ docs/deliverables/PROPOSAL_HACKVIDIA.md`, `NamaTim_Proposal.html`, `NamaTim_Proposal.pdf`
  - `+ docs/deliverables/VIDEO_SCRIPT_AND_CHECKLIST.md`
  - `~ docs/PROJECT_CONCEPT.md`, `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/MEMORY.md`, `docs/HISTORY.md`
- **Keputusan Tim dan Alasan Objektif:**
  1. Mengunci nama produk baru **ARAHIN** dengan judul resmi Opsi A: **ARAHIN: Sistem Navigasi Ruang Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan** agar 100 persen berfokus pada kemudahan mengarahkan pengunjung menemukan lokasi tujuan tanpa *overclaim* dan tanpa menaruh fitur evakuasi di judul.
  2. Mengunci platform utama ke **Mobile-First Website / PWA Terpadu** guna mendukung tautan lokasi tanpa instalasi dan kelayakan eksekusi 24 jam Hacking Day, sementara pengembangan **Aplikasi Mobile Native** dijadwalkan secara resmi pasca-finalisasi proposal.
  3. Merombak total `PROJECT_CONCEPT.md` dan `README.md` dari sisa arsitektur Android lama, menghapus ketergantungan dataset non-komersial `CubiCasa5k`, serta menyusun paket lengkap 8 desain High-Fidelity, 2 lembar Wireframe Low-Fidelity, Lean Canvas 1 halaman PDF, Proposal resmi format A4 Times New Roman 12pt spasi 1.5, dan panduan naskah video 5 menit.

---

### [2026-12-05 13:02 WIB] — `[KONSEP/KEPUTUSAN]` Penajaman Fitur Peta 2D/3D Sederhana, Voice AI Concierge, Shareable Digital Twin, & Rancangan Lean Canvas B2B2C
- **Perubahan File/Folder:**
  - `~ docs/MEMORY.md`
  - `~ docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  Mencatat penyempurnaan konsep dari diskusi tim untuk meningkatkan skor Inovasi, Implementasi AI, dan Kelayakan Bisnis: adopsi ekstrusi poligon 2D menjadi dinding dan pintu 3D sederhana berbasis GeoJSON `MapLibre GL`, integrasi *Voice AI Concierge* pihak ketiga bersama *Computer Vision Floorplan Digitizer*, fitur berbagi tautan denah ruangan bagi tamu penting tanpa wajib instalasi awal, siaran darurat kebakaran dan gempa bumi, serta dashboard analitik kunjungan anonim patuh UU PDP Nomor 27 Tahun 2022 dalam kerangka resmi 9 blok Lean Canvas Hackvidia 11.0.

---

### [2026-12-04 17:38 WIB] — `[KONSEP/KEPUTUSAN]` Pencatatan Standar Gaya Kerja Tim, Remote GitHub, & Audit Keselarasan `DIMANAI` terhadap Guidebook
- **Perubahan File/Folder:**
  - `~ AGENTS.md`
  - `~ CLAUDE.md`
  - `~ docs/MEMORY.md`
  - `~ docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  Menyimpan aturan gaya komunikasi dan penulisan tim ke dalam instruksi otomatis agent yaitu objektif tanpa overclaim, tanpa simbol em dash, en dash, tanda kutip ganda/tunggal, tanda kurung prosa, simbol bagian, dan tanda dolar, serta kewajiban Conventional Commits tanpa atribusi Claude pada repositori `ITHACKITS/DIMANAI`. Mencatat hasil evaluasi jujur kesenjangan konsep `DIMANAI` saat ini terhadap kriteria Hackvidia 11.0, khususnya kebutuhan integrasi AI esensial, kepatuhan lisensi sumber data, model bisnis B2B2C Lean Canvas, dan kalibrasi lingkup prototipe 24 jam Hacking Day.

---

### [2026-12-04 17:18 WIB] — `[DOKUMENTASI]` & `[KONSEP/KEPUTUSAN]` Pembentukan Sistem Konteks Lintas-Agent & Analisis Guidebook Hackvidia 11.0
- **Perubahan File/Folder:**
  - `+ docs/Guidebook Hackvidia Arkavidia 11.0.pdf` *(ditambahkan oleh tim sebagai acuan resmi lomba)*
  - `- docs/materi-kuliah/` *(dihapus oleh tim karena repositori kini berfokus penuh ke kompetisi Hackvidia Arkavidia 11.0, bukan tugas kuliah)*
  - `+ docs/HACKVIDIA_GUIDEBOOK.md` *(konversi lengkap 17 halaman PDF Guidebook beserta ekstraksi tautan resmi dan analisis objektif)*
  - `+ docs/MEMORY.md` *(penyimpanan state aktif proyek, struktur direktori, checklist deliverables, dan agenda terbuka tim)*
  - `+ docs/HISTORY.md` *(pencatatan kronologis riwayat proyek lintas sesi & lintas anggota tim)*
  - `+ AGENTS.md` *(instruksi konteks otomatis untuk Google Antigravity & AI coding agent standar)*
  - `+ CLAUDE.md` *(instruksi konteks otomatis khusus untuk rekan tim pengguna Claude Code)*
  - `~ README.md` *(pembaruan tabel dokumen pendukung agar memuat tautan ke Guidebook, Memory, History, dan aturan Agent)*
- **Keputusan Tim yang Disepakati:**
  1. Tim resmi mengikuti kompetisi **Hackvidia — Arkavidia 11.0 (HMIF ITB)** dan memutuskan untuk **mengembangkan lebih lanjut proyek `DIMANAI`** agar memenuhi seluruh kriteria Hackvidia (*Human-Centered Engineering in the AI Era*, peran AI esensial, *Lean Canvas*, *Proposal*, *Wireframe Low-Fi*, dan *Video*).
  2. Kolaborasi tim menggunakan dua lingkungan AI Agent utama: **Antigravity** dan **Claude Code**, sehingga keduanya disinkronkan melalui `AGENTS.md`, `CLAUDE.md`, `docs/MEMORY.md`, dan `docs/HISTORY.md`.
  3. Seluruh konteks atau batasan tugas kuliah lama dinyatakan **diabaikan untuk lomba**.
  4. Hasil audit objektif atas Guidebook mengidentifikasi fokus prioritas terdekat tim sebelum tenggat **6 Desember 2026 (23.59 WIB)**: merumuskan arsitektur **Implementasi AI Esensial & Rencana Data** pada `DIMANAI` (bobot 20%), menyusun **Lean Canvas 1 halaman**, membuat **Wireframe Low-Fidelity**, menulis **Proposal (maks. 10 halaman teks)**, merekam **Video Unlisted (maks. 5 menit)**, dan menyiapkan **Surat Orisinalitas bermaterai**.

---

### [2026-12-03 15:44 WIB] — `[DOKUMENTASI]` Penyempurnaan Diagram Visual & Penajaman Judul Konsep Awal `DIMANAI`
- **Referensi Commit Git:** `b0e597a` & `befc532`
- **Perubahan File/Folder:**
  - `~ README.md`
  - `~ docs/PROJECT_CONCEPT.md`
  - `+ docs/assets/dimanai-alur-dua-sisi.png`
  - `+ docs/assets/dimanai-arsitektur-sistem.png`
  - `+ docs/assets/dimanai-tampilan-layar-ar.png`
- **Ringkasan & Alasan Objektif:**
  Menambahkan ilustrasi antarmuka *split-screen* AR + peta 2D + mode evakuasi kebakaran, diagram arsitektur sistem, serta diagram alur kerja dua sisi (pengelola gedung & pengunjung) untuk memperjelas visualisasi konsep `DIMANAI`.

---

### [2026-12-03 15:31 WIB] — `[INIT]` Penyusunan Riset Masalah Navigasi Indoor Indonesia & Konsep Dasar `DIMANAI`
- **Referensi Commit Git:** `5d7d9d1` & `b4f6763` *(catatan: commit awal `7591b94` berisi catatan kuliah yang kini telah dihapus pada 2026-12-04)*
- **Perubahan File/Folder:**
  - `+ docs/riset-masalah/01-riset-lapangan-navigasi-indoor.md`
  - `+ docs/riset-masalah/02-kelayakan-3-sensor-android.md`
  - `+ docs/riset-masalah/03-evaluasi-peta-2d-ar-slam-dan-techstack.md`
  - `+ docs/PROJECT_CONCEPT.md`
  - `+ README.md`
- **Ringkasan & Alasan Objektif:**
  Membangun fondasi bukti ilmiah navigasi dalam gedung di Indonesia rentang 2022–2026 (~46 rujukan ber-DOI & regulasi nasional), mengaudit ketersediaan sensor ponsel Android populer di pasar Indonesia (78,68% pangsa Android, ketiadaan barometer pada mayoritas seri menengah/terjangkau, keterbatasan sertifikasi ARCore), mengevaluasi keunggulan peta dasar 2D per lantai dibanding mesh 3D penuh, serta merumuskan konsep awal aplikasi **DIMANAI**.
