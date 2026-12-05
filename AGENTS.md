# Workspace Rules & Context — Proyek ARAHIN (Hackvidia Arkavidia 11.0 ITB)

Dokumen ini menjadi panduan konteks wajib dan otomatis bagi setiap AI Agent (**Google Antigravity**, **Claude Code**, maupun agent lainnya) serta kolaborator tim pada repositori ini.

---

## 1. Protokol Wajib Saat Percakapan Baru Dimulai (Context Bootstrapping)

Setiap kali percakapan baru dimulai atau pekerjaan dilanjutkan oleh anggota tim lain, Anda **WAJIB** memeriksa berkas berikut sebelum mengambil kesimpulan, mengusulkan perubahan arsitektur, atau memodifikasi file:

1. **`docs/MEMORY.md`** — Memuat *snapshot* kondisi terkini proyek, peta file/folder aktif, status *deliverables*, serta daftar keputusan/agenda terbuka tim.
2. **`docs/HISTORY.md`** *(beserta `git status` / `git log -n 5`)* — Memuat catatan kronologis perubahan file, folder, dan alasan keputusan yang telah diambil sebelumnya.
3. **`docs/HACKVIDIA_GUIDEBOOK.md`** — Konversi lengkap dan analisis objektif dari seluruh 17 halaman Guidebook resmi Hackvidia Arkavidia 11.0.
4. **`docs/PROJECT_CONCEPT.md`** — Rancangan konsep solusi **ARAHIN** yang sudah diselaraskan dengan kriteria lomba.

---

## 2. Protokol Wajib Sinkronisasi Memory & History

Agar konteks tidak pernah terputus antar-sesi maupun saat repositori diteruskan ke rekan satu tim:

- **Sebelum mengubah struktur proyek:** Selalu periksa `docs/MEMORY.md` dan `docs/HISTORY.md` untuk memahami alasan struktur atau keputusan sebelumnya.
- **Setiap ada perubahan:** Apabila Anda menambah, memodifikasi, memindahkan, atau menghapus file/folder, maupun mencatat kesepakatan baru hasil diskusi ide/masalah/solusi dengan user, Anda **WAJIB**:
  1. Memperbarui status terkini dan struktur direktori di **`docs/MEMORY.md`**.
  2. Menambahkan entri log kronologis baru di **`docs/HISTORY.md`** lengkap dengan tanggal, daftar file terdampak, dan alasan objektifnya.

---

## 3. Ringkasan Objektif Konteks Lomba Hackvidia — Arkavidia 11.0

*(Detail lengkap tersedia di `docs/HACKVIDIA_GUIDEBOOK.md`)*

- **Penyelenggara:** Himpunan Mahasiswa Informatika Institut Teknologi Bandung (HMIF ITB).
- **Tema Utama Hackvidia:** ***Human-Centered Engineering in the AI Era*** — membangun solusi teknologi berbasis AI yang fungsional, *feasible*, relevan dengan masalah nyata manusia, serta mampu membuktikan secara kritis **kapan, bagaimana, dan sejauh mana AI perlu digunakan** (**bukan sekadar menjadikan AI sebagai fitur tambahan/kosmetik**).
- **5 Pilihan Subtema Resmi:**
  1. *AI for Daily Living*
  2. *AI for Health & Wellbeing*
  3. *AI for Inclusive Access*
  4. *AI for Learning & Self-Growth*
  5. *AI for Community Impact*
- **Aturan Kepesertaan & Orisinalitas Kunci:**
  - Tim terdiri atas **2–4 mahasiswa aktif D3/D4/S1** di Indonesia (boleh lintas institusi, bukan anggota biasa HMIF ITB).
  - Karya wajib **orisinal**, dikembangkan khusus untuk Hackvidia Arkavidia 11.0, dan belum pernah dilombakan/memenangkan kompetisi sejenis. HKI tetap milik peserta.

### Tahap 1: Preliminary Stage (Tenggat Mutlak: 6 Desember 2026, 23.59 WIB — Tanpa Toleransi)
Seluruh 4 *deliverables* berikut wajib lengkap agar tidak gugur:
1. **Lean Canvas (`<Nama Tim>_LeanCanvas.pdf`):** PDF tepat **1 halaman** visual/tabel (ID/EN), memuat 9 komponen wajib (*Problem, Customer Segments, Unique Value Proposition, Solution, Channels, Revenue Streams, Cost Structure, Key Metrics, Unfair Advantage*).
2. **Proposal (`<Nama Tim>_Proposal.pdf`):** Kertas **A4, Times New Roman 12pt, line spacing 1.5, margin 1 inci di semua sisi**, panjang **maksimal 10 halaman teks** *(di luar cover dan lampiran wireframe/prototype)*. Mencakup 7 bagian: (1) Ringkasan Eksekutif, (2) Latar Belakang & Analisis Masalah berbasis data/fakta, (3) Deskripsi Solusi *human-centered* & keunikan, (4) Implementasi AI (domain AI & alasan pemilihan), (5) Desain UX & *Wireframe Low-Fidelity*, (6) Rencana Data AI, (7) Rancangan Implementasi, Dampak, & Keberlanjutan (sinkron dengan *Lean Canvas*).
3. **Video Penjelasan (YouTube Unlisted):** Durasi **maksimal 5 menit**, judul `<Nama Tim> - Nama Solusi - Hackvidia 11.0`, berisi perkenalan tim & masalah, solusi & cara kerja AI, *walkthrough wireframe low-fidelity*, serta *feasibility* & dampak.
4. **Surat Pernyataan Orisinalitas (`<Nama Tim>_SuratOrisinalitas.pdf`):** Sesuai template resmi panitia, ditandatangani seluruh anggota (**Ketua Tim wajib tanda tangan basah di atas materai**, anggota lain boleh tanda tangan digital).

