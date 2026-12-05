# ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan

**Kompetisi:** Hackvidia Arkavidia 11.0 HMIF ITB
**Tema:** Human-Centered Engineering in the AI Era
**Subtema:** AI for Inclusive Access
**Tim:** [Nama Tim]
**Berkas Cetak Resmi:** [NamaTim_Proposal.pdf](NamaTim_Proposal.pdf) · Sumber edit: [NamaTim_Proposal.html](NamaTim_Proposal.html)

---

## 1. Ringkasan Eksekutif

Layanan peta digital luar ruangan berhenti bekerja andal begitu pengunjung memasuki bangunan bertingkat karena sinyal satelit GPS melemah hingga 61 dB pada struktur beton serta tidak menyediakan informasi lantai [Kim dkk. 2022]. Di Indonesia, Google Indoor Live View belum menjangkau bangunan lokal, portal unggah denah mandiri Google Indoor Maps telah ditutup, dan Apple Maps Indoor mencatat nol bandara di Indonesia, padahal mayoritas masyarakat menggunakan ponsel Android kelas terjangkau hingga menengah [StatCounter 2026].

**ARAHIN** hadir sebagai sistem navigasi indoor berbasis **Mobile-First Website** yang dapat dibuka langsung melalui satu tautan peramban ponsel tanpa menginstal aplikasi dan tanpa memasang perangkat keras tambahan seperti beacon Bluetooth di lorong. Pengelola lokasi cukup mengunggah gambar denah lantai agar modul **Computer Vision** mengekstrak draf poligon ruang, dinding, pintu, lift, tangga, dan koridor menjadi peta spasial 2D dan ekstrusi 3D sederhana yang diverifikasi cepat oleh pengelola. Pengunjung selanjutnya membuka tautan lokasi di ponsel, mencari ruangan atau layanan melalui **Voice AI** berbahasa Indonesia yang terikat pada direktori lokasi terdaftar, lalu mengikuti panduan peta spasial serta kamera **Augmented Reality** layar terbelah hingga tiba di tujuan.

Agar rancangan tetap realistis dan manusiawi, sistem menggunakan arsitektur hibrida yang memisahkan peran AI dan algoritma deterministik. AI menangani tugas pemrosesan data tak terstruktur berupa ekstraksi draf gambar denah dan pemahaman maksud pencarian suara, sedangkan perhitungan rute koridor antarlantai dan fitur pendukung jalur keluar darurat tetap dijalankan oleh algoritma graf `A*` secara lokal luring di perangkat pengguna. Dari sisi keberlanjutan, ARAHIN menerapkan model langganan B2B SaaS yang 50 hingga 80 persen lebih hemat dibandingkan solusi pemetaan global seperti Mappedin Pro, gratis sepenuhnya bagi pengunjung akhir, dan selaras dengan standar wayfinding rumah sakit Kemenkes RI 2026 serta tata kelola data anonim UU PDP Nomor 27 Tahun 2022.

---

## 2. Latar Belakang dan Analisis Masalah

### 2.1 Celah Navigasi Ruang Dalam di Indonesia
Transisi dari navigasi jalan raya ke dalam bangunan bertingkat merupakan celah layanan digital yang nyata di Indonesia. Ketika GPS mengalami redaman beton hingga 61 dB, estimasi lokasi melenceng 10 hingga 30 meter sehingga tidak mungkin membedakan lorong selebar 2 hingga 3 meter maupun ketinggian lantai [Kim dkk. 2022]. Pada saat yang sama, Indonesia memiliki lebih dari 400 pusat perbelanjaan, sekitar 3.300 rumah sakit aktif, dan 3.841 perguruan tinggi bertingkat yang mayoritas belum memiliki peta dalam ruangan digital terbuka.

### 2.2 Dampak Empiris terhadap Pengunjung, Kelompok Rentan, dan Pengelola
Berdasarkan kajian lapangan Indonesia rentang 2022 hingga 2026, ketiadaan panduan navigasi indoor menimbulkan empat persoalan terukur:

1. **Pemborosan waktu pencarian pengunjung baru:** Studi di Manado Town Square mencatat pengunjung pertama kali membutuhkan waktu rata-rata 8 hingga 12 menit lebih lama dibandingkan pengunjung tetap untuk menemukan tujuan [Sampul dkk. 2025]. Kebingungan serupa dilaporkan pada Uptown Mall Semarang, mal Jakarta dan Surabaya, PENS Surabaya, Politeknik Negeri Malang, serta FMIPA Universitas Syiah Kuala akibat persimpangan lorong dan rambu statis yang kurang terbaca [Putri dan Sardjono 2025; Suryawati dkk. 2023; Khairy dkk. 2023].
2. **Hambatan aksesibilitas dan stres ruang kelompok rentan:** Survei terhadap 49 warga Indonesia penyandang disabilitas non-kasat mata mencatat 61,1 persen menunjuk ketiadaan penunjuk arah sebagai pemicu utama stres ruang dan 58,3 persen mengalami kecemasan situasional [Harahap dkk. 2026]. Kondisi ini mendorong penerbitan Keputusan Dirjen Kesehatan Lanjutan Kemenkes RI Nomor HK.02.02/D/476/2026 tentang standar signage dan wayfinding rumah sakit.
3. **Ketimpangan daya temu gerai dan ruangan tersembunyi:** Pengukuran pada 153 toko ritel dan 150 unit ritel permanen di Jakarta membuktikan perbedaan visibilitas antarposisi menjelaskan sekitar 38,4 persen variasi harga sewa ruang [Gamal dan Romadhon 2023; Khairunnisa dan Gamal 2023], sementara daya tahan penyewa trade center dipengaruhi kualitas fasilitas informasi lokasi [Adi dan Njo 2025].
4. **Kebutuhan pengenalan jalur keluar saat situasi darurat:** Simulasi evakuasi terhadap 70 peserta di pusat perbelanjaan Bandung menunjukkan pengunjung asing yang tidak mengenal susunan koridor berisiko salah memilih jalur keluar saat panik [Syarlianti dkk. 2023], selaras dengan riset kesiapsiagaan bencana gedung bertingkat di Depok [Dwijaksara dkk. 2025].

### 2.3 Fakta Tandingan dan Batasan Lapangan Indonesia
Perancangan solusi wajib jujur terhadap realitas Indonesia. Pertama, 90,8 persen pengguna internet Indonesia aktif menggunakan WhatsApp sehingga masyarakat cenderung enggan mengunduh aplikasi khusus berukuran besar hanya untuk sekali berkunjung [DataReportal 2026]. Kedua, harga rata-rata ponsel Indonesia berada pada segmen terjangkau dengan pangsa 78,68 persen Android dan 21,28 persen iOS [StatCounter 2026]; audit perangkat menunjukkan 0 dari 13 seri Android terlaris di Indonesia memiliki chip barometer fisik dan banyak seri kelas pemula tidak bersertifikasi ARCore. Ketiga, studi BINUS Jakarta pada 32 responden membuktikan mengangkat ponsel kamera AR terus-menerus memicu kelelahan lengan dengan skor beban kerja NASA-TLX sebesar 51,48 [Hidayati dkk. 2026].

---

## 3. Deskripsi Solusi

### 3.1 Pendekatan Human-Centered pada ARAHIN
ARAHIN dirancang langsung menjawab hambatan manusia dan keterbatasan perangkat di atas melalui arsitektur **Mobile-First Website** yang menyatukan kemudahan akses tamu dengan kemudahan penyiapan peta bagi pengelola:

