# ARAHIN: Sistem Navigasi Indoor Berbasis Computer Vision, Voice AI, dan Augmented Reality Guna Memudahkan Pengunjung Menemukan Lokasi Tujuan

**Tim:** MBOYZ (ITS) · **Subtema:** AI for Inclusive Access · Naskah ini diturunkan dari `NamaTim_Proposal.html` yang menjadi sumber utama PDF.

---

# 1. Ringkasan Eksekutif

Layanan peta digital luar ruangan terputus saat memasuki bangunan bertingkat karena sinyal GPS melemah hingga 61 dB pada beton tanpa informasi lantai [1]. Akibatnya, pengunjung baru di pusat perbelanjaan Indonesia kehilangan tambahan waktu 8 hingga 12 menit [2], sementara 61,1 persen penyandang disabilitas tak kasatmata menilai penunjuk arah masih minim dan 58,3 persen mengalami kecemasan di ruang publik [3].

Untuk menjembatani celah tersebut, **ARAHIN** hadir sebagai sistem navigasi ruang dalam berbasis *Mobile-First Website* yang diakses melalui satu tautan peramban tanpa instalasi aplikasi maupun *beacon* Bluetooth. Pengelola cukup mengunggah foto denah agar *Computer Vision* mengekstrak draf ruang, pintu, lift, dan tangga menjadi peta 2D serta ekstrusi 3D ringan. Selanjutnya, pengunjung mencari tujuan melalui *Voice AI* terikat katalog lalu mengikuti panduan peta beserta kamera *Augmented Reality* layar terbelah.

Dalam pengoperasiannya, ARAHIN memisahkan peran AI untuk data visual serta suara tak terstruktur dari algoritma *A\** lokal luring untuk rute antarlantai dan jalur darurat bebas halusinasi, sehingga AI hanya bekerja pada dua tahap masukan tak terstruktur dan tidak pernah menghitung rute. Posisi pengunjung diestimasi secara realistis berdasarkan titik awal, arah, dan patokan fisik tanpa klaim akurasi tingkat meter.

Dari sisi keberlanjutan, layanan ini gratis bagi pengunjung dan didanai melalui langganan SaaS B2B mulai Rp499.000 per bulan yang diperkirakan 44 hingga 84 persen lebih hemat dibanding estimasi biaya penyedia global. Rancangan tersebut selaras dengan petunjuk teknis penandaan arah rumah sakit [4] serta regulasi pelindungan data pribadi [5].

# 2. Latar Belakang dan Analisis Masalah

## 2.1 Celah Navigasi Ruang Dalam di Indonesia

Pelemahan sinyal GPS hingga 61 dB pada konstruksi beton menyebabkan penyimpangan estimasi lokasi hingga puluhan meter, sehingga gagal membedakan koridor selebar 2 hingga 3 meter maupun antarlantai [1]. Padahal, data kementerian dan asosiasi properti mencatat sekitar 3.300 rumah sakit aktif, 3.841 perguruan tinggi, serta lebih dari 400 pusat perbelanjaan [6]. Namun, berdasarkan audit tim per Desember 2026, Google Indoor Live View belum diumumkan untuk Indonesia, portal unggah denah mandiri Google Indoor Maps tidak lagi dibuka untuk umum, dan Apple Maps Indoor mencatat nol bandara di Indonesia.

Kondisi tersebut menimbulkan beban ganda bagi ekosistem gedung: pengunjung awam seperti pasien, lansia, tamu perdana, dan penyandang disabilitas tak kasatmata menanggung kebingungan serta kecemasan, sedangkan pengelola gedung menanggung beban operasional petugas informasi maupun pencetakan papan penunjuk arah.

## 2.2 Analisis Akar Masalah

Persistennya disorientasi ruang dalam di Indonesia lahir dari pertemuan empat akar penyebab struktural pada infrastruktur, perangkat lokal, arsitektur ruang, dan faktor manusia pada **Gambar 1**.

*[Diagram vektor, lihat berkas HTML dan PDF]*

**Gambar 1.** Diagram Fishbone akar masalah disorientasi pengunjung dan eksklusi ruang dalam di bangunan bertingkat Indonesia.

## 2.3 Bukti Dampak, Realitas Perangkat, dan Persona Sintetis Inklusif