**Bobot Penilaian Preliminary Stage (100%):**
- Pemahaman Masalah & Relevansi Tema: **20%**
- Inovasi & Kualitas Solusi (termasuk kualitas *wireframe low-fidelity*): **20%**
- Rancangan Implementasi AI (rasionalitas domain AI, arsitektur AI, & strategi sumber data): **20%**
- Kelayakan Bisnis: **15%**
- Potensi Dampak: **15%**
- Kualitas Penyampaian & Kelengkapan Format: **10%**

### Tahap 2: Final Stage (29–31 Januari 2027 — Offline di ITB, 10 Tim Finalis)
- **Hacking Day (24 Jam Non-Stop di Area Karantina):**
  - Produk fungsional **wajib dikembangkan hanya selama sesi Hacking Day berlangsung** (*dilarang keras membawa kode/progres produk yang dikembangkan sebelum sesi dimulai*).
  - Wajib mengundang akun GitHub panitia di awal sesi; terdapat **4 checkpoint commit (setiap 6 jam)**.
  - Boleh menggunakan API/model AI pihak ketiga (OpenAI, Google Vision/Gemini, Hugging Face, dll.) dan **tidak wajib** melatih model dari awal (*from scratch*); seluruh aset wajib berlisensi *open source* atau *public domain*.
  - Luaran dapat berupa *wireframe* interaktif, *mockup high-fidelity*, atau aplikasi fungsional sederhana sesuai kompleksitas solusi.
- **Deliverables & Pitching Final:** Produk final + *Pitch Deck* (memuat minimal 7 poin wajib) + Video Demo YouTube (Unlisted/Public, maks. 5 menit) + *Live Pitching & Demo* 5 menit diikuti sesi Q&A.
- **Bobot Penilaian Final Stage (100%):** Fungsionalitas & Kualitas Prototipe (**25%**), Implementasi AI (**20%**), Kesesuaian Tema & Validasi Dampak (**15%**), Kelayakan Bisnis & Operasional (**15%**), Kualitas Pitching & Sesi Q&A (**15%**), Konsistensi Karya terhadap Proposal/Lean Canvas (**10%**).

---

## 4. Pedoman Objektivitas, Gaya Penulisan, & Aturan Git Proyek `ARAHIN`

1. **Arah & Identitas Produk Tim:** Tim mengembangkan **ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan** pada repositori `https://github.com/ITHACKITS/ARAHIN.git` untuk subtema **AI for Inclusive Access**. Platform utama saat ini adalah **Mobile-First Website**, sedangkan pengembangan **Aplikasi Mobile Native** dijadwalkan pasca-finalisasi proposal. Fokus utama sistem adalah memudahkan pengunjung menemukan lokasi tujuan, dengan rute jalur keluar darurat sebagai fitur pendukung keselamatan.
2. **Abaikan Sisa Konteks Kuliah Lama:** Folder materi kuliah lama telah dihapus. Apabila saat membaca dokumen riset di `docs/riset-masalah/` ditemukan kalimat lama mengenai tugas mata kuliah Pemrograman Mobile atau syarat wajib 3 sensor kuliah, abaikan sepenuhnya aturan kuliah tersebut. Gunakan berkas di `docs/riset-masalah/` murni sebagai sumber rujukan ilmiah ber-DOI dan fakta teknis pasar Indonesia.
3. **Standar Diskusi Objektif & Anti-Overclaim:** Selalu berikan analisis yang jujur, kritis, berbasis bukti empiris dan literatur terverifikasi, tanpa klaim presisi atau keamanan mutlak yang berlebihan, langsung ke inti pembahasan secara *to the point*, serta selalu menimbang kelayakan implementasi nyata dalam batas waktu kompetisi termasuk aturan 24 jam Hacking Day.
4. **Aturan Gaya Penulisan Teks & Dokumen:** Hindari penggunaan simbol em dash, en dash, tanda kutip ganda maupun tunggal, tanda kurung pada teks prosa, simbol bagian, serta tanda dolar. Gunakan kata penghubung seperti *hingga* atau *sampai*, cetak miring atau cetak tebal untuk penekanan istilah, dan tulis mata uang secara eksplisit seperti *rupiah* atau *dolar AS*.
5. **Aturan Git Commit:** Setiap melakukan commit Git wajib menggunakan format standar Conventional Commits secara bersih tanpa atribusi Claude maupun agen AI lainnya.