1. **Akses Instan Lewat Satu Tautan Tanpa Instalasi:** Pengelola, resepsionis, atau penyelenggara acara cukup mengirim tautan spesifik ruangan seperti `arahin.app/tower-sains/r-402` lewat WhatsApp atau kode QR lobi. Tamu langsung membuka panduan pada peramban Android maupun iOS dalam hitungan detik, sementara paket peta GeoJSON berukuran ratusan kilobita otomatis tersimpan ke cache luring peramban.
2. **Peta Spasial 2D dan Ekstrusi Dinding/Pintu 3D Sederhana:** Dari satu berkas poligon 2D ringan per lantai, pustaka sumber terbuka `MapLibre GL JS` mengekstrusi dinding dan bukaan pintu menjadi tampilan 3D sederhana yang dapat digeser atau diubah ke mode 2D kapan saja. Tampilan ini menurunkan beban kognitif pengunjung awam dalam menerjemahkan denah garis datar tanpa memerlukan *mesh* 3D berat maupun pemindai LiDAR.
3. **Pencarian Suara Kontekstual Berbantuan Voice AI:** Pengunjung yang tidak hafal nomor ruang atau membutuhkan aksesibilitas tertentu cukup menekan tombol mikrofon dan berbicara alami dalam bahasa Indonesia, misalnya meminta rute ke ruang rapat terdekat tanpa melewati tangga biasa.
4. **Panduan Kamera AR Layar Terbelah Angkat-Tunduk dan Transisi Lantai Jujur:** Saat ponsel diangkat, layar terbelah menampilkan umpan kamera peramban dengan panah arah menuju belokan di paruh atas serta peta mini sinkron di paruh bawah. Saat ponsel ditundukkan, sensor kemiringan menjeda kamera dan memperluas peta penuh agar hemat baterai serta mencegah kelelahan lengan. Untuk berpindah lantai tanpa barometer, rute berhenti tepat di pintu lift atau tangga lalu satu ketukan tombol **Sudah Tiba di Lantai Tujuan** menyambung panduan hingga layar konfirmasi tiba di depan pintu sasaran.
5. **Portal Pengelola dan Mode Pendukung Jalur Keluar Darurat:** Pengelola dapat memverifikasi hasil digitasi denah, memantau ringkasan tujuan paling sering dicari secara anonim, serta mengaktifkan fitur pendukung mode jalur keluar darurat yang otomatis memblokir lift dan mengarahkan rute luring ke tangga darurat terdekat.

### 3.2 Perbandingan Objektif terhadap Solusi yang Sudah Ada

| Aspek Perbandingan | Peta Luar Ruang Umum | Vendor Peta Indoor Global | Sistem Beacon BLE Lokal | ARAHIN |
| :--- | :--- | :--- | :--- | :--- |
| Cakupan peta indoor Indonesia | Sangat terbatas dan portal unggah publik tutup | Perlu kontrak mahal 165 hingga 200 dolar AS per lokasi per bulan | Terbatas ruang uji yang dipasangi perangkat | Mandiri per pengelola dengan biaya terjangkau |
| Kebutuhan alat fisik gedung | Tidak ada | Sering perlu survei atau SDK berbayar | Butuh puluhan unit beacon dan perawatan baterai | Tanpa beacon BLE dan tanpa wajib stiker QR lorong |
| Hambatan instalasi pengunjung | Aplikasi bawaan | Sering butuh aplikasi khusus gedung | Wajib aplikasi khusus dan Bluetooth aktif | Nol instalasi, langsung buka lewat tautan web |
| Peran AI pada peta dan pencarian | Tidak terbuka bagi admin gedung lokal | Fokus pemetaan enterprise berbayar | Umumnya tanpa pemahaman maksud suara | Vision AI digitasi denah plus Voice AI pencari ruang |
| Kompatibilitas lintas ponsel | Lintas OS untuk luar ruang | Bervariasi sesuai SDK | Tergantung izin Bluetooth | Peramban Android dan iOS tanpa syarat LiDAR/barometer |

---

## 4. Implementasi AI