Selain temuan pada Gambar 1, tiga bukti empiris dan regulasi mempertegas urgensi masalah. Pertama, di antara 49 responden penyandang disabilitas tak kasatmata, 61,1 persen menyatakan penunjuk arah masih minim dan 58,3 persen mengalami ketidaknyamanan atau kecemasan di ruang publik [3], sedangkan lintasan tangga meningkatkan beban fisik berjalan hingga 60 persen [7]. Kedua, petunjuk teknis penandaan arah rumah sakit lokus program prioritas telah diterbitkan [4], selaras dengan kewajiban aksesibilitas bangunan gedung pada Undang-Undang Nomor 8 Tahun 2016 [8] serta Peraturan Menteri PUPR Nomor 14 Tahun 2017 [9]. Ketiga, pengunjung asing berisiko salah memilih pintu evakuasi saat keadaan darurat [10]. Oleh sebab itu, rancangan sistem harus mengakomodasi pangsa Android 78,68 persen tanpa sensor barometer pada 13 model populer hasil audit tim [11], adopsi WhatsApp 90,8 persen [12], serta kelelahan lengan pengguna AR [13]. Untuk mengonfirmasi temuan literatur tersebut, validasi kebutuhan dijadwalkan melalui wawancara terhadap 10 pengunjung dan 3 pengelola gedung sebelum pelaksanaan Hacking Day.

**Contoh ilustrasi persona berbasis literatur.** Sebagai gambaran alur penggunaan, Ibu Sari, 64 tahun, pasien rawat jalan rumah sakit bertingkat dengan keterbatasan lutut menggunakan ponsel Android nonbarometer dan menghindari tangga yang menambah beban jalan 60 persen [7]. Ia terbantu oleh fitur *Voice AI* dengan opsi bebas tangga serta perpindahan lantai satu ketukan. Sementara itu, Raka, 25 tahun, tamu perdana penyandang disabilitas tak kasatmata mengakses tautan melalui WhatsApp tanpa instalasi, lalu mengikuti peta 3D dan panduan audio patokan fisik untuk menghindari kehilangan waktu 8 hingga 12 menit maupun kecemasan di ruang publik [2, 3], dengan penegasan bahwa panduan audio berperan sebagai alat bantu orientasi ruang dan bukan pengganti tongkat putih maupun ubin pemandu deteksi halangan fisik.

# 3. Deskripsi Solusi

## 3.1 Pendekatan Human-Centered dan Pemetaan Kebutuhan

Bertolak dari analisis kendala pada bab sebelumnya, ARAHIN memusatkan rancangan pada misi memudahkan pengunjung menemukan tujuan melalui *Mobile-First Website* yang memetakan enam kebutuhan manusia ke kapabilitas sistem pada **Tabel 1**.

Tabel 1. Matriks Pemetaan Kebutuhan Manusia ke Kapabilitas ARAHIN

| Kode | Kebutuhan Manusia | Kapabilitas Inti ARAHIN | Bukti Riset dan Target Dampak |
|---|---|---|---|
| K1 | Akses cepat tanpa instalasi aplikasi | Tautan WhatsApp atau kode QR disertai tembolok luring *IndexedDB* | Penetrasi WhatsApp 90,8 persen [12]; waktu muat di bawah 3 detik |
| K2 | Pencarian bahasa alami ramah aksesibilitas | *Voice AI* bahasa Indonesia terikat katalog serta filter bebas tangga | 61,1 persen menyatakan penunjuk arah minim [3]; 60 persen beban tangga [7] |
| K3 | Orientasi ruang mudah bagi awam | Peta 2D dan ekstrusi dinding pintu 3D disertai panah kamera AR | Hemat 8 hingga 12 menit [2]; efisiensi acuan 54,6 persen [14] |
| K4 | Ergonomis di lengan dan kompatibel ponsel terjangkau | Mode angkat-tunduk jeda kamera serta tombol pindah lantai satu ketukan | Menekan beban NASA-TLX 51,48 [13] serta kendala nonbarometer |
| K5 | Pemetaan efisien tanpa perangkat keras tambahan | Ekstraksi denah berbasis *Vision AI* disertai verifikasi cepat admin | Hemat 44 hingga 84 persen dari penyedia global [18]; tanpa 23 *beacon* [15] |
| K6 | Jalur darurat dan pelindungan privasi | Mode tangga darurat bebas lift luring serta catatan agregat anonim | Menekan salah pilih pintu evakuasi [10]; patuh UU PDP [5] |

