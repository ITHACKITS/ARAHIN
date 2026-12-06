# ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan

**ARAHIN** adalah sistem navigasi ruang dalam berbasis **Mobile-First Website** yang memudahkan pengunjung menemukan ruangan, layanan, atau gerai spesifik melalui satu tautan peramban ponsel tanpa instalasi aplikasi dan tanpa perangkat keras tambahan di bangunan.

---

## 1. Latar Belakang dan Masalah Nyata

Layanan peta digital luar ruangan berhenti bekerja andal begitu pengunjung masuk ke bangunan bertingkat karena sinyal satelit GPS mengalami pelemahan masuk struktur beton hingga 61 dB serta tidak membaca ketinggian lantai [Kim dkk. 2022]. Di Indonesia, Google Indoor Live View belum menjangkau bangunan lokal, portal unggah denah mandiri Google Indoor Maps telah ditutup, dan Apple Maps Indoor mencatat nol bandara di Indonesia, padahal pengguna ponsel Indonesia terdiri atas 78,68 persen Android dan 21,28 persen iOS dengan mayoritas kelas terjangkau hingga menengah tanpa chip barometer pada 0 dari 13 seri terlaris [StatCounter 2026].

Dampak lapangan terverifikasi pada rentang 2022 hingga 2026 di Indonesia meliputi:

1. **Pemborosan waktu pencarian pengunjung baru:** Pengunjung pertama kali di mal Indonesia memerlukan waktu rata-rata 8 hingga 12 menit lebih lama dibandingkan pengunjung tetap untuk menemukan tujuan [Sampul dkk. 2025]. Masalah serupa terjadi pada gedung kampus bertingkat dan mal lintas kota Indonesia akibat persimpangan lorong dan penanda arah statis yang kurang terbaca [Putri dan Sardjono 2025; Suryawati dkk. 2023; Khairy dkk. 2023].
2. **Hambatan aksesibilitas dan beban fisik kelompok rentan:** Survei terhadap 49 warga Indonesia penyandang disabilitas non-kasat mata mencatat 61,1 persen menunjuk ketiadaan penunjuk arah sebagai pemicu stres ruang dan 58,3 persen mengalami kecemasan situasional [Harahap dkk. 2026], diperberat temuan Kampus ITB Ganesha bahwa rute penuh tangga menaikkan beban fisik berjalan terasa hingga 60 persen [Wibowo dkk. 2026], sejalan dengan terbitnya standar wayfinding rumah sakit Kemenkes RI Nomor HK.02.02/D/476/2026.
3. **Ketimpangan daya temu gerai dan biaya pemetaan tinggi:** Pengukuran pada 153 toko ritel dan 150 unit ritel permanen di Jakarta membuktikan perbedaan visibilitas menjelaskan 38,4 persen variasi sewa ruang [Gamal dan Romadhon 2023; Khairunnisa dan Gamal 2023]. Sementara itu, solusi global seperti Mappedin Pro berbiaya 165 hingga 200 dolar AS per lokasi per bulan, BLE membutuhkan 23 beacon hanya untuk 228 m2 [Riady dan Kusuma 2022], ARCore SLAM gagal di beberapa Android populer Indonesia [Irawan dan Yonathan 2026], dan 90,8 persen pengguna internet aktif memakai WhatsApp serta enggan memasang aplikasi khusus untuk sekali berkunjung [DataReportal 2026].

---

## 2. Deskripsi Solusi

**ARAHIN** berfokus pada satu tujuan inti yaitu **membantu mengarahkan pengunjung di dalam ruangan hingga tiba di lokasi tujuan dengan mudah**, melalui lima komponen utama:

- **Akses Instan Lewat Satu Tautan Tanpa Instalasi:** Pengelola atau panitia acara cukup mengirim tautan spesifik ruangan seperti `arahin.app/tower-sains/r-402` lewat WhatsApp atau kode QR lobi. Tamu langsung membuka panduan pada peramban Android maupun iOS, sementara paket denah GeoJSON berukuran 150 hingga 400 kilobita otomatis tersimpan pada cache luring `IndexedDB` peramban.
- **Digitasi Denah Berbantuan Computer Vision dan Peta Spasial 2D/3D Sederhana:** Pengelola mengunggah gambar denah lantai agar Multimodal Vision API mengekstrak draf koordinat skala 0 hingga 1000 berupa titik pusat atau kotak batas ruang, label, bukaan pintu, lift, tangga, dan daftar keterhubungan koridor untuk diverifikasi cepat secara *human-in-the-loop*. Dari satu data poligon 2D ringan tersebut, `MapLibre GL JS` merender peta datar 2D sekaligus ekstrusi dinding dan pintu 3D sederhana yang responsif berbasis vektor GeoJSON dengan mode 2D bawaan hemat sumber daya tanpa memerlukan *mesh* berat atau LiDAR.
- **Pencarian Tujuan dengan Voice AI Terikat Direktori:** Pengunjung menekan tombol mikrofon untuk merekam suara via `MediaRecorder` ke Gemini Flash seri 3.x Multimodal Audio dalam bahasa Indonesia seperti meminta ruang rapat terdekat atau rute ramah lift tanpa tangga. Model AI dibatasi ketat pada katalog `room_id` terdaftar agar tidak mengarang lokasi maupun rute, dengan pencarian teks lokal sebagai fallback luring penuh. Panduan audio diposisikan jujur sebagai alat bantu orientasi ruang dan bukan pengganti tongkat putih maupun ubin pemandu fisik untuk deteksi halangan lantai.
- **Panduan Kamera AR Layar Terbelah Angkat-Tunduk dan Konfirmasi Tiba:** Saat ponsel diangkat, paruh atas menampilkan umpan kamera peramban dengan panah arah menuju belokan serta peta mini di paruh bawah, dengan pemindaian papan ruang otomatis ditempatkan sebagai opsi pasca-MVP di luar jalur utama patokan manual. Ketika ponsel ditundukkan rata, kamera otomatis dijeda dan peta melebar penuh untuk menghemat daya dan mengurangi kelelahan lengan sebagaimana temuan uji ergonomi BINUS NASA-TLX 51,48 [Hidayati dkk. 2026]. Perpindahan lantai tanpa barometer diselesaikan melalui tombol satu ketukan **Sudah Tiba di Lantai Tujuan** di depan lift atau tangga sampai layar konfirmasi tiba di depan pintu sasaran, selaras kesimpulan literatur bahwa belum ada deteksi lantai otomatis bebas infrastruktur yang stabil [Ashraf dkk. 2024].
- **Portal Pengelola dan Fitur Pendukung Jalur Keluar Darurat:** Pengelola memperoleh generator tautan lokasi, ringkasan agregat anonim ruangan paling dicari yang patuh UU PDP Nomor 27 Tahun 2022, serta tombol pendukung mode jalur keluar darurat melalui WebSocket atau Server-Sent Events sesi tab aktif ditambah tombol darurat luring satu ketukan yang otomatis memblokir lift menuju tangga darurat terdekat [Syarlianti dkk. 2023; Dwijaksara dkk. 2025].

---

## 3. Desain Antarmuka High-Fidelity Mobile-First Website dan Sampul Proposal

![Sampul Hero Editorial Proposal ARAHIN](assets/cover-arahin-atrium.jpg)

![Tampilan Layar Kamera AR, Peta Otomatis, dan Mode Jalur Darurat ARAHIN](assets/arahin-tampilan-layar-ar.png)

![Galeri 8 Desain Antarmuka High-Fidelity Mobile-First Website ARAHIN](assets/ui-hifi/arahin-galeri-8-layar.png)