### 4.1 Rasionalitas Kapan dan Sejauh Mana AI Digunakan
Selaras dengan tema Hackvidia mengenai pemanfaatan AI yang kritis dan tidak sekadar kosmetik, ARAHIN memisahkan secara tegas bagian yang membutuhkan AI dan bagian yang wajib tetap deterministik:

- **Di mana AI bersifat esensial:** Pertama, mengubah gambar denah statis atau foto papan peta dengan gaya gambar beragam menjadi struktur koordinat ruang dan pintu membutuhkan pemahaman visual spasial yang tidak dapat diselesaikan aturan piksel statis biasa. Kedua, menerjemahkan kalimat suara pengunjung berbahasa Indonesia sehari-hari seperti permintaan layanan atau kendala mobilitas kursi roda ke kode ruang terdaftar membutuhkan pemrosesan bahasa alami.
- **Di mana AI sengaja dibatasi demi keandalan:** Perhitungan jalur terpendek antarlantai dan jalur keluar darurat **tidak diserahkan ke model generatif**, melainkan dieksekusi oleh algoritma graf deterministik `A*` secara lokal di peramban. Pendekatan ini menghilangkan risiko halusinasi rute, menjamin jalur tetap tersedia saat sinyal internet basemen terputus, dan menjaga biaya operasional tetap rendah.

### 4.2 Dua Pilar Domain AI Terpilih

1. **Domain Computer Vision dan Multimodal VLM untuk *Floorplan-to-Spatial-Graph Digitizer*:**
   Saat pengelola mengunggah berkas denah PNG atau JPG, gambar melewati tahap normalisasi resolusi lalu diproses oleh Multimodal Vision API seperti **Google Gemini 2.5 Flash** atau alternatif **Alibaba Qwen-VL** dengan keluaran JSON terstruktur untuk mendeteksi batas poligon ruangan, label teks nama ruang, letak bukaan pintu, node lift, dan tangga darurat. Sistem secara jujur menerapkan alur *human-in-the-loop*: hasil ekstraksi tampil sebagai draf interaktif agar pengelola cukup memverifikasi atau menggeser titik yang meleset selama beberapa menit, memangkas beban penggambaran manual dari nol tanpa mengklaim akurasi otomatis 100 persen.
2. **Domain Natural Language Processing dan Speech untuk *Spatially-Grounded Voice AI Concierge*:**
   Input suara pengunjung ditranskripsi menggunakan pengenal suara peramban atau input audio langsung **Gemini 2.5 Flash API** dengan skema *structured output*. Model dibatasi secara ketat melalui konteks katalog ruangan resmi lokasi aktif sehingga hanya boleh mengeluarkan `room_id` valid, parameter aksesibilitas seperti `avoid_stairs: true`, serta satu kalimat balasan singkat untuk dibacakan oleh `SpeechSynthesis` perangkat. Jika tujuan yang diminta tidak tersedia pada katalog lokasi, AI wajib menjawab jujur bahwa fasilitas tidak terdaftar dan menawarkan alternatif terdekat yang valid.

```text
[Unggah Denah Pengelola] -> [Multimodal Vision API] -> [Draf GeoJSON + Verifikasi Admin] -> [Database & Cache PWA]
                                                                                                    |
[Suara Pengunjung] -> [Voice AI Terikat Direktori] -> [JSON room_id + Filter Akses] -> [Mesin Rute A* Lokal] -> [Peta 2D/3D & Kamera AR]
```

---

## 5. Desain UX dan Wireframe

Perancangan pengalaman pengguna ARAHIN memprioritaskan keterbacaan rambu ruang publik, ukuran tombol sentuh minimal 44 piksel, kontras warna minimal standar WCAG AA 4,5 banding 1, serta pengurangan beban kognitif melalui delapan layar terurut. Sketsa *wireframe low-fidelity* lengkap disajikan pada **Lampiran 1 dan Lampiran 2** di akhir dokumen ini.

