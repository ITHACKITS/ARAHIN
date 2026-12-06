# Project Living Memory: ARAHIN untuk Hackvidia Arkavidia 11.0

> **Terakhir Diperbarui:** 2026-12-06 20:31 WIB
> **Fungsi Dokumen:** Menyimpan status aktif proyek, struktur berkas dan folder, keputusan produk yang sudah terkunci, serta agenda terbuka bagi seluruh anggota tim maupun AI Agent **Google Antigravity** dan **Claude Code**.
> **Aturan Wajib:** Setiap penambahan, perubahan, pemindahan, atau penghapusan file maupun kesepakatan keputusan baru wajib memperbarui berkas ini sekaligus menambahkan log kronologis pada [HISTORY.md](HISTORY.md).

---

## 1. Profil dan Keputusan Terkunci Proyek

| Atribut | Status Terkunci Saat Ini |
| :--- | :--- |
| **Nama & Judul Resmi Terpilih** | **ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan** |
| **Identitas Tim & Institusi** | **Tim MBOYZ** · **Institut Teknologi Sepuluh Nopember** — M. Hikari Reiziq R sebagai Ketua Tim, bersama anggota Ahmad Syauqi Reza, Arya Bisma Putra Refman, dan Aditya Reza Daffansyah, Program Studi S1 Teknologi Informasi ITS. |
| **Target Kompetisi & Subtema** | **Hackvidia Arkavidia 11.0 HMIF ITB**, Subtema **AI for Inclusive Access** |
| **Fokus Utama Sistem** | Membantu mengarahkan pengunjung di dalam ruangan hingga tiba di lokasi tujuan dengan mudah dan jujur tanpa overclaim; rute jalur keluar darurat berfungsi sebagai modul pendukung keselamatan. |
| **Platform Utama Tahap Sekarang** | **Mobile-First Website / Progressive Web App Terpadu** agar tamu dapat membuka tautan lokasi tanpa instalasi dan seluruh fitur realistis dibangun dari nol dalam 24 jam Hacking Day. |
| **Arsitektur Lintas OS & AI Terkunci** | Vision AI skala koordinat 0 hingga 1000 berformat JSON ketat `bbox`, `centroid`, `label`, `type`, dan `edges` di bawah Rp3.000 per lantai sekali ekstrak plus kalibrasi 1 garis skala meter dan validator topologi graf otomatis dengan verifikasi admin HITL; Voice AI lintas OS memakai `MediaRecorder` berdeteksi format otomatis termasuk `audio/mp4` iOS Safari ke Gemini Flash seri 3.x Multimodal Audio dengan batas tunggu 4 detik dan biaya sekitar Rp15 per kueri via API berbayar nirsimpan selaras Pasal 56 UU PDP terikat skema JSON `room_id`, `avoid_stairs`, `status`, `fallback_ids`, dan `reply_text`, plus sintesis suara lokal `speechSynthesis` serta jalur migrasi model *self-hosted* domestik; paket gedung 5 lantai GeoJSON 150 hingga 400 KB atau 30 hingga 80 KB per lantai di `IndexedDB`; algoritma rute `A*` deterministik luring; siaran darurat memakai WebSocket atau Server-Sent Events sesi tab aktif plus tombol darurat luring; izin orientasi iOS lewat `DeviceOrientationEvent.requestPermission`; dukungan label `ARIA live region` pembaca layar. |
| **Model Bisnis Terkunci** | Gratis 100 persen bagi pengunjung termasuk pasien, tamu baru, penyandang disabilitas tak kasatmata, dan kurir pesan-antar; **Paket Starter Rp499.000 per lokasi per bulan** hingga 5 lantai mencakup Voice AI kuota dasar 1.000 kueri setara Rp15.000 dengan biaya variabel Rp95.000 termasuk cadangan monitoring Rp20.000 dan margin kotor 81,0 persen; **Paket Pro Rp1.490.000 per lokasi per bulan** hingga 15 lantai mencakup Voice AI kustom 3.000 kueri setara Rp45.000 dan Dashboard Analitik Anonim dengan biaya variabel Rp220.000 termasuk cloud terkelola dan pemantauan Pro serta margin kotor 85,2 persen; **Paket Event Rp1.500.000 per acara** 3 hingga 7 hari plus opsi penyiapan awal Rp1.000.000; hemat 44 hingga 84 persen dibanding Mappedin Pro; BEP operasional 4 hingga 5 lokasi Pro atau 10 hingga 15 Starter serta uji stres Rp8 juta pada 7 Pro atau 20 Starter; GTM 3 tahap uji coba mandiri 1 lantai gratis, Paket Event, dan viral tautan WhatsApp; target *churn* bulanan di bawah 1,3 persen atau retensi tahunan minimal 85 persen. |
| **Jadwal Aplikasi Mobile Native** | **Dijadwalkan pascakompetisi** sebagai pengembangan lanjutan bagi fasilitas yang membutuhkan pelacakan langkah perangkat keras latar belakang agar bebas risiko salah paham terhadap larangan pra-kode Hacking Day; fitur pindai papan ruang otomatis ditetapkan konsisten sebagai opsi pasca-MVP. |
| **Tahap Lomba & Tenggat** | **Preliminary Stage**, batas mutlak pengumpulan berkas **6 Desember 2026 pukul 23.59 WIB**. |
| **Repositori GitHub & Agent** | `https://github.com/ITHACKITS/ARAHIN.git` pada branch `main` yang terpisah bersih dari repo aplikasi mobile lama, digunakan kolaboratif lewat **Google Antigravity** dan **Claude Code**. |
| **Gaya Penulisan & Git Tim** | Objektif, anti-overclaim, *to the point*, tanpa simbol em dash, en dash, tanda kutip ganda maupun tunggal, tanda kurung pada teks prosa, simbol bagian, serta tanda dolar; commit Git wajib memakai Conventional Commits tanpa atribusi AI. |