## 3.2 Tinjauan State-of-the-Art, Research Gap, dan Kebaruan ARAHIN

Untuk menempatkan posisi kapabilitas tersebut terhadap solusi yang telah ada, **Tabel 2** membandingkan keterbatasan pendekatan navigasi eksisting di Indonesia dengan keunggulan ARAHIN.

Tabel 2. Komparasi State-of-the-Art Solusi Navigasi Indoor di Indonesia

| Pendekatan Eksisting | Mekanisme Utama | Keterbatasan di Indonesia | Keunggulan ARAHIN |
|---|---|---|---|
| Peta Luar Ruang | GPS satelit dan teks alamat bisnis | Redaman beton 61 dB [1]; portal unggah Google ditutup | Menutup kesenjangan luar ke dalam melalui tautan per lantai |
| Penyedia Mappedin atau Polycam | SDK korporasi atau pindai LiDAR iOS | Mappedin 165 hingga 200 dolar AS per bulan [18]; wajib LiDAR iOS | Mulai Rp499.000 per bulan tanpa LiDAR lintas-OS |
| *BLE Beacon* dan Wi-Fi | Triangulasi *beacon* fisik atau RSSI | Memerlukan 23 *beacon* per 228 m2 [15] | Tanpa *beacon* fisik maupun pemeliharaan baterai koridor |
| AR SLAM Indonesia | Aplikasi khusus ARCore kamera penuh | Kendala ARCore pada ponsel uji [16] | Mekanisme cadangan lintas peramban serta jeda kamera otomatis |
| ARAHIN *Mobile-First Web* | *Vision AI* HITL, *Voice AI*, *A\** luring, 2D/3D | Pelacakan langkah memerlukan layar aktif; pindah lantai satu ketukan | Terjangkau, tanpa instalasi, tanpa perangkat tambahan, patuh UU PDP [5] |

Dengan perbandingan tersebut, ARAHIN menjembatani tiga *research gap*: menekan biaya digitasi melalui ***Vision AI* berbantuan admin dari satu GeoJSON ke peta 2D dan 3D**; menghilangkan hambatan instalasi melalui **tautan web serta *Voice AI* dengan filter bebas tangga**; dan menjaga keandalan pada ponsel terjangkau melalui **rute *A\** luring serta mode angkat-tunduk**.

## 3.3 Batasan Ruang Lingkup In-Scope dan Out-of-Scope

**Cakupan MVP 24 jam:** portal unggah denah *Vision AI* beserta koreksi simpul admin, peta 2D/3D *MapLibre GL JS*, tautan ruang tersimpan di tembolok luring, *Voice AI* terikat katalog serta filter bebas tangga, kamera AR angkat-tunduk non-ARCore, tombol pindah lantai satu ketukan, analitik anonim, dan mode darurat. **Di luar MVP:** deteksi lantai otomatis tanpa interaksi, pelacakan langkah saat layar mati pada **Aplikasi Mobile *Native* pascafinalisasi proposal**, serta pemindaian papan penanda ruang otomatis sebagai opsi pasca-MVP.

# 4. Implementasi AI

## 4.1 Validasi Batas Kritis AI dan Algoritma Deterministik

Selaras dengan tema Hackvidia mengenai batas rasional kecerdasan buatan, tidak seluruh fungsi sistem diserahkan kepada model generatif; pembagian peran antara AI dan algoritma deterministik ditetapkan pada **Tabel 3**.

Tabel 3. Validasi Batas Teknis Peran AI, Algoritma Deterministik, dan Di Luar Cakupan

| Fungsi Sistem | Metode Terpilih | Status AI | Alasan Rekayasa Human-Centered |
|---|---|---|---|
| Ekstraksi ruang, pintu, lift, dan tangga dari foto denah | Multimodal *Vision API* disertai verifikasi admin | AI Esensial HITL | Format gambar denah beragam; verifikasi admin mencegah cacat geometri |
| Pemahaman ujaran bahasa Indonesia dan filter kursi roda | *Voice AI* JSON terikat katalog *room_id* | AI Terbatas Katalog | Pengguna awam menyebut nama layanan; penguncian katalog mencegah halusinasi |
| Komputasi rute terpendek antarlantai dan jalur darurat | Algoritma graf *A\** lokal TypeScript | Deterministik | Bebas halusinasi rute buntu, beroperasi luring, dan tanpa biaya inferensi |
| *Rendering* peta 2D/3D, angkat-tunduk, dan pindah lantai | *MapLibre GL JS*, orientasi web, satu ketukan | Deterministik | Stabil pada ponsel terjangkau tanpa LiDAR maupun sensor barometer |
| Deteksi lantai otomatis murni dan pelacakan saat layar mati | Di luar MVP web; pelacakan latar ke aplikasi *native* | Di Luar Cakupan | Literatur menyimpulkan belum ada deteksi lantai bebas perangkat yang stabil [17] |