1. **Layar 1 hingga 4, Alur Utama Menuju Tujuan:** Pengunjung membuka tautan lokasi di peramban tanpa menginstal aplikasi lalu mengunci titik awal pada Pintu Utama Lantai 1. Bila tujuan belum pasti, pengunjung menekan tombol mikrofon **Voice AI** untuk menemukan ruangan yang cocok beserta filter rute ramah lift. Selanjutnya layar peta menampilkan pratinjau rute `A*` dengan tombol pengalih `2D` dan dinding `3D` sederhana, diikuti tampilan layar terbelah kamera AR di atas dan peta mini di bawah saat ponsel diangkat.
2. **Layar 5 hingga 6, Kenyamanan Ergonomi dan Konfirmasi Tiba:** Saat ponsel ditundukkan rata, kamera berhenti sementara dan peta melebar penuh agar hemat daya. Di depan lift atau tangga, tombol satu ketukan **Sudah Tiba di Lantai Tujuan** langsung menyambung rute di lantai baru sampai layar konfirmasi tiba di depan pintu tujuan.
3. **Layar 7 hingga 8, Portal Pengelola dan Mode Pendukung Darurat:** Pengelola memverifikasi draf denah Vision AI, menyalin tautan atau kode QR tiap ruangan, memantau ringkasan tujuan paling dicari secara anonim, serta menyediakan akses cepat mode pendukung jalur keluar darurat bebas lift.

---

## 6. Rencana Data

### 6.1 Sumber Data dan Kepatuhan Lisensi
Untuk menjaga kepatuhan terhadap aturan aset *open source / public domain* sekaligus kelayakan komersial, ARAHIN tidak melatih ulang model AI menggunakan dataset berlisensi non-komersial. Seluruh data berasal dari tiga sumber bersih:
1. **Data Denah Pihak Pertama dari Pengelola Lokasi:** Gambar denah lantai, daftar nama ruang atau kios, kategori layanan, dan atribut aksesibilitas yang diunggah langsung oleh pengelola gedung yang berhak.
2. **Data Sampel Uji Domain Publik Buatan Tim:** Untuk tahap pengembangan prototipe dan demonstrasi lomba, tim menyusun sendiri beberapa denah ruang bertingkat sintetis dan skenario publikasi sampel berlisensi terbuka.
3. **Model Pralatih Resmi melalui API:** Pemanfaatan kapabilitas bawaan API Vision dan Voice seperti Google Gemini 2.5 Flash atau Qwen DashScope tanpa menyimpan salinan bobot model ilegal.

### 6.2 Prapemrosesan, Pengelolaan, dan Privasi Data
- **Pipeline Validasi Denah:** Gambar unggahan diubah ke resolusi seragam, diekstrak menjadi format standar `GeoJSON` dan graf koridor JSON, lalu melewati persetujuan *human-in-the-loop* sebelum dipublikasikan. Paket data akhir satu gedung 5 lantai berukuran sekitar 150 hingga 400 kilobita sehingga sangat ringan disimpan pada `IndexedDB` peramban.
- **Tata Kelola Privasi UU PDP Nomor 27 Tahun 2022:** Umpan kamera pengunjung pada mode AR dan pemindaian papan nama ruangan diproses sementara di sisi perangkat tanpa mengunggah rekaman video maupun wajah pejalan kaki ke server. Data analitik yang ditampilkan pada portal pengelola murni berupa catatan agregat anonim seperti jumlah pencarian per `room_id`, tanpa menyimpan nama, akun, nomor telepon, ataupun pelacakan pergerakan individu pengunjung.

---

## 7. Rancangan Implementasi, Dampak, dan Keberlanjutan

