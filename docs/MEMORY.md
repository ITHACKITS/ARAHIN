# Project Living Memory: ARAHIN untuk Hackvidia Arkavidia 11.0

> **Terakhir Diperbarui:** 2026-12-06 21:09 WIB
> **Fungsi Dokumen:** Menyimpan status aktif proyek, struktur berkas dan folder, keputusan produk yang sudah terkunci, serta agenda terbuka bagi seluruh anggota tim maupun AI Agent **Google Antigravity** dan **Claude Code**.
> **Aturan Wajib:** Setiap penambahan, perubahan, pemindahan, atau penghapusan file maupun kesepakatan keputusan baru wajib memperbarui berkas ini sekaligus menambahkan log kronologis pada [HISTORY.md](HISTORY.md).

---

## 1. Profil dan Keputusan Terkunci Proyek

| Atribut | Status Terkunci Saat Ini |
| :--- | :--- |
| **Nama & Judul Resmi Terpilih** | **ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan** |
| **Target Kompetisi & Subtema** | **Hackvidia Arkavidia 11.0 HMIF ITB**, Subtema **AI for Inclusive Access** |
| **Identitas Tim & Pembimbing Resmi** | **Tim MBOYZ, Institut Teknologi Sepuluh Nopember**: M. Hikari Reiziq Rakhmadinta sebagai Team Leader and DevOps, Arya Bisma Putra Refman sebagai AI Engineering, Ahmad Syauqi Reza sebagai Website Developer, dan Aditya Reza Daffansyah sebagai Business Intelligence; Dosen Pembimbing **Anas Machfudy Al Junaedi, S.T., M.T., M.Sc.** |
| **Fokus Utama Sistem** | Membantu mengarahkan pengunjung di dalam ruangan hingga tiba di lokasi tujuan dengan mudah dan jujur tanpa overclaim; rute jalur keluar darurat berfungsi sebagai modul pendukung keselamatan. |
| **Platform Utama Tahap Sekarang** | **Mobile-First Website / Progressive Web App Terpadu** agar tamu dapat membuka tautan lokasi tanpa instalasi dan seluruh fitur realistis dibangun dari nol dalam 24 jam Hacking Day. |
| **Jadwal Aplikasi Mobile Native** | **Dijadwalkan pasca-finalisasi proposal** sebagai pengembangan lanjutan bagi fasilitas yang membutuhkan pelacakan langkah perangkat keras latar belakang. |
| **Tahap Lomba & Tenggat** | **Preliminary Stage**, batas mutlak pengumpulan berkas **6 Desember 2026 pukul 23.59 WIB**. |
| **Repositori GitHub & Agent** | `https://github.com/ITHACKITS/ARAHIN.git` pada branch `main` yang terpisah bersih dari repo aplikasi mobile lama, digunakan kolaboratif lewat **Google Antigravity** dan **Claude Code**. |
| **Gaya Penulisan & Git Tim** | Objektif, anti-overclaim, *to the point*, tanpa simbol em dash, en dash, tanda kutip ganda maupun tunggal, tanda kurung pada teks prosa, simbol bagian, serta tanda dolar; commit Git wajib memakai Conventional Commits tanpa atribusi Claude. |

---

## 2. Peta Struktur Direktori dan Berkas Aktif Saat Ini