| Layar | Fokus Alur Pengguna | Berkas Visual |
| :-: | :--- | :--- |
| 1 | Akses tautan ruangan langsung di peramban ponsel tanpa instalasi dan pilih titik mulai | [01-buka-tautan-lokasi.png](assets/ui-hifi/01-buka-tautan-lokasi.png) |
| 2 | Pencarian tujuan dan filter rute ramah lift melalui Voice AI terikat direktori | [02-tanya-tujuan-voice-ai.png](assets/ui-hifi/02-tanya-tujuan-voice-ai.png) |
| 3 | Pratinjau rute `A*` di atas peta 2D dan ekstrusi dinding serta pintu 3D sederhana | [03-peta-rute-spasial.png](assets/ui-hifi/03-peta-rute-spasial.png) |
| 4 | Panduan arah kamera layar terbelah saat ponsel diangkat menghadap lorong | [04-panduan-arah-kamera.png](assets/ui-hifi/04-panduan-arah-kamera.png) |
| 5 | Transisi otomatis peta penuh hemat daya saat ponsel ditundukkan dan tombol pindah lantai | [05-mode-peta-pindah-lantai.png](assets/ui-hifi/05-mode-peta-pindah-lantai.png) |
| 6 | Layar konfirmasi tiba di depan pintu tujuan beserta info fasilitas sekitar | [06-konfirmasi-tiba-tujuan.png](assets/ui-hifi/06-konfirmasi-tiba-tujuan.png) |
| 7 | Portal pengelola untuk verifikasi denah Vision AI, tautan ruang, dan analitik anonim | [07-portal-denah-dan-analitik.png](assets/ui-hifi/07-portal-denah-dan-analitik.png) |
| 8 | Mode pendukung kontras tinggi rute tangga keluar darurat bebas lift | [08-mode-pendukung-jalur-keluar.png](assets/ui-hifi/08-mode-pendukung-jalur-keluar.png) |

---

## 4. Arsitektur Sistem, Alur Kerja, Peran AI, dan Tech Stack

![Cara Kerja Pengelola Lokasi dan Pengunjung pada ARAHIN](assets/arahin-alur-dua-sisi.png)

![Bagaimana Vision AI, Voice AI, dan Peta Spasial ARAHIN Bekerja di Dalam Ruangan](assets/arahin-arsitektur-sistem.png)

```mermaid
flowchart LR
    subgraph Pengelola["1. Penyiapan Peta Ruang"]
        M1["Unggah Denah"] --> M2["Vision AI Ekstrak Skala 0-1000"]
        M2 --> M3["Verifikasi Admin HITL & Tautan"]
    end

    subgraph Pengunjung["2. Panduan Pengunjung di Mobile Web"]
        U1["Buka Tautan Tanpa Instal"] --> U2["Voice AI MediaRecorder ke Gemini"]
        U2 --> U3["Algoritma Graf A* Luring"]
        U3 --> U4["Peta 2D/3D & Kamera AR Angkat-Tunduk"]
        U4 --> U5["Tiba di Pintu Tujuan"]
    end

    subgraph Pendukung["3. Modul Pendukung"]
        S1["Analitik Tujuan Anonim UU PDP"]
        S2["Mode Darurat WebSocket/SSE & Luring"]
    end

    M3 --> U1
    U3 -.-> S1
    S2 -.-> U3
```

### Batasan Jujur Peran AI dan Peramban Web
- **Tugas AI Esensial:** Multimodal Vision API mengekstrak draf awal koordinat skala 0 hingga 1000 ruang, pintu, lift, tangga, dan keterhubungan koridor dengan verifikasi pengelola, sedangkan Voice AI via `MediaRecorder` ke Gemini Audio memetakan ucapan manusia ke daftar `room_id` terdaftar beserta filter aksesibilitas.
- **Tugas Deterministik:** Perhitungan jalur terpendek dan pemblokiran lift pada mode darurat tetap dijalankan algoritma graf `A*` lokal agar bebas halusinasi dan tetap berjalan saat sinyal basemen melemah.
- **Keterbatasan Peramban yang Diakui Jujur:** Peramban web tidak menyediakan sensor penghitung langkah perangkat keras latar belakang saat layar terkunci seperti aplikasi native; izin sensor orientasi iOS Safari dipicu ramah lewat ketukan tombol *Aktifkan Kamera Arah* pada `DeviceOrientationEvent.requestPermission`, sementara siaran darurat memakai WebSocket atau SSE sesi aktif plus tombol luring karena iOS Safari menolak Web Push tanpa instalasi layar utama. Pengembangan pembungkus **Aplikasi Mobile Native** dijadwalkan pada tahap pasca-finalisasi proposal.