---

## 2. Peta Struktur Direktori dan Berkas Aktif Saat Ini

```text
ARAHIN/
├── .gitignore                                          # Mengecualikan cache Python, arsip zip, handoff internal, dan berkas sementara
├── AGENTS.md                                           # Aturan & konteks otomatis lintas-agent untuk Antigravity
├── CLAUDE.md                                           # Entrypoint konteks otomatis khusus pengguna Claude Code
├── README.md                                           # Halaman depan proyek ARAHIN beserta 8 desain High-Fidelity
└── docs/
    ├── Guidebook Hackvidia Arkavidia 11.0.pdf          # Guidebook resmi Hackvidia 11.0 dalam PDF asli
    ├── HACKVIDIA_GUIDEBOOK.md                          # Konversi lengkap 17 halaman Guidebook beserta analisis
    ├── MEMORY.md                                       # Rekaman status terkini, peta direktori, & keputusan terkunci
    ├── HISTORY.md                                      # Log kronologis perubahan file, folder, & keputusan tim
    ├── PROJECT_CONCEPT.md                              # Konsep lengkap ARAHIN terbaru bergaya to the point
    ├── brand/                                          # Brand Guideline v0.1: logo Tumpuk, warna, tipografi, 14 simbol wayfinding
    │   ├── logo/                                       # Logo final Tumpuk: utama, terang, mono, lockup, app icon, wordmark, & arsip/
    │   ├── simbol/                                     # 14 simbol aset wayfinding SVG, pelat persegi rata
    │   └── fonts/                                      # Hubot Sans, Plus Jakarta Sans, Atkinson Hyperlegible Mono, lisensi SIL OFL 1.1
    ├── assets/
    │   ├── fonts/                                      # 3 font SIL OFL 1.1 resmi GSM (Hubot Sans, Plus Jakarta Sans, Atkinson Hyperlegible Mono)
    │   ├── gsm/                                        # Aset vektor resmi GSM ARKAVVV.zip (Logo Tumpuk, 11 ikon pelat miring, vignette, & bands 300 DPI)
    │   │   ├── bands/                                  # Master band 300 DPI (cover-bg.png 3D Diorama, header-band*.png, footer-band.png)
    │   │   └── icons/                                  # Ikon pelat miring Simbol Aset resmi GSM
    │   ├── logos/                                      # Emblem resmi transparan Hackvidia 11.0 & Logo ITS
    │   │   ├── logo-hackvidia-crane.png
    │   │   ├── logo-hmif-itb.png
    │   │   ├── logo-itb.png
    │   │   └── logo-its.png
    │   ├── team/                                       # Foto potret 4:5 tersinkronisasi 4 anggota Tim MBOYZ (ITS)
    │   │   ├── hikari.jpg
    │   │   ├── reza.jpg
    │   │   ├── arya.jpg
    │   │   └── aditya.jpg
    │   ├── ui-hifi/                                    # 8 layar High-Fidelity Mobile-First Web ARAHIN plus galeri
    │   │   ├── arahin-galeri-8-layar.png
    │   │   └── 01-buka-tautan-lokasi.png ... 08-mode-pendukung-jalur-keluar.png
    │   ├── wireframes/                                 # Sketsa Wireframe Low-Fidelity hitam-putih khusus Proposal
    │   │   ├── wireframe-01-alur-pengunjung.png
    │   │   └── wireframe-02-pengelola-dan-darurat.png
    │   └── arahin-*.png                                # 3 infografis ringkas ARAHIN: alur dua sisi, arsitektur, & layar AR
    ├── deliverables/                                   # Paket lengkap berkas submisi Preliminary Stage Hackvidia
    │   ├── build_cover_diorama.py                      # Generator Sampul v8 Final: Kertas 4-Arc 3D + Balon Udara 3D & Burung Origami + Awan Kertas 3D Bertingkat Asimetris hingga Bawah + Potret Bulat Tim + Kapsul Pill Kertas Logo
    │   ├── build_gsm_bands.py                          # Generator 300 DPI Header, Footer, & integrasi Cover resmi GSM berbasis arsitektur Proposal Overseas
    │   ├── build_gsm_wireframes.py                     # Generator Wireframe Low-Fidelity 300 DPI berbingkai ponsel tema Cover/Header/Footer/GSM ARAHIN
    │   ├── generate_gsm_art.py                         # Generator vektor SVG Logo Tumpuk, 11 ikon pelat miring, & 4 vignette Lean Canvas
    │   ├── build_deliverables.py                       # Skrip build 3-pass Playwright Windows + pypdf + audit PyMuPDF otomatis
    │   ├── templates/
    │   │   ├── cover.html                              # Template sampul full-bleed 3D Diorama GSM + tipografi live selektabel + medali tim
    │   │   └── appendix.html                           # Template 2 halaman penuh Lampiran Wireframe L-1 dan L-2
    │   ├── LEAN_CANVAS.md                              # Naskah 9 blok Lean Canvas tersinkronisasi QA
    │   ├── NamaTim_LeanCanvas.html                     # Sumber HTML cetak 1 halaman selaras GSM ARKAVVV.zip (tanpa placeholder)
    │   ├── MBOYZ_LeanCanvas.pdf                        # PDF Lean Canvas resmi siap kumpul tepat 1 halaman A4 Landscape
    │   ├── WIREFRAME_LOW_FI.md                         # Dokumentasi 8 layar Wireframe Low-Fidelity
    │   ├── PROPOSAL_HACKVIDIA.md                       # Naskah lengkap 7 bab Proposal Juara terkalibrasi QA 10 halaman
    │   ├── NamaTim_Proposal.html                       # Sumber HTML cetak body 10 halaman Times New Roman 12pt spasi 1.5 asli berpalet GSM (tanpa placeholder)
    │   ├── MBOYZ_Proposal.pdf                          # PDF Proposal resmi siap kumpul 13 hal (1 Cover 4-Arc 3D + Foto Asli + 10 Teks Inti + Header/Footer 3D Paper-Cut + 2 Lampiran L-1/L-2)
    │   └── VIDEO_SCRIPT_AND_CHECKLIST.md               # Naskah video 4,5 menit & daftar periksa unggah tersinkronisasi
    └── riset-masalah/                                  # Basis bukti ilmiah ber-DOI & data perangkat Indonesia
        ├── 01-riset-lapangan-navigasi-indoor.md
        ├── 02-kelayakan-3-sensor-android.md            # Diambil data pasar & kelayakan perangkat saja
        ├── 03-evaluasi-peta-2d-ar-slam-dan-techstack.md
        └── 04-transkrip-pravalidasi-wawancara.md       # Arsip transkrip verbatim 2 wawancara primer 6 Des 2026 plus audit anti-overclaim
```