## 4.2 Arsitektur Dua Pilar AI Inti

Dari pemilahan peran pada tabel tersebut, kecerdasan buatan difokuskan secara terukur pada dua pilar inti berikut:

1. **Pilar 1 *Computer Vision Floorplan Digitizer*:** Foto denah unggahan dinormalisasi lalu diproses **Google Gemini Flash Vision API seri 3.x terkini** atau **Alibaba Qwen-VL** melalui lapisan adaptor agar model mudah diganti. Agar realistis dalam 6 jam, model mengekstrak koordinat skala 0 hingga 1000 berupa titik pusat atau kotak batas ruang, label, pintu, lift, tangga, dan daftar keterhubungan koridor. Selanjutnya, validator graf otomatis menandai ruang yang tidak terhubung ke koridor atau lift yang tidak tertaut antarlantai, lalu admin menyesuaikan posisi simpul yang bergeser pada editor *human-in-the-loop* sebelum GeoJSON 2D/3D diterbitkan. Alternatif OCR dengan aturan geometri ditolak karena variasi gaya gambar denah sangat tinggi.
2. **Pilar 2 *Voice AI Concierge* Terikat Katalog:** Demi keandalan lintas Android dan iOS Safari, audio direkam menggunakan *MediaRecorder* ke **Gemini Flash Multimodal Audio** berformat JSON terkunci pada katalog *room_id* aktif serta parameter *avoid_stairs*. Sistem membacakan balasan singkat, melakukan penolakan secara eksplisit sambil menawarkan alternatif terdekat apabila tujuan tidak terdaftar, serta beralih ke pencarian teks lokal saat luring. Selaras ketentuan transfer data lintas batas pada UU PDP [5], mikrofon aktif hanya setelah persetujuan eksplisit pengguna yang mencantumkan pengiriman audio ke penyedia model di luar negeri, dan rekaman dihapus segera setelah pencocokan.

## 4.3 Alur Sistem End-to-End dan Kendali Pengaman

*[Diagram vektor, lihat berkas HTML dan PDF]*

**Gambar 2.** Diagram arsitektur hibrida *end-to-end* ARAHIN memisahkan pemrosesan *Vision* dan *Voice AI* dari mesin graf *A\** luring.

Seluruh alur pada diagram tersebut dilindungi kendali pengaman berlapis agar kegagalan komponen AI tidak melumpuhkan navigasi dasar. Setiap keluaran AI melewati validasi skema ketat sehingga *room_id* tak terdaftar otomatis ditolak sebelum menyentuh mesin rute *A\**. Jika layanan AI lambat atau sinyal putus, peta luring, pencarian teks, dan jalur darurat tetap berjalan.

**Model posisi dan batas akurasi.** Tanpa GPS, *beacon*, maupun sensor barometer, estimasi posisi dibangun dari tiga lapis: titik awal dari tautan atau QR lokasi, arah dari sensor orientasi peramban, dan kemajuan langkah dari sensor gerak saat layar menyala. Posisi tersebut dilekatkan ke garis koridor pada graf serta dikalibrasi melalui tombol patokan fisik di area lift dan persimpangan. Akurasi dijanjikan pada tingkat segmen koridor dan patokan ruang, bukan tingkat meter, dan apabila sensor tidak tersedia pengguna tetap dipandu melalui penanda patokan manual.

# 5. Desain UX dan Wireframe

## 5.1 Prinsip Desain Inklusif dan Skenario Perjalanan Pengguna

Untuk menjembatani keterbatasan sensor tersebut ke pengalaman pengguna yang aman, antarmuka ARAHIN mengutamakan keterbacaan rambu publik dengan kontras warna minimal WCAG AA 4,5 banding 1, bidang sentuh minimal 44 piksel, serta mode angkat-tunduk guna menekan kelelahan lengan [13]. Perjalanan pengguna sebelum dan sesudah ARAHIN dirangkum pada **Tabel 4**, dengan delapan sketsa lengkap pada **Lampiran 1 dan 2**.