### 7.1 Tech Stack dan Kelayakan Teknis
| Lapisan Sistem | Teknologi Terpilih | Peran dan Alasan Realistis |
| :--- | :--- | :--- |
| Frontend Mobile-First Web | Next.js / React, Tailwind CSS, PWA Service Worker | Satu repositori untuk portal pengelola dan penampil ponsel Android maupun iOS tanpa instalasi, mendukung cache luring `IndexedDB`. |
| Mesin Peta Spasial 2D/3D | MapLibre GL JS properti `fill-extrusion` | Lisensi terbuka BSD, merender satu berkas GeoJSON ringan sebagai peta datar 2D sekaligus ekstrusi dinding/pintu 3D sederhana pada 60 FPS. |
| Panduan Kamera dan Sensor Web | WebXR pada Chrome Android pendukung plus fallback `getUserMedia` dan `DeviceOrientationEvent` | Menampilkan panah arah kamera dan deteksi sudut angkat-tunduk lintas peramban; keterbatasan absennya penghitung langkah latar belakang diakui jujur dan diatasi lewat titik tautan, kompas layar aktif, serta konfirmasi lantai satu ketukan. |
| Layanan AI Pihak Ketiga | Google Gemini 2.5 Flash API atau Qwen DashScope plus Web Speech API | Menangani ekstraksi denah gambar ke JSON dan pemahaman maksud suara berbahasa Indonesia berbiaya sangat rendah. |
| Rute, Backend, dan Siaran | Algoritma `A*` TypeScript, FastAPI/Supabase PostgreSQL, WebSocket/FCM | Perhitungan rute luring nol latensi, manajemen tautan ruang, analitik agregat, dan siaran jalur keluar darurat. |

### 7.2 Roadmap Pengembangan 24 Jam Hacking Day hingga Pasca-Kompetisi
Arsitektur satu basis kode web dirancang khusus agar realistis dibangun dari repositori kosong selama **24 jam Hacking Day** dengan 4 checkpoint tiap 6 jam:
- **Checkpoint 1, Jam 0 hingga 6:** Fondasi proyek web, skema basis data lokasi, dan modul Vision AI ekstraksi gambar denah ke draf GeoJSON beserta editor koreksi titik pengelola.
- **Checkpoint 2, Jam 6 hingga 12:** Rendering peta spasial `MapLibre GL JS` mode 2D/3D, mesin algoritma `A*` lintas lantai, generator tautan spesifik ruangan, dan penyimpanan cache luring.
- **Checkpoint 3, Jam 12 hingga 18:** Integrasi *Voice AI* terikat direktori ruang dengan filter aksesibilitas serta layar terbelah kamera panduan arah dan deteksi kemiringan angkat-tunduk.
- **Checkpoint 4, Jam 18 hingga 24:** Penyelesaian layar konfirmasi tiba di tujuan, ringkasan analitik anonim pengelola, mode pendukung jalur keluar darurat, dan uji langsung lintas ponsel Android serta iOS.
- **Fase Pasca-Finalisasi Proposal dan Pasca-Lomba:** Uji coba percontohan pada fasilitas kampus dan rumah sakit mitra, penyempurnaan modul pemindaian papan ruang otomatis, serta pengembangan pembungkus **Aplikasi Mobile Native** bagi lokasi yang membutuhkan pelacakan langkah perangkat keras latar belakang.

### 7.3 Dampak Terukur dan Keselarasan Model Bisnis
Berdasarkan bukti uji lapangan Indonesia sebelumnya, penyediaan panduan navigasi indoor terstruktur berpotensi memangkas waktu pencarian pengunjung baru sebesar 8 hingga 12 menit [Sampul dkk. 2025] atau efisiensi waktu sekitar 54,6 persen dan jarak jalan 54,2 persen [Agustia dkk. 2024], menurunkan kecemasan orientasi kelompok rentan [Harahap dkk. 2026], serta meningkatkan daya temu kios tersembunyi [Gamal dan Romadhon 2023].

