# ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan

**ARAHIN** adalah sistem navigasi ruang dalam berbasis **Mobile-First Website** yang dikembangkan untuk kompetisi **Hackvidia Arkavidia 11.0 HMIF ITB** pada subtema **AI for Inclusive Access**. Pengunjung cukup membuka satu tautan peramban ponsel tanpa menginstal aplikasi untuk menemukan ruangan, layanan, atau gerai spesifik hingga tiba di depan pintu tujuan.

---

## 1. Masalah Utama

Sinyal GPS melemah hingga 61 dB saat menembus beton dan tidak menyediakan informasi lantai [Kim dkk. 2022], sementara layanan peta indoor global belum menjangkau gedung lokal di Indonesia. Akibatnya:

- Pengunjung baru di mal Indonesia membutuhkan waktu rata-rata 8 hingga 12 menit lebih lama untuk menemukan tujuan [Sampul dkk. 2025].
- Sebanyak 61,1 persen penyandang disabilitas non-kasat mata mengalami stres ruang dan 58,3 persen mengalami kecemasan situasional akibat ketiadaan penunjuk arah [Harahap dkk. 2026], mendorong standar wayfinding rumah sakit Kemenkes RI Nomor HK.02.02/D/476/2026.
- Perbedaan visibilitas menjelaskan 38,4 persen variasi sewa ritel indoor Jakarta [Gamal dan Romadhon 2023], sementara solusi pemetaan asing berbiaya 165 hingga 200 dolar AS per lokasi per bulan.

---

## 2. Solusi Inti ARAHIN

1. **Akses Instan Satu Tautan Tanpa Instalasi:** Pengelola mengirim tautan ruangan lewat WhatsApp atau kode QR lobi; panduan langsung terbuka di peramban Android maupun iOS dan paket peta tersimpan ke cache luring.
2. **Digitasi Denah Berbantuan Computer Vision dan Peta 2D/3D Sederhana:** Foto denah lantai diekstrak oleh Multimodal Vision API menjadi draf ruang, bukaan pintu, lift, dan tangga untuk diverifikasi cepat pengelola, lalu dirender sebagai peta 2D dan ekstrusi dinding 3D ringan via `MapLibre GL JS`.
3. **Voice AI Terikat Direktori Ruang:** Pengunjung mengucapkan tujuan atau kebutuhan aksesibilitas seperti rute ramah lift tanpa tangga dalam bahasa Indonesia; AI memetakan maksud ke kode ruang resmi terdaftar.
4. **Panduan Kamera AR Layar Terbelah Angkat-Tunduk dan Konfirmasi Tiba:** Ponsel tegak menampilkan panah arah kamera dan peta mini; ponsel tunduk otomatis memperluas peta penuh agar hemat baterai dan mencegah lengan pegal [Hidayati dkk. 2026]. Pindah lantai dilakukan lewat satu ketukan di depan lift hingga layar konfirmasi tiba di tujuan.
5. **Portal Pengelola dan Fitur Pendukung Keselamatan:** Dilengkapi generator tautan lokasi, ringkasan anonim tujuan paling dicari sesuai UU PDP 2022, serta tombol cepat mode jalur keluar tangga darurat bebas lift.

---

## 3. Desain High-Fidelity Mobile-First Website

![Tampilan Layar Kamera AR, Peta Otomatis, dan Mode Jalur Darurat ARAHIN](docs/assets/arahin-tampilan-layar-ar.png)

![Galeri 8 Desain Antarmuka High-Fidelity Mobile-First Website ARAHIN](docs/assets/ui-hifi/arahin-galeri-8-layar.png)

| No | Layar Mobile-First Website | Tautan Gambar |
| :-: | :--- | :--- |
| 1 | Akses Tautan Lokasi Tanpa Instalasi & Kunci Titik Awal | [01-buka-tautan-lokasi.png](docs/assets/ui-hifi/01-buka-tautan-lokasi.png) |
| 2 | Pencarian Tujuan & Filter Aksesibilitas via Voice AI | [02-tanya-tujuan-voice-ai.png](docs/assets/ui-hifi/02-tanya-tujuan-voice-ai.png) |
| 3 | Pratinjau Rute A* pada Peta Spasial 2D dan Dinding 3D Sederhana | [03-peta-rute-spasial.png](docs/assets/ui-hifi/03-peta-rute-spasial.png) |
| 4 | Layar Terbelah Panduan Arah Kamera AR & Peta Mini | [04-panduan-arah-kamera.png](docs/assets/ui-hifi/04-panduan-arah-kamera.png) |
| 5 | Mode Peta Penuh Hemat Daya & Konfirmasi Pindah Lantai | [05-mode-peta-pindah-lantai.png](docs/assets/ui-hifi/05-mode-peta-pindah-lantai.png) |
| 6 | Konfirmasi Tiba di Depan Lokasi Tujuan | [06-konfirmasi-tiba-tujuan.png](docs/assets/ui-hifi/06-konfirmasi-tiba-tujuan.png) |
| 7 | Portal Pengelola: Vision AI Denah, Tautan Ruang, & Analitik Anonim | [07-portal-denah-dan-analitik.png](docs/assets/ui-hifi/07-portal-denah-dan-analitik.png) |
| 8 | Mode Pendukung Akses Cepat Jalur Keluar Darurat | [08-mode-pendukung-jalur-keluar.png](docs/assets/ui-hifi/08-mode-pendukung-jalur-keluar.png) |