## 5.2 Pemetaan 8 Layar Wireframe Low-Fidelity

Tabel 4. Ringkasan Perjalanan As-Is vs To-Be dan Peta 8 Layar Wireframe Low-Fidelity

| Layar | Kondisi As-Is | Alur To-Be dengan ARAHIN | Prinsip Inklusif |
|---|---|---|---|
| Layar 1 Tautan | Kendala unduh aplikasi saat GPS terputus | Akses tautan web atau QR, tembolok luring, titik mulai | Tanpa instalasi; sentuh 44 px; Lampiran 1 |
| Layar 2 *Voice AI* | Lansia kesulitan mengetik nama poli | Aktifkan mikrofon, ucapkan tujuan, filter lift | WCAG AA 4,5:1; balasan audio; Lampiran 1 |
| Layar 3 Peta 2D/3D | Awam kesulitan membaca denah teknis | Pratinjau rute *A\** 2D dan ekstrusi 3D | Menurunkan beban kognitif; Lampiran 1 |
| Layar 4 Kamera AR | Kebingungan arah di persimpangan | Angkat ponsel ikuti panah dan peta mini | Non-ARCore; pindai pasca-MVP; Lampiran 1 |
| Layar 5 Lantai | Kelelahan lengan; ponsel nonbarometer | Tundukkan ponsel; satu ketukan ganti lantai | Tekan NASA-TLX 51,48 [13]; Lampiran 2 |
| Layar 6 Tiba | Keraguan mengenali pintu tujuan | Konfirmasi tiba, fasilitas, bagikan tautan | Tekan kecemasan orientasi; Lampiran 2 |
| Layar 7 Pengelola | Digitasi manual lambat atau mahal | Unggah denah, cek *Vision AI*, QR, log | Verifikasi HITL dan UU PDP [5]; Lampiran 2 |
| Layar 8 Darurat | Pengunjung berisiko memilih lift | Kontras tinggi blokir lift, rute ke tangga | Dukungan keselamatan luring; Lampiran 2 |

# 6. Rencana Data

## 6.1 Sumber Data Bersih dan Kepatuhan Lisensi

Keberhasilan ekstraksi denah dan antarmuka inklusif tersebut bergantung pada kualitas serta keabsahan lisensi data. Demi kepatuhan aset sumber terbuka dan kelayakan komersial, ARAHIN tidak melatih ulang model memakai himpunan data nonkomersial. Sebaliknya, data bersumber dari tiga jalur bersih: **denah pihak pertama pengelola**, **denah uji sintetis terbuka buatan tim**, serta **API model pralatih resmi** seperti Gemini Flash atau Qwen DashScope.

## 6.2 Prapemrosesan HITL, Tembolok Luring, dan Privasi UU PDP

Ketiga sumber tersebut diolah secara berurutan sebelum sampai ke perangkat pengunjung. Gambar denah dinormalisasi, diekstrak ke draf koordinat, dan disetujui admin sebelum diterbitkan sebagai GeoJSON 150 hingga 400 kilobita di *IndexedDB*. Patuh **UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi** [5], umpan kamera AR diproses lokal tanpa penyimpanan video wajah, pengunjung masuk tanpa akun, dan portal hanya mencatat agregat anonim per *room_id* sesuai alur **Gambar 3**.

## 6.3 Evaluasi Kualitas Data dan Model

Untuk mengukur kesiapan data dan keandalan model secara objektif, *Vision AI* dirancang untuk dievaluasi pada 20 denah uji, yaitu 10 denah sintetis tim dan 10 denah mitra, memakai metrik presisi serta *recall* ruang pada IoU 0,5, kebenaran keterhubungan koridor, serta jumlah dan durasi koreksi admin per lantai. Sementara itu, *Voice AI* dievaluasi pada 100 ujaran bahasa Indonesia dengan metrik akurasi pencocokan *room_id* serta laju penolakan tepat untuk tujuan tak terdaftar. Keluaran di bawah ambang kepercayaan ditandai pada editor admin agar diperbaiki sebelum terbit.

*[Diagram vektor, lihat berkas HTML dan PDF]*

**Gambar 3.** Siklus tata kelola data lima tahap, gerbang verifikasi HITL, dan kepatuhan privasi UU PDP 2022 [5].

# 7. Rancangan Implementasi, Dampak, dan Keberlanjutan