Selaras dengan **Lean Canvas**, layanan pengunjung diberikan **gratis sepenuhnya**, sedangkan pendapatan bersumber dari langganan B2B SaaS pengelola fasilitas yaitu **Paket Starter Rp499.000 per lokasi per bulan** hingga 5 lantai, **Paket Pro Rp1.490.000 per lokasi per bulan** hingga 15 lantai mencakup *Voice AI* kustom dan dashboard analitik anonim, serta **Paket Event Rp1.500.000 per acara 3 hingga 7 hari**. Karena proses Vision AI hanya berjalan sekali saat registrasi denah dan rute `A*` berjalan luring di ponsel pengunjung, biaya variabel per lokasi aktif hanya berkisar **Rp95.000 hingga Rp220.000 per bulan**, menghasilkan estimasi **margin kotor 80 hingga 85 persen** sekaligus tetap 50 hingga 80 persen lebih terjangkau dibandingkan kompetitor global Mappedin Pro seharga 165 hingga 200 dolar AS per lokasi per bulan.

---

## Daftar Pustaka

1. Adi dan Njo, 2025, Tenant retention factors in Surabaya trade centers, Journal of Facilities Management, DOI 10.1108/JFM-02-2023-0023.
2. Agustia dkk., 2024, Indoor route finding evaluation at UNIKOM Bandung, IEEE INCITEST 2024, DOI 10.1109/INCITEST64888.2024.11121513.
3. DataReportal, 2026, Digital 2026 Indonesia Report.
4. Dwijaksara dkk., 2025, Indoor disaster evacuation positioning research at Universitas Indonesia Depok, IEEE IAICT 2025, DOI 10.1109/IAICT65714.2025.11101401.
5. Gamal dan Romadhon, 2023, Retail store visibility and rent variation across 153 indoor stores in Jakarta, Journal of Property Investment and Finance, DOI 10.1108/JPIF-01-2022-0004.
6. Harahap, Widajanti, dan Suriastuti, 2026, Indoor spatial stress and anxiety survey on 49 respondents with non-visible disabilities in Jakarta, Sinergi Indonesia, DOI 10.22441/sinergi.2026.3.010.
7. Hidayati, Maulana, dan Sunardi, 2026, Ergonomic workload and NASA-TLX evaluation of mobile AR navigation at BINUS Jakarta, IEEE ICIMTech 2026, DOI 10.1109/ICIMTech202671078.2026.11699024.
8. Kementerian Kesehatan RI, 2026, Keputusan Dirjen Kesehatan Lanjutan Nomor HK.02.02/D/476/2026 tentang Standar Signage dan Wayfinding Rumah Sakit.
9. Khairunnisa dan Gamal, 2023, 3D indoor retail visibility across 150 units in Jakarta, Environment and Planning B, DOI 10.1177/23998083221123329.
10. Khairy dkk., 2023, Multi-building indoor navigation research at Politeknik Negeri Malang, IEEE ICTS 2023, DOI 10.1109/ICTS58770.2023.10330877.
11. Kim dkk., 2022, Building entry loss measurements up to 61 dB in concrete structures, IEEE Antennas and Wireless Propagation Letters, DOI 10.1109/LAWP.2021.3123278.
12. Putri dan Sardjono, 2025, Wayfinding analysis at Uptown Mall Semarang, Nature National Academic Journal of Architecture, DOI 10.24252/nature.v12i2a3.
13. Republik Indonesia, 2022, Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
14. Sampul, Waani, dan Wuisang, 2025, First-time visitor wayfinding time delay at Manado Town Square, JAMBURA Journal of Architecture, DOI 10.37905/jjoa.v7i1.33241.
15. StatCounter Global Stats, Oktober 2026, Mobile Operating System Market Share Indonesia.
16. Suryawati dkk., 2023, Indoor navigation research at Gedung Pascasarjana PENS Surabaya, IEEE IES 2023, DOI 10.1109/IES59143.2023.10242543.
17. Syarlianti dkk., 2023, Shopping center fire evacuation drill with 70 participants in Bandung, Journal of Asian Architecture and Building Engineering, DOI 10.1080/13467581.2022.2145213.