### Filter Konteks Wajib
- Folder materi kuliah lama sudah dihapus; abaikan seluruh penyebutan aturan mata kuliah atau syarat wajib 3 sensor kuliah apabila masih terbaca pada berkas arsip di `docs/riset-masalah/`.

---

## 3. Status Deliverables Preliminary Stage sebelum 6 Desember 2026 Pukul 23.59 WIB

| No | Deliverable Wajib | Lokasi Berkas | Status Saat Ini |
| :-: | :--- | :--- | :--- |
| 1 | **Lean Canvas 1 Halaman PDF** | `docs/deliverables/MBOYZ_LeanCanvas.pdf` & `NamaTim_LeanCanvas.html` | **Siap Kumpul v60, bebas placeholder, ukuran `330.756` byte** : selaras GSM resmi `ARKAVVV.zip` tepat 1 halaman A4 Landscape `297,01 x 209,89 mm` bertajuk `Tim: MBOYZ · ITS`, diksi natural (`melaporkan ketiadaan rambu`, `sebagian besar ponsel`, `ekstraksi awal <Rp3 ribu`), `228 m²`, target metrik `>=80%` tiba, akurasi `room_id >=92%`, retensi tahunan `>=85%` atau *churn* bulanan `<1,3%`, segmen `kurir pesan-antar`, estimasi `~Rp15/kueri`, serta footer mencakup `APPBI/PDDikti/BPS`, `Capterra/G2 Mappedin 2026`, dan `Pra-validasi wawancara 6 Des 2026`. |
| 2 | **Proposal Maksimal 10 Halaman Teks PDF** | `docs/deliverables/MBOYZ_Proposal.pdf`, `NamaTim_Proposal.html`, `templates/{cover,appendix}.html`, `build_cover_diorama.py`, `build_gsm_bands.py`, `build_deliverables.py` | **Siap Kumpul v60 Final, lulus QA independen `business-ops-manager` dengan skor `95,0 / 100,0`, ukuran `15.599.882` byte** : tepat 13 halaman mencakup 1 Cover Final berlogo ITS, 4 busur bangunan 3D bersih tanpa air terjun, dan keranjang balon anyaman rotan 3D; 10 halaman teks inti `1..10` seimbang berhenti aman di `240,61 mm` dengan sisa ruang `30,99 mm`, warna teks hitam murni `#000000` kecuali `67` tautan biru `#1D4ED8`, `32` bookmark, serta teks putih header tabel gelap `#0F294A`, hierarki **Bab `14pt`**, **Subbab `13pt`**, **Isi Prosa dan Daftar Pustaka `12pt` spasi `1,5` asli**, **tabel `9pt`**, `0` LiberationSerif, margin `25,4 mm`; memuat pra-validasi wawancara lapangan nyata 6 Desember 2026 anti-overclaim, diksi natural bebas frasa terjemahan kaku dengan penyeragaman istilah Inggris familier bercetak miring (`cache`, `field bbox`, `zero-data-retention`, `switching cost`, `timeout`, `screen reader`, `pretrained`, `non-visible disabilities`), pertahanan kompetitif 3 lapis, kontrak JSON ketat Pilar 1 dan 2, biaya token transparan, GTM 3 tahap, target *churn* `<1,3%/bulan` atau retensi tahunan `>=85%`, uji stres BEP Rp8 juta, risiko `R06` *vendor lock-in*, **SDGs target 10.2 dan 11.7**, urutan IEEE naik `[1]..[19]`, serta **seluruh 19 entri Daftar Pustaka memakai daftar penulis penuh tanpa `dkk.`, singkatan jurnal baku IEEE, judul asli CrossRef, dan `padding-left: 26pt`**. Catatan: arsip Markdown `PROPOSAL_HACKVIDIA.md` dan `LEAN_CANVAS.md` adalah draf awal; master submisi adalah berkas HTML dan PDF terverifikasi. |
| 3 | **Wireframe Low-Fidelity** | `docs/assets/wireframes/` & tersemat penuh di Lampiran `L-1` dan `L-2` Proposal | **Selesai v58, diperbarui `ui-designer`, lulus QA independen `business-ops-manager` dengan `exact_pixel_match=True` dan `max_rgba_diff=0` pada p12 dan p13** : 2 lembar mockup `2960 x 1520` px berbingkai logam iPhone 3D, font lokal **Google Sans**, satu sistem desain editorial ARAHIN seragam, pita rute solid ber-chevron arah, pita lantai perspektif 3D hijau Layar 6 seragam Layar 4 atas, sinkronisasi spasial Lantai 4 penuh, matematika jarak dan analitik `154 Sesi` tepat, serta **badge Layar 8 diperbarui dari `Bebas Asap` menjadi `Jalur Tangga`** demi kepatuhan anti-overclaim tanpa sensor asap IoT. Lampiran `appendix.html` telah diseragamkan cetak miring istilah asing dan memperbaiki frasa `wireframe low-fidelity`. |
| 4 | **8 Desain High-Fidelity Mobile-First Web** | `docs/assets/ui-hifi/` & tersemat di `README.md` + `PROJECT_CONCEPT.md` | **Selesai** 8 layar plus 1 gambar galeri |
| 5 | **Video Penjelasan YouTube Unlisted Maks. 5 Menit** | Panduan di `docs/deliverables/VIDEO_SCRIPT_AND_CHECKLIST.md` | **Naskah selesai dan tersinkronisasi**; menunggu perekaman & unggah YouTube oleh tim |
| 6 | **Surat Pernyataan Orisinalitas Bermaterai** | Template resmi `https://s.hmif.dev/TemplateOrisinalitasHackvidia11.0` | **Menunggu unduh template resmi, tanda tangan basah Ketua Tim di atas materai fisik Rp10.000**, & tanda tangan anggota |