## 7.1 Arsitektur Eksekusi 24 Jam Hacking Day dan Mitigasi Lintas-OS

Bertumpu pada tata kelola data tersebut, satu basis kode Next.js, *MapLibre GL JS*, dan Supabase memungkinkan prototipe diselesaikan dalam **24 jam *Hacking Day*** sesuai **Gambar 4**. Tiga keputusan menjaga keandalan lintas Android dan iOS Safari: siaran darurat memakai **WebSocket atau Server-Sent Events** serta tombol pemicu luring menggantikan notifikasi *push* yang diblokir iOS; izin orientasi iOS dipicu saat mengetuk *Aktifkan Kamera Arah*; serta **Aplikasi Mobile *Native*** dijadwalkan pascafinalisasi proposal bagi gedung yang memerlukan pelacakan langkah latar belakang.

*[Diagram vektor, lihat berkas HTML dan PDF]*

**Gambar 4.** Linimasa empat *checkpoint* 24 jam *Hacking Day* Hackvidia 11.0 hingga tahap ekspansi pascakompetisi.

## 7.2 Analisis Kelayakan dan Skalabilitas

Kelayakan teknis rencana eksekusi tersebut bertumpu pada komponen matang, yaitu API *Vision* dan *Voice AI* pihak ketiga tanpa pelatihan model, peta vektor GeoJSON, serta mesin rute *A\** di peramban yang menghitung graf lima lantai dalam milidetik tanpa beban server. Setiap lantai disimpan sebagai berkas GeoJSON 150 hingga 400 kilobita dalam tembolok statis sehingga ekspansi gedung cukup menambah data lantai. Sementara itu, biaya variabel hanya timbul pada pemanggilan *Voice AI* sesuai kuota paket dan otomatis dialihkan ke pencarian teks lokal apabila kuota terlampaui.

## 7.3 Indikator Keberhasilan Terukur dan Protokol Validasi

Untuk mengukur hasil implementasi secara objektif, **Tabel 5** memetakan rujukan *baseline* literatur, target MVP 24 jam, dan target produksi hasil uji pilot mitra.

Tabel 5. Indikator Keberhasilan Utama: Baseline Lapangan vs Target MVP 24 Jam vs Target Produksi

| Indikator Keberhasilan | *Baseline* Lapangan | Target MVP 24 Jam | Target Produksi Mitra |
|---|---|---|---|
| Waktu digitasi per lantai | Manual jam hingga harian | Di bawah 10 menit unggah ke tautan | Di bawah 8 menit termasuk revisi |
| Efisiensi waktu cari | Tambahan 8 hingga 12 menit [2] | Waktu tiba uji lapangan dicatat; rute 5 lantai *A\** di bawah 50 ms | Hemat waktu 40 hingga 50 persen [14] |
| Akurasi katalog *Voice AI* | Kata kunci gagal sinonim | 100 persen patuh skema *room_id* uji | Minimal 92 persen akurasi suara lokal |
| Ketersediaan luring peta | Peta awan gagal beton [1] | Paket 5 lantai di bawah 400 KB luring | Retensi tembolok luring 99 persen sesi |
| Kompatibilitas dan ergonomi | Gagal ARCore [16]; NASA-TLX 51,48 [13] | Responsif vektor GeoJSON mode 2D hemat daya | Skor SUS minimal 75 di atas 68 |
| Rasio tiba di tujuan | Tanpa metrik rambu statis | Log agregat *room_id* aktif di portal | Minimal 80 persen sesi konfirmasi tiba |

## 7.4 Model Bisnis B2B2C SaaS, Ekonomi Unit, dan Potensi Pasar

Selain kelayakan teknis, keberlanjutan ARAHIN dijamin melalui keselarasan dengan rancangan pada ***Lean Canvas***, yakni layanan pengunjung ditetapkan **gratis penuh** sementara monetisasi bertumpu pada langganan B2B SaaS pada **Tabel 6**. Pada biaya tetap tim ramping Rp4 juta hingga Rp6 juta per bulan, titik impas operasional tercapai pada sekitar **4 hingga 5 lokasi Paket Pro atau 10 hingga 15 lokasi Paket Starter** sesuai margin kontribusi Rp1.270.000 dan Rp404.000 per lokasi. Perhitungan memakai asumsi kurs Rp16.000 per dolar AS serta acuan harga Mappedin Pro pihak ketiga [18] karena situs penyedia memakai kuotasi langsung, sehingga persentase penghematan bersifat indikatif.