### Tech Stack Inti Mobile-First Website

| Lapisan Sistem | Teknologi Terpilih | Peran Teknis |
| :--- | :--- | :--- |
| Frontend dan Cache Luring | Next.js / React, Tailwind CSS, PWA Service Worker | Satu basis kode untuk pengelola dan pengunjung lintas Android serta iOS dengan cache `IndexedDB` |
| Peta Spasial 2D dan 3D | MapLibre GL JS properti `fill-extrusion` berlisensi BSD | Merender satu berkas GeoJSON ringan sebagai peta datar 2D sekaligus dinding dan pintu 3D sederhana yang responsif |
| Kamera AR dan Orientasi Web | WebXR pada Chrome Android pendukung plus fallback `getUserMedia` dan `DeviceOrientationEvent.requestPermission` | Menampilkan overlay panah arah kamera dan deteksi sudut kemiringan angkat-tunduk lintas Android dan iOS |
| AI Pihak Ketiga | Google Gemini Flash seri 3.x Multimodal Vision dan Audio API atau Alibaba Qwen DashScope plus `MediaRecorder` | Ekstraksi draf gambar denah skala 0 hingga 1000 serta pemahaman maksud suara berbahasa Indonesia lintas OS |
| Mesin Rute dan Backend | Algoritma `A*` TypeScript, Supabase PostgreSQL, WebSocket atau Server-Sent Events | Pencarian rute luring, manajemen tautan spesifik ruangan, analitik agregat UU PDP, dan siaran darurat sesi aktif |

---

## 5. Model Bisnis, Dampak, dan Kepatuhan Data

- **Model Bisnis B2B2C SaaS:** Gratis 100 persen bagi pengunjung akhir; berbayar bagi pengelola fasilitas yaitu **Paket Starter Rp499.000 per lokasi per bulan** hingga 5 lantai mencakup Voice AI kuota dasar hingga 1.000 sesi per bulan, **Paket Pro Rp1.490.000 per lokasi per bulan** hingga 15 lantai mencakup Voice AI kustom hingga 3.000 sesi per bulan dan dashboard analitik tujuan anonim, serta **Paket Event Rp1.500.000 per acara 3 hingga 7 hari** plus opsi setup awal Rp1.000.000. Harga ini **44 hingga 84 persen lebih hemat tergantung paket** dibandingkan Mappedin Pro seharga 165 hingga 200 dolar AS per lokasi per bulan dengan biaya variabel Rp95.000 termasuk cadangan monitoring Rp20.000 hingga Rp220.000 per bulan, estimasi **margin kotor 81,0 hingga 85,2 persen**, serta titik impas operasional sekitar **5 lokasi Pro atau 12 lokasi Starter**.
- **Kepatuhan Data dan Privasi:** Tidak melatih ulang model dengan dataset berlisensi non-komersial. Peta berasal dari unggahan denah pihak pertama pengelola dan sampel uji buatan tim; umpan kamera diproses lokal tanpa disimpan ke server; analitik pengelola murni agregat anonim sesuai **UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi**.
- **Dampak Terukur:** Berpotensi menghemat 8 hingga 12 menit pencarian pengunjung baru [Sampul dkk. 2025], selaras uji lapangan Bandung yang memangkas waktu pencarian 54,6 persen dan jarak 54,2 persen [Agustia dkk. 2024], membantu orientasi kelompok rentan [Harahap dkk. 2026; Wibowo dkk. 2026], serta meningkatkan daya temu gerai tersembunyi [Gamal dan Romadhon 2023].

