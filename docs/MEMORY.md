# Project Living Memory: ARAHIN untuk Hackvidia Arkavidia 11.0

> **Terakhir Diperbarui:** 2026-12-06 WIB
> **Fungsi Dokumen:** Menyimpan status aktif proyek, struktur berkas dan folder, keputusan produk yang sudah terkunci, serta agenda terbuka bagi seluruh anggota tim maupun AI Agent **Google Antigravity** dan **Claude Code**.
> **Aturan Wajib:** Setiap penambahan, perubahan, pemindahan, atau penghapusan file maupun kesepakatan keputusan baru wajib memperbarui berkas ini sekaligus menambahkan log kronologis pada [HISTORY.md](HISTORY.md).

---

## 1. Profil dan Keputusan Terkunci Proyek

| Atribut | Status Terkunci Saat Ini |
| :--- | :--- |
| **Nama & Judul Resmi Terpilih** | **ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan** |
| **Target Kompetisi & Subtema** | **Hackvidia Arkavidia 11.0 HMIF ITB**, Subtema **AI for Inclusive Access** |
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
├── prototype/                                          # Paket PWA mandiri 8 layar dengan kamera AR live & peta 3D putar 360 derajat
│   ├── ARCHITECTURE_PLAN.md                            # Spesifikasi arsitektur kamera AR langsung, peta 3D putar, & deploy HTTPS
│   ├── index.html                                      # Kerangka ganda studio desktop 390x844 px, layar ponsel penuh 100dvh, & peluncur QR
│   ├── styles.css                                      # Token warna rata GSM v0.1, aturan responsif ponsel nyata, & kontrol sentuh minimal 44 px
│   ├── icons.js                                        # Lockup logo Tumpuk resmi dan 14 simbol wayfinding pelat miring
│   ├── spatial-map-3d.js                               # Mesin proyeksi peta lantai 3D putar 360 derajat, kemiringan, zoom, & geser
│   ├── ar-camera.js                                    # Modul kamera belakang getUserMedia, pita arah lantai 3D, & sensor kemiringan hemat daya
│   ├── app.js                                          # Logika interaktif 8 layar, generator kode QR standar ISO, & data simulasi tanpa backend
│   ├── manifest.webmanifest                            # Manifes PWA mandiri untuk pemasangan layar utama ponsel
│   ├── sw.js                                           # Service Worker penyimpan aset antarmuka luring di peramban
│   ├── vercel.json                                     # Konfigurasi header statis HTTPS serta izin kamera dan sensor orientasi
│   ├── server.js                                       # Peladen statis Node mandiri siap dihubungkan ke Cloudflared HTTPS tunnel
│   └── assets/                                         # Salinan mandiri ikon aplikasi serta enam berkas font berlisensi SIL OFL 1.1
└── docs/
    ├── Guidebook Hackvidia Arkavidia 11.0.pdf          # Guidebook resmi Hackvidia 11.0 dalam PDF asli
    ├── HACKVIDIA_GUIDEBOOK.md                          # Konversi lengkap 17 halaman Guidebook beserta analisis
    ├── MEMORY.md                                       # Rekaman status terkini, peta direktori, & keputusan terkunci
    ├── HISTORY.md                                      # Log kronologis perubahan file, folder, & keputusan tim
    ├── PROJECT_CONCEPT.md                              # Konsep lengkap ARAHIN terbaru bergaya to the point
    ├── brand/                                          # Brand Guideline: logo Tumpuk, warna, tipografi, simbol
    │   ├── index.html                                  # Halaman guideline, buka di peramban
    │   ├── logo/                                       # Logo final Tumpuk: utama, terang, mono, lockup, app icon, wordmark; arsip/ berisi opsi lama
    │   ├── simbol/                                     # 14 simbol aset wayfinding SVG, pelat persegi rata
    │   └── fonts/                                      # Hubot Sans, Plus Jakarta Sans, Atkinson Hyperlegible Mono, lisensi OFL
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
| 1 | **Lean Canvas 1 Halaman PDF** | `docs/deliverables/NamaTim_LeanCanvas.pdf` & `.html` | **Selesai draf final 1 halaman**; versi desain final ada di Figma ARKAVVV frame BMC node 47:14 dengan isi Cost dan margin yang sudah dikoreksi, belum disamakan ke PDF dan proposal; tinggal isi `[Nama Tim]` resmi dan ubah nama berkas |
| 2 | **Proposal Maksimal 10 Halaman Teks PDF** | `docs/deliverables/NamaTim_Proposal.pdf` & `.html` | **Selesai draf final 8 halaman teks plus Sampul & Lampiran Wireframe**; tinggal isi nama tim/anggota |
| 3 | **Wireframe Low-Fidelity** | `docs/assets/wireframes/` & tersemat di Lampiran Proposal | **Selesai** 2 lembar kerangka hitam-putih mencakup 8 layar |
| 4 | **8 Desain High-Fidelity Mobile-First Web** | `docs/assets/ui-hifi/` & tersemat di `README.md` + `PROJECT_CONCEPT.md` | **Selesai** 8 layar plus 1 gambar galeri |
| 5 | **Video Penjelasan YouTube Unlisted Maks. 5 Menit** | Panduan di `docs/deliverables/VIDEO_SCRIPT_AND_CHECKLIST.md` & demo interaktif di `prototype/index.html` | **Naskah & prototipe interaktif 8 layar siap rekam**; menunggu perekaman & unggah YouTube oleh tim |
| 6 | **Surat Pernyataan Orisinalitas Bermaterai** | Template resmi `https://s.hmif.dev/TemplateOrisinalitasHackvidia11.0` | **Menunggu tanda tangan basah Ketua Tim di atas materai** & tanda tangan anggota |

---

### Brand Guideline v0.1
- Palet utama: Biru Lorong #22468C, Bata #D2532B, Kunyit #F0B232, Kertas #F4EDE0. Daun #276B3B khusus jalur darurat.
- Font: Hubot Sans Black untuk judul, Hubot Sans Condensed Black untuk wordmark, Plus Jakarta Sans untuk isi, Atkinson Hyperlegible Mono untuk kode ruang dan angka. Semua SIL OFL 1.1.
- **Logo final: Tumpuk** di `docs/brand/logo/arahin-logo.svg`, beserta versi terang, mono, lockup, dan app icon. Diputuskan tim pada 5 Desember 2026.
- Opsi logo lain sudah diarsipkan di `docs/brand/logo/arsip/` dan dihapus dari Figma.

## 4. Agenda Selanjutnya

1. Memasukkan **Nama Tim resmi**, nama anggota, dan nama perguruan tinggi pada `NamaTim_LeanCanvas.html` dan `NamaTim_Proposal.html`, lalu mengekspor ulang dengan nama file `<Nama Tim>_LeanCanvas.pdf` dan `<Nama Tim>_Proposal.pdf`.
2. Merekam video penjelasan maksimal 5 menit mengikuti `VIDEO_SCRIPT_AND_CHECKLIST.md` serta melengkapi `<Nama Tim>_SuratOrisinalitas.pdf`.
3. Pasca-finalisasi proposal: memulai riset arsitektur pembungkus **Aplikasi Mobile Native** sambil mematuhi aturan bersih tanpa kode pra-sesi untuk repositori Hacking Day Final 29 hingga 31 Januari 2027.