Tabel 6. Struktur Ekonomi Unit dan Potensi Pasar Bottom-Up TAM, SAM, dan SOM Indonesia

| Parameter Bisnis | Dasar Data dan Asumsi Transparan | Perhitungan *Bottom-Up* | Nilai Estimasi |
|---|---|---|---|
| Paket Starter 5 Lantai | Rp499.000/bulan termasuk *Voice AI* 1.000 sesi; variabel Rp95.000 dan pemantauan Rp20.000 | Kontribusi Rp404.000 dibagi Rp499.000 | Margin **81,0 persen**; hemat 81,1 hingga 84,4 persen |
| Paket Pro 15 Lantai | Rp1.490.000/bulan termasuk *Voice AI* 3.000 sesi dan Analitik; variabel Rp220.000 | Kontribusi Rp1.270.000 dibagi Rp1.490.000 | Margin **85,2 persen**; hemat 43,6 hingga 53,4 persen |
| Paket Acara 3 hingga 7 Hari | Rp1.500.000/acara dengan opsi penyiapan awal Rp1.000.000 sekali bayar | Layanan pengunjung tetap gratis penuh | Arus kas cepat pameran dan seminar |
| TAM Konservatif | 7.541 fasilitas: 3.300 rumah sakit, 3.841 kampus, dan 400 pusat perbelanjaan [6] | 7.541 lokasi dikali tarif dasar Rp499.000 | **Rp3,76 miliar/bulan** atau **Rp45,16 miliar/tahun** |
| SAM Gedung Multilantai | 30% rumah sakit 990 Pro, 50% pusat perbelanjaan 200 Pro, 20% kampus 768 Starter | 1.190 paket Pro dan 768 Starter/bulan | **1.958 fasilitas** senilai **Rp2,16 miliar/bulan** |
| SOM Pendapatan Rata-rata Tahun 1 | Penetrasi 1,3 persen SAM pada rumah sakit [4], kampus, dan acara | 10 Pro, 15 Starter, dan 3 acara/bulan | **Rp26,89 juta/bulan** atau **Rp322,62 juta/tahun** |

## 7.5 Pemodelan Sensitivitas Kelayakan ROI Klien dan Dampak Inklusif

Dari sisi pembeli layanan, **Tabel 7** menyajikan **pemodelan sensitivitas kelayakan, bukan klaim empiris tunggal**, atas **Paket Pro Rp1.490.000 per bulan** terhadap beban staf informasi serta rambu **Rp10.000.000 per bulan** setara dua sif kalibrasi pilot. Klien berpotensi menghemat Rp1,15 juta hingga Rp1,71 juta pada Pro atau Rp2,14 juta hingga Rp2,70 juta pada Starter dibanding Mappedin Pro Rp2,64 juta hingga Rp3,20 juta per bulan tanpa *beacon* [18]. Dampak inklusif mencakup penurunan kecemasan [3], standar rumah sakit [4], efisiensi waktu 54,6 persen serta jarak 54,2 persen [14], dan daya temu kios [19] selaras SDGs 10 serta 11. Proyeksi tahun pertama pada 25 lokasi aktif dengan 300 sesi harian menghasilkan 225.000 sesi atau hemat 7.500 jam pengunjung per bulan.

Tabel 7. Pemodelan Sensitivitas Kelayakan ROI Klien Paket Pro terhadap Beban Operasional Rp10.000.000 per Bulan

| Skenario Sensitivitas | Asumsi Efisiensi | Manfaat per Bulan | Bersih per Bulan | BCR dan ROI |
|---|---|---|---|---|
| Konservatif | 20 persen | Rp2.000.000 | **Rp510.000** | BCR **1,34 kali** \| ROI **34 persen** |
| Moderat | 35 persen | Rp3.500.000 | **Rp2.010.000** | BCR **2,35 kali** \| ROI **135 persen** |
| Optimistis | 50 persen | Rp5.000.000 | **Rp3.510.000** | BCR **3,36 kali** \| ROI **236 persen** |

## 7.6 Tata Kelola AI, Failure Modes, dan Risk Register

Sesuai prinsip *Responsible AI*, kendali manusia dijaga melalui mitigasi risiko operasional pada **Tabel 8**.

Tabel 8. Matriks Tata Kelola AI, Failure Modes, dan Risk Register R01 hingga R05