---

## 4. Arsitektur Hibrida, Alur Kerja, dan Tech Stack

![Cara Kerja Pengelola Lokasi dan Pengunjung pada ARAHIN](docs/assets/arahin-alur-dua-sisi.png)

![Bagaimana Vision AI, Voice AI, dan Peta Spasial ARAHIN Bekerja di Dalam Ruangan](docs/assets/arahin-arsitektur-sistem.png)

```mermaid
flowchart LR
    subgraph Pengelola["1. Penyiapan Peta"]
        M1["Unggah Denah"] --> M2["Vision AI Ekstrak Ruang"]
        M2 --> M3["Cek Admin & Bagikan Link"]
    end

    subgraph Pengunjung["2. Panduan Pengunjung"]
        U1["Buka Link di Browser"] --> U2["Voice AI Cari Ruang"]
        U2 --> U3["Rute A* Luring"]
        U3 --> U4["Peta 2D/3D & Kamera AR"]
        U4 --> U5["Tiba di Tujuan"]
    end

    M3 --> U1
```

- **Frontend & PWA:** Next.js / React, Tailwind CSS, Service Worker, `IndexedDB` untuk cache peta luring.
- **Peta Spasial 2D/3D:** `MapLibre GL JS` properti `fill-extrusion` berlisensi terbuka BSD.
- **Kamera & Orientasi Web:** `WebXR` pada Chrome Android pendukung ditambah fallback `getUserMedia` dan `DeviceOrientationEvent` lintas Android serta iOS.
- **AI Pihak Ketiga:** Google Gemini 2.5 Flash API atau Alibaba Qwen DashScope untuk digitasi denah Vision AI dan pemahaman suara Voice AI; algoritma rute tetap dijalankan lokal oleh `A*` agar bebas halusinasi.
- **Roadmap Pasca-Proposal:** Pengembangan pembungkus **Aplikasi Mobile Native** dijadwalkan setelah finalisasi proposal bagi fasilitas yang memerlukan pelacakan langkah perangkat keras di latar belakang.

---

## 5. Ringkasan Berkas Submisi dan Dokumentasi Repositori

| Dokumen / Berkas | Isi Utama |
| :--- | :--- |
| [NamaTim_LeanCanvas.pdf](docs/deliverables/NamaTim_LeanCanvas.pdf) & [LEAN_CANVAS.md](docs/deliverables/LEAN_CANVAS.md) | Lean Canvas resmi 9 blok Ash Maurya tepat 1 halaman beserta sumber edit HTML |
| [NamaTim_Proposal.pdf](docs/deliverables/NamaTim_Proposal.pdf) & [PROPOSAL_HACKVIDIA.md](docs/deliverables/PROPOSAL_HACKVIDIA.md) | Proposal resmi Hackvidia format A4 Times New Roman 12pt spasi 1.5 margin 1 inci lengkap lampiran wireframe |
| [WIREFRAME_LOW_FI.md](docs/deliverables/WIREFRAME_LOW_FI.md) | Sketsa *wireframe low-fidelity* hitam-putih khusus lampiran Proposal dan materi video |
| [VIDEO_SCRIPT_AND_CHECKLIST.md](docs/deliverables/VIDEO_SCRIPT_AND_CHECKLIST.md) | Panduan naskah video YouTube Unlisted 4,5 menit dan daftar periksa pengumpulan |
| [PROJECT_CONCEPT.md](docs/PROJECT_CONCEPT.md) | Konsep produk lengkap ARAHIN beserta sitasi ilmiah inti |
| [HACKVIDIA_GUIDEBOOK.md](docs/HACKVIDIA_GUIDEBOOK.md) | Konversi utuh 17 halaman Guidebook Hackvidia Arkavidia 11.0 beserta tautan resmi dan analisis |
| [AGENTS.md](AGENTS.md) & [CLAUDE.md](CLAUDE.md) | Protokol konteks otomatis lintas percakapan untuk Google Antigravity dan Claude Code |
| [MEMORY.md](docs/MEMORY.md) & [HISTORY.md](docs/HISTORY.md) | Status terkini proyek, peta direktori aktif, dan log perubahan kronologis tim |
| [01-riset-lapangan-navigasi-indoor.md](docs/riset-masalah/01-riset-lapangan-navigasi-indoor.md) | Basis riset lapangan navigasi indoor Indonesia 2022 hingga 2026 dengan 46 rujukan ber-DOI |
| [02-kelayakan-3-sensor-android.md](docs/riset-masalah/02-kelayakan-3-sensor-android.md) & [03-evaluasi-peta-2d-ar-slam-dan-techstack.md](docs/riset-masalah/03-evaluasi-peta-2d-ar-slam-dan-techstack.md) | Data empiris pasar perangkat keras ponsel Indonesia dan referensi evaluasi teknis arsip |