```text
ARAHIN-Project/
├── AGENTS.md                                           # Aturan & konteks otomatis lintas-agent untuk Antigravity
├── CLAUDE.md                                           # Entrypoint konteks otomatis khusus pengguna Claude Code
├── README.md                                           # Halaman depan proyek ARAHIN beserta 8 desain High-Fidelity
├── MBOYZ_Proposal.pdf                                  # Proposal modifikasi rekan tim 13 halaman; sampul perlu pembaruan daftar nama resmi
├── Video penunjuk ke suatu ruangan.mp4                 # Footage mentah potret 576x1024 berdurasi 13,73 detik berjalan menuju TW2 - 1020 Ruang Curhat
├── Video penunjuk ke suatu ruangan - Animasi ARAHIN.mp4 # Duplikat video layar terbelah Kamera AR 3D plus Denah Spasial 3D lengkap lorong kiri pintu masuk dan perempatan menuju TW2 - 1020
├── Video_Project/
│   ├── Referensi Storyboard video Project MLAKU.pdf    # Referensi gaya storyboard dokumenter investigasi karya Hikari
│   └── STORYBOARD_VIDEO_ARAHIN.md                      # Storyboard 4 menit ARAHIN berhook darurat dan Desain Universal
└── docs/
    ├── Guidebook Hackvidia Arkavidia 11.0.pdf          # Guidebook resmi Hackvidia 11.0 dalam PDF asli
    ├── HACKVIDIA_GUIDEBOOK.md                          # Konversi lengkap 17 halaman Guidebook beserta analisis
    ├── MEMORY.md                                       # Rekaman status terkini, peta direktori, & keputusan terkunci
    ├── HISTORY.md                                      # Log kronologis perubahan file, folder, & keputusan tim
    ├── PROJECT_CONCEPT.md                              # Konsep lengkap ARAHIN terbaru bergaya to the point
    ├── assets/
    │   ├── ui-hifi/                                    # 8 layar High-Fidelity Mobile-First Web ARAHIN plus galeri
    │   │   ├── arahin-galeri-8-layar.png
    │   │   ├── 01-buka-tautan-lokasi.png
    │   │   ├── 02-tanya-tujuan-voice-ai.png
    │   │   ├── 03-peta-rute-spasial.png
    │   │   ├── 04-panduan-arah-kamera.png
    │   │   ├── 05-mode-peta-pindah-lantai.png
    │   │   ├── 06-konfirmasi-tiba-tujuan.png
    │   │   ├── 07-portal-denah-dan-analitik.png
    │   │   └── 08-mode-pendukung-jalur-keluar.png
    │   ├── wireframes/                                 # Sketsa Wireframe Low-Fidelity hitam-putih khusus Proposal
    │   │   ├── wireframe-01-alur-pengunjung.png
    │   │   └── wireframe-02-pengelola-dan-darurat.png
    │   └── arahin-*.png                                # 3 infografis ringkas ARAHIN: alur dua sisi, arsitektur, & layar AR
    ├── deliverables/                                   # Paket lengkap berkas submisi Preliminary Stage Hackvidia
    │   ├── LEAN_CANVAS.md                              # Naskah 9 blok Lean Canvas Ash Maurya
    │   ├── NamaTim_LeanCanvas.html                     # Sumber HTML cetak 1 halaman untuk ganti Nama Tim
    │   ├── NamaTim_LeanCanvas.pdf                      # PDF Lean Canvas terverifikasi tepat 1 halaman A4 Landscape
    │   ├── WIREFRAME_LOW_FI.md                         # Dokumentasi 8 layar Wireframe Low-Fidelity
    │   ├── PROPOSAL_HACKVIDIA.md                       # Naskah lengkap 7 bab Proposal Hackvidia
    │   ├── NamaTim_Proposal.html                       # Sumber HTML cetak A4 Times New Roman 12pt spasi 1.5
    │   ├── NamaTim_Proposal.pdf                        # PDF Proposal resmi beserta Sampul dan Lampiran Wireframe
    │   └── VIDEO_SCRIPT_AND_CHECKLIST.md               # Naskah video 4,5 menit & daftar periksa unggah
    └── riset-masalah/                                  # Basis bukti ilmiah ber-DOI & data perangkat Indonesia
        ├── 01-riset-lapangan-navigasi-indoor.md
        ├── 02-kelayakan-3-sensor-android.md            # Diambil data pasar & kelayakan perangkat saja
        └── 03-evaluasi-peta-2d-ar-slam-dan-techstack.md
```

### Filter Konteks Wajib
- Folder materi kuliah lama sudah dihapus; abaikan seluruh penyebutan aturan mata kuliah atau syarat wajib 3 sensor kuliah apabila masih terbaca pada berkas arsip di `docs/riset-masalah/`.

---

## 3. Status Deliverables Preliminary Stage sebelum 6 Desember 2026 Pukul 23.59 WIB