---

### Brand Guideline v0.1
- Palet utama: Biru Lorong `#22468C`, Bata `#D2532B`, Kunyit `#F0B232`, Kertas `#F4EDE0`, dengan Daun `#276B3B` khusus jalur darurat.
- Font: Hubot Sans Black untuk judul, Hubot Sans Condensed Black untuk wordmark, Plus Jakarta Sans untuk isi, Atkinson Hyperlegible Mono untuk kode ruang dan angka, seluruhnya berlisensi SIL OFL 1.1 di `docs/brand/fonts/`.
- **Logo final: Tumpuk** di `docs/brand/logo/arahin-logo.svg` beserta versi terang, mono, lockup, dan app icon; opsi lama diarsipkan di `docs/brand/logo/arsip/`.

---

## 4. Agenda Mendesak Sebelum Pengumpulan (6 Desember 2026 Pukul 23.59 WIB)

1. Memeriksa tautan resmi `https://s.hmif.dev/DokumenPendukungArkavidia11.0` untuk memastikan tidak ada template kop khusus panitia.
2. Melakukan tinjauan visual akhir atas `MBOYZ_Proposal.pdf` (13 halaman) dan `MBOYZ_LeanCanvas.pdf` (1 halaman) yang sudah bebas placeholder dan siap unggah.
3. Merekam video penjelasan maksimal 5 menit mengikuti `VIDEO_SCRIPT_AND_CHECKLIST.md` (judul YouTube Unlisted `MBOYZ - ARAHIN - Hackvidia 11.0`) serta menandatangani `MBOYZ_SuratOrisinalitas.pdf` secara basah di atas materai fisik.
4. Pascakompetisi: memulai pengembangan pembungkus **Aplikasi Mobile Native** sambil mematuhi aturan bersih tanpa kode pra-sesi untuk repositori Hacking Day Final 29 hingga 31 Januari 2027.

> Catatan 2026-12-06 v59: seluruh 11 dari 11 DOI pada Daftar Pustaka terverifikasi aktif `HTTP 200 OK` pada CrossRef API dan seluruh 19 rujukan kini memakai daftar penulis penuh tanpa `dkk.`, singkatan jurnal baku IEEE, serta judul asli verbatim. Dua wawancara primer nyata 6 Desember 2026 diarsipkan verbatim di `docs/riset-masalah/04-transkrip-pravalidasi-wawancara.md` dengan penandaan jujur pada segmen `[kurang jelas]`; validasi lanjutan 8 pengunjung tambahan dan 3 pengelola gedung dijadwalkan sebelum *Hacking Day*.