---

## 6. Daftar Pustaka Inti

1. Adi dan Njo, 2025, Tenant retention factors in Surabaya trade centers, Journal of Facilities Management, DOI 10.1108/JFM-02-2023-0023.
2. Agustia dkk., 2024, Indoor route finding evaluation at UNIKOM Bandung, IEEE INCITEST 2024, DOI 10.1109/INCITEST64888.2024.11121513.
3. Ashraf dkk., 2024, Floor identification without building infrastructure: an open survey, ACM Computing Surveys, DOI 10.1145/3678878.
4. DataReportal, 2026, Digital 2026 Indonesia Report.
5. Dwijaksara dkk., 2025, Indoor disaster evacuation positioning research at Universitas Indonesia Depok, IEEE IAICT 2025, DOI 10.1109/IAICT65714.2025.11101401.
6. Gamal dan Romadhon, 2023, Retail store visibility and rent variation across 153 indoor stores in Jakarta, Journal of Property Investment and Finance, DOI 10.1108/JPIF-01-2022-0004.
7. Harahap, Widajanti, dan Suriastuti, 2026, Indoor spatial stress and anxiety survey on 49 respondents with non-visible disabilities in Jakarta, Sinergi Indonesia, DOI 10.22441/sinergi.2026.3.010.
8. Hidayati, Maulana, dan Sunardi, 2026, Ergonomic workload and NASA-TLX evaluation of mobile AR navigation at BINUS Jakarta, IEEE ICIMTech 2026, DOI 10.1109/ICIMTech202671078.2026.11699024.
9. Irawan dan Yonathan, 2026, ARCore SLAM evaluation on Indonesian Android smartphones at Universitas Ma Chung Malang, IC-ITECHS 2026, DOI 10.32664/95x6rf53.
10. Kementerian Kesehatan RI, 2026, Standar Signage dan Wayfinding Rumah Sakit, Keputusan Dirjen Kesehatan Lanjutan Nomor HK.02.02/D/476/2026.
11. Khairunnisa dan Gamal, 2023, 3D indoor retail visibility across 150 units in Jakarta, Environment and Planning B, DOI 10.1177/23998083221123329.
12. Khairy dkk., 2023, Multi-building indoor navigation research at Politeknik Negeri Malang, IEEE ICTS 2023, DOI 10.1109/ICTS58770.2023.10330877.
13. Kim dkk., 2022, Building entry loss measurements up to 61 dB in concrete structures, IEEE Antennas and Wireless Propagation Letters, DOI 10.1109/LAWP.2021.3123278.
14. Putri dan Sardjono, 2025, Wayfinding analysis at Uptown Mall Semarang, Nature National Academic Journal of Architecture, DOI 10.24252/nature.v12i2a3.
15. Republik Indonesia, 2022, Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
16. Riady dan Kusuma, 2022, BLE beacon indoor positioning evaluation at BINUS Jakarta, Journal of King Saud University Computer and Information Sciences, DOI 10.1016/j.jksuci.2021.09.005.
17. Sampul, Waani, dan Wuisang, 2025, First-time visitor wayfinding time delay at Manado Town Square, JAMBURA Journal of Architecture, DOI 10.37905/jjoa.v7i1.33241.
18. StatCounter Global Stats, Oktober 2026, Mobile Operating System Market Share Indonesia.
19. Suryawati dkk., 2023, Indoor navigation research at Gedung Pascasarjana PENS Surabaya, IEEE IES 2023, DOI 10.1109/IES59143.2023.10242543.
20. Syarlianti dkk., 2023, Shopping center fire evacuation drill with 70 participants in Bandung, Journal of Asian Architecture and Building Engineering, DOI 10.1080/13467581.2022.2145213.
21. Wibowo, Kautsar, dan Fadilah, 2026, Perceived physical walking effort on stair-heavy campus routes at ITB Ganesha Bandung, Civil Engineering and Architecture, DOI 10.13189/cea.2026.140511.