| No | Deliverable Wajib | Lokasi Berkas | Status Saat Ini |
| :-: | :--- | :--- | :--- |
| 1 | **Lean Canvas 1 Halaman PDF** | `docs/deliverables/NamaTim_LeanCanvas.pdf` & `.html` | **Selesai draf final 1 halaman**; tinggal isi `[Nama Tim]` resmi dan ubah nama berkas |
| 2 | **Proposal Maksimal 10 Halaman Teks PDF** | `MBOYZ_Proposal.pdf` dan draf lama `docs/deliverables/NamaTim_Proposal.pdf` | **Proposal modifikasi Tim MBOYZ selesai 10 halaman teks plus Sampul & Lampiran Wireframe L-1 dan L-2**; sampul `MBOYZ_Proposal.pdf` wajib diperbarui ke daftar nama anggota resmi |
| 3 | **Wireframe Low-Fidelity** | `docs/assets/wireframes/` & tersemat di Lampiran Proposal | **Selesai** 2 lembar kerangka hitam-putih mencakup 8 layar |
| 4 | **8 Desain High-Fidelity Mobile-First Web** | `docs/assets/ui-hifi/` & tersemat di `README.md` + `PROJECT_CONCEPT.md` | **Selesai** 8 layar plus 1 gambar galeri |
| 5 | **Video Penjelasan YouTube Unlisted Maks. 5 Menit** | Storyboard utama di `Video_Project/STORYBOARD_VIDEO_ARAHIN.md` dan panduan ringkas di `docs/deliverables/VIDEO_SCRIPT_AND_CHECKLIST.md` | **Storyboard final 4 menit bahasa percakapan natural terverifikasi 441 kata selesai**, mencakup 15 detik hook darurat, dua sesi wawancara masing-masing 15 detik yaitu validasi masalah bersama **Mas Jovankan, Mitra Shopee Food** contoh **Tunjungan Plaza** di Bagian 1 serta wawancara *feedback* dan harapan ide di Bagian 4, bebas penyebutan nomor Layar wireframe dan bebas jargon teknis kaku; menunggu penyuntingan akhir dan unggah YouTube `MBOYZ - ARAHIN - Hackvidia 11.0` |
| 6 | **Surat Pernyataan Orisinalitas Bermaterai** | Template resmi `https://s.hmif.dev/TemplateOrisinalitasHackvidia11.0` | **Menunggu tanda tangan basah Ketua Tim di atas materai** & tanda tangan anggota |

---

## 4. Agenda Selanjutnya

1. Memasukkan **Nama Tim resmi**, nama anggota, dan nama perguruan tinggi pada `NamaTim_LeanCanvas.html` dan `NamaTim_Proposal.html`, lalu mengekspor ulang dengan nama file `<Nama Tim>_LeanCanvas.pdf` dan `<Nama Tim>_Proposal.pdf`.
2. Merekam video penjelasan maksimal 5 menit mengikuti `VIDEO_SCRIPT_AND_CHECKLIST.md` serta melengkapi `<Nama Tim>_SuratOrisinalitas.pdf`.
3. Pasca-finalisasi proposal: memulai riset arsitektur pembungkus **Aplikasi Mobile Native** sambil mematuhi aturan bersih tanpa kode pra-sesi untuk repositori Hacking Day Final 29 hingga 31 Januari 2027.
4. **Status Eksperimen R&D Terisolasi Tahap 1 dan Tahap 1.5 Selesai Teruji serta Dipublikasikan ke Branch `Feat/FloorPlan`:** Seluruh fitur Tahap 1 Modul Generate Denah serta penyempurnaan Tahap 1.5 yaitu **High-Fidelity Mobile-First ARAHIN Floorplan & Camera Studio** telah selesai dibangun, dibuat portabel lintas perangkat tanpa path lokal absolut, diuji penuh, dan diserahkan ke branch terisolasi `Feat/FloorPlan` lengkap dengan panduan serah terima pada `_rnd_sandbox/HANDOFF_PROMPT.md` sambil menjaga branch `main` tetap bersih khusus dokumen Preliminary Stage. Backend Docker `arahin_rnd_backend` dan `arahin_rnd_postgres` pada port `8088` lulus seluruh **13 dari 13 pengujian unit serta integrasi** dan telah teruji langsung memanggil **Gemini Developer API** memakai model bawaan `gemini-3.5-flash` dengan rantai cadangan otomatis ke `gemini-3.1-flash-lite` serta `gemini-3.5-flash-lite` untuk kunci Google AI Studio berawalan `AQ.` maupun `AIza` tanpa perlu IAM Google Cloud. Mencakup endpoint `camera-scan` penggabungan multi-ruang via pintu bersama, `camera-reconstruct` sapuan kamera 360 derajat, `door-sign-ocr` pembacaan plang pintu ruangan, serta adapter hook opsional `DepthAnythingVggtWebhookAdapter` untuk Komputer Lab tanpa memakai dataset maupun bobot non-komersial CC-BY-NC-4.0. Frontend Next.js memakai rewrite satu origin `/api/v1/:path*`, skrip HTTPS lokal `dev:https` untuk akses kamera dan sensor HP, serta desain visual selaras penuh dengan `docs/assets/ui-hifi/` yang terverifikasi bebas overflow horizontal dan lolos ukuran sentuh mobile pada layar 360 piksel maupun desktop 1280 piksel. Langkah berikutnya untuk rekan tim pada branch `Feat/FloorPlan` adalah memulai **Tahap 2 yaitu Modul Augmented Reality Pengunjung dan Mesin Navigasi Rute `A*`**.