| Kode | Dimensi dan Mode Kegagalan | Risiko | Kendali Pengaman dan Mitigasi Terpasang |
|---|---|---|---|
| R01 | Halusinasi *Voice AI* ruang fiktif atau mengabaikan filter kursi roda | Sedang / Tinggi | JSON terkunci *room_id* katalog; penolakan eksplisit; cadangan ketik serta filter manual |
| R02 | Akurasi ekstraksi *Vision AI* pada denah resolusi rendah dan ketergantungan berlebih | Sedang / Tinggi | Verifikasi *human-in-the-loop* wajib; keluaran AI sekadar draf awal |
| R03 | Anomali kompas logam 20 hingga 90 derajat dan ponsel nonbarometer | Tinggi / Sedang | Cadangan kamera lintas-OS, kalibrasi manual, pindah lantai satu ketukan |
| R04 | Sinyal ruang bawah tanah terputus atau lonjakan biaya kuota API | Sedang / Tinggi | *IndexedDB*, *A\**, dan darurat luring; pembatasan kuota API |
| R05 | Kekhawatiran privasi kamera AR dan pelacakan pasien | Rendah / Tinggi | Proses lokal tanpa unggah video; tanpa akun; analitik agregat UU PDP [5] |

## 7.7 Penutup dan Penegasan Keselarasan Tema

Secara keseluruhan, ARAHIN membuktikan bahwa rekayasa berpusat pada manusia di era AI berarti memadukan kecerdasan buatan secara terukur bersama algoritma *A\** luring yang deterministik, sehingga seluruh pengunjung memperoleh akses ruang dalam yang setara tanpa aplikasi maupun perangkat keras mahal.

# Daftar Pustaka

- [1] Kim dkk., *Building entry loss 61 dB*, IEEE AWPL, 2022, DOI: 10.1109/LAWP.2021.3123278.
- [2] Sampul dkk., *Wayfinding mal Manado Town Square*, JJOA 7 1, 2025, DOI: 10.37905/jjoa.v7i1.33241.
- [3] Harahap dkk., *Neuro-inclusive public interiors*, SINERGI 30 3, 2026, DOI: 10.22441/sinergi.2026.3.010.
- [4] Kemenkes RI, *Kepdirjen HK.02.02/D/476/2026 Juknis Wayfinding RS*, 2026.
- [5] Republik Indonesia, *UU Nomor 27 Tahun 2022 Pelindungan Data Pribadi*, 2022.
- [6] APPBI, Kemenkes RI, PDDikti, *Data RS, Kampus, dan Pusat Perbelanjaan*, 2023 hingga 2026.
- [7] Wibowo dkk., *Walking effort on stairs at ITB*, CEA, 2026, DOI: 10.13189/cea.2026.140511.
- [8] Republik Indonesia, *UU Nomor 8 Tahun 2016 Penyandang Disabilitas*, 2016.
- [9] Kementerian PUPR, *Permen PUPR Nomor 14 Tahun 2017 Kemudahan Bangunan*, 2017.
- [10] Syarlianti dkk., *Fire evacuation drill Bandung*, JAABE, 2023, DOI: 10.1080/13467581.2022.2145213.
- [11] StatCounter Global Stats, *Mobile OS Market Share Indonesia*, Oktober 2026.
- [12] DataReportal, *Digital 2026 Indonesia Report*, 2026.
- [13] Hidayati dkk., *NASA-TLX mobile AR BINUS*, ICIMTech, 2026, DOI: 10.1109/ICIMTech202671078.2026.11699024.
- [14] Agustia dkk., *Indoor routing UNIKOM*, INCITEST, 2024, DOI: 10.1109/INCITEST64888.2024.11121513.
- [15] Riady dan Kusuma, *BLE indoor BINUS*, JKSUCIS, 2022, DOI: 10.1016/j.jksuci.2021.09.005.
- [16] Irawan dan Yonathan, *ARCore SLAM Android*, IC-ITECHS, 2026, DOI: 10.32664/95x6rf53.
- [17] Ashraf dkk., *Floor identification*, ACM Comput. Surv. 57 1, 2024, DOI: 10.1145/3678878.
- [18] Capterra, *Mappedin Software Pricing*, capterra.com, 2026.
- [19] Gamal dan Romadhon, *Visibility and retail rent*, JPIF, 2023, DOI: 10.1108/JPIF-01-2022-0004.
