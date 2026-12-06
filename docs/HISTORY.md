# Project Change & Decision History — ARAHIN (Hackvidia Arkavidia 11.0)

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

### [2026-12-06 20:31 WIB] : `[DOKUMENTASI]` Revisi Diksi Natural v60: Penggantian 21 Frasa Kaku & Penyeragaman Istilah Inggris Familier Bercetak Miring (`95,0 / 100,0`)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/templates/appendix.html`, `docs/deliverables/NamaTim_LeanCanvas.html`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`, `docs/deliverables/MBOYZ_LeanCanvas.pdf`
  - `+ .agents/handoff/proposal-v60-diction/{brief.md,contract.md,status.json,coordinator-docs.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Atas tinjauan keterbacaan bersama user, seluruh frasa terjemahan kaku, pengulangan akar kata, dan singkatan terlalu padat pada Proposal, Lampiran, dan Lean Canvas diperbarui menjadi bahasa Indonesia natural yang memadukan istilah Inggris teknologi familier bercetak miring sesuai EYD V: `sinyal pita GPS` menjadi `sinyal frekuensi GPS`, padanan *non-visible disabilities* pada kemunculan pertama `disabilitas tak kasatmata`, `menunjuk ketiadaan penunjuk arah` menjadi `melaporkan ketiadaan penunjuk arah`, `beban jalan terasa` menjadi `persepsi beban berjalan`, `BEL beton/basemen` menjadi `Redaman basemen 61 dB`, seluruh `tembolok` diseragamkan ke *cache*, `niriklan` menjadi `tanpa iklan`, `nirsimpan` menjadi *zero-data-retention* atau `zero-retention` di SVG, `biaya pindah` menjadi *switching cost*, `medan bbox` menjadi *field bbox*, `berdeteksi format otomatis` menjadi `dengan deteksi format otomatis`, `pascapersetujuan` menjadi `setelah persetujuan eksplisit`, `batas tunggu` menjadi *timeout*, `cocok atau tolak` menjadi `cocok atau ditolak`, `dilekatkan ke graf koridor` menjadi `diselaraskan ke jalur koridor`, `pembaca layar` menjadi *screen reader*, `pralatih` menjadi *pretrained*, `pembungkus` menjadi `rilis` pada Gambar 4, `Peta awan gagal beton` menjadi `Peta daring terputus di gedung beton`, `daftar hasil cocok` menjadi `daftar hasil yang cocok`, penghapusan pengulangan `terdekat` pada Lampiran L-2 Layar 6, serta `mayoritas luas` menjadi `sebagian besar` dan `ekstrak awal` menjadi `ekstraksi awal` pada Lean Canvas.
  2. Pemeriksa independen `business-ops-manager` menyatakan **`PASS`** dengan skor rubrik resmi **`95,0 / 100,0`** atas `MBOYZ_Proposal.pdf` (`15.599.882` byte, `13` halaman, `Body=10`, `p02=270,77 mm`, `p11=240,61 mm`, `toc_count=32`, `link_count=67`, `0` LiberationSerif, `0` warna TNR nonhitam, `0` sisa 21 frasa lama, `0` `dkk.`, `exact_pixel_match=True` dengan `max_rgba_diff=0` pada p12 dan p13) dan `MBOYZ_LeanCanvas.pdf` (`330.756` byte, `1` halaman A4 Landscape `297,01 x 209,89 mm`, `0` overflow).

### [2026-12-06 20:11 WIB] : `[DOKUMENTASI]` Revisi Final Maksimal v59: Integrasi Pra-Validasi Wawancara Nyata 6 Des 2026, Penulis Penuh IEEE Tanpa dkk., Kontrak JSON & Token AI, Moat 3 Lapis, R06, & Uji Stres BEP (`94,6 / 100,0`)
- **Perubahan File/Folder:**
  - `+ docs/riset-masalah/04-transkrip-pravalidasi-wawancara.md`
  - `~ docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/NamaTim_LeanCanvas.html`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`, `docs/deliverables/MBOYZ_LeanCanvas.pdf`
  - `+ .agents/handoff/proposal-v59-maxscore/{brief.md,contract.md,status.json,coordinator-docs.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Mengarsipkan transkrip verbatim dua wawancara lapangan nyata 6 Desember 2026 ke `docs/riset-masalah/04-transkrip-pravalidasi-wawancara.md` beserta matriks anti-overclaim yang memisahkan temuan sahih dari segmen `[kurang jelas]` akibat derau latar.
  2. Mengintegrasikan pra-validasi primer tersebut secara jujur ke Bab 2.3 tanpa menebak nama mal dari ASR `TV` dan tanpa mengklaim persetujuan konsep pada menit `02:04` Video 2 yang kurang jelas, sekaligus memperluas skenario pengguna frekuensi tinggi kurir pesan-antar mal pada Bab 2.1, 2.3, Tabel 1 K1, Bab 5.1, Bab 7.5, dan *Lean Canvas*. Validasi lanjutan 8 pengunjung tambahan dan 3 pengelola gedung untuk uji kesediaan membayar tetap dijadwalkan sebelum *Hacking Day*.
  3. Menutup seluruh celah substansi rubrik Hackvidia 11.0 pada `NamaTim_Proposal.html`: pertahanan kompetitif 3 lapis Bab 3.2; skema JSON ketat Pilar 1 dan 2, estimasi biaya token `<Rp3.000/lantai` dan `~Rp15/kueri` setara Rp15.000/1.000 kueri dan Rp45.000/3.000 kueri, *timeout* 4 detik, alasan penolakan OCR/YOLO/Mask R-CNN dan *Web Speech API*, serta jalur migrasi model *self-hosted* domestik pada Bab 4.2; label `ARIA live region` pada Bab 5.1; GTM 3 tahap, target *churn* bulanan `<1,3 persen` atau retensi tahunan `>=85 persen`, dan uji stres BEP biaya tetap Rp8 juta pada `7 Pro` atau `20 Starter` di Bab 7.4; target spesifik **SDGs 10.2 dan 11.7**, efisiensi cetak rambu sementara, dan evaluasi waktu tempuh sebelum-sesudah di Bab 7.5; serta baris risiko baru `R06` *vendor lock-in* API pada Tabel 8.
  4. Memulihkan **seluruh nama penulis penuh IEEE tanpa `dkk.`** termasuk 6 penulis Ashraf `[18]` beserta singkatan jurnal baku IEEE pada seluruh 19 entri Daftar Pustaka `Times New Roman 12pt` spasi `1,5` dengan `padding-left: 26pt`.
  5. Memperbaiki temuan mikro terakhir pada `NamaTim_LeanCanvas.html`: mengubah `menunjuk tanpa rambu` menjadi `melaporkan ketiadaan rambu`, menambahkan target retensi tahunan `>=85%` / *churn* `<1,3%`, segmen `kurir pesan-antar`, estimasi `sekitar Rp15/kueri`, dan atribusi `Pra-validasi wawancara 6 Des 2026`.
  6. Pemeriksa independen `business-ops-manager` menyelesaikan audit `v59` berstatus **`PASS`** dengan skor presisi 0,1 poin **`94,6 / 100,0`** melonjak `+10,0` poin dari baseline `84,6`: Pemahaman Masalah `19,2/20`, Inovasi & Solusi `18,8/20`, Implementasi AI `19,1/20`, Kelayakan Bisnis `13,7/15`, Potensi Dampak `14,0/15`, dan Format `9,8/10`. `MBOYZ_Proposal.pdf` `15.599.736` byte (`13` halaman, `Body=10`, halaman 11 berakhir `240,61 mm` dengan sisa `30,99 mm`, `toc_count=32`, `link_count=67`, `0` LiberationSerif, `0` non-black TNR, `0` `dkk.`, `exact_pixel_match=True` dengan `max_rgba_diff=0` pada p12 dan p13); `MBOYZ_LeanCanvas.pdf` `330.772` byte (`1` halaman A4 Landscape `297,01 x 209,89 mm`, `0` overflow).

### [2026-12-06 19:41 WIB] : `[DOKUMENTASI]` Revisi Mutu Menyeluruh v58: Tuntas 12 Perbaikan P0 plus P1/P2 Audit Kata demi Kata, Judul Asli CrossRef IEEE, Diagram SVG, & Badge Layar 8 Jalur Tangga
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/templates/appendix.html`, `docs/deliverables/NamaTim_LeanCanvas.html`
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/wireframe-02-pengelola-dan-darurat.png`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`, `docs/deliverables/MBOYZ_LeanCanvas.pdf`
  - `+ .agents/handoff/proposal-v58-fixes/{brief.md,contract.md,status.json,ui-designer.out.md,coordinator-docs.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menuntaskan seluruh 12 temuan kritis P0 serta peningkatan P1 dan P2 dari audit forensik kata demi kata `proposal-word-audit` (termasuk verifikasi langsung 11 dari 11 DOI aktif `HTTP 200 OK` pada CrossRef API dan PDF primer) untuk memaksimalkan skor Preliminary Stage tanpa fabrikasi data survei primer.
  2. Memperbaiki tiga diagram SVG Proposal pada `NamaTim_Proposal.html`: menukar kronologi baris bawah `Gambar 4` menjadi `CP4 Jam 18-24` ke `Prototipe Final Siap Demo ITB` (`Video 5 menit & Pitch`) lalu `5 Ekspansi Pascakompetisi`; menghapus kata ganda `ke ke` serta menambahkan panah `log agregat` ke `Analitik Anonim UU PDP`, panah hijau `SSE` ke `Jalur Darurat`, dan pil `Suara Proksi API` pada `Gambar 2`; serta memurnikan seluruh ranting kausal dan sitasi `Gambar 1` Fishbone.
  3. Memperketat akurasi ilmiah dan anti-overclaim lintas bab: konteks basemen `1,5 GHz` pada `[1]`, penyebut `36 pengisi kuesioner` dari `49 partisipan` FGD dan label `ketiadaan penunjuk arah` serta `kadang` cemas pada `[3]`, rute luar ruang bertangga menanjak berhambatan Kampus ITB Ganesha pada `[7]`, konteks studi AR pencarian barang gudang kasus tersulit pada `[14]`, keseragaman paket GeoJSON 5 lantai `150 hingga 400 KB` atau `30 hingga 80 KB per lantai`, kejelasan biaya Starter `variabel Rp95.000 termasuk pemantauan Rp20.000` dan `biaya inferensi variabel`, satuan `1.000 kueri` dan `3.000 kueri` Voice AI beserta asumsi konservatif `2 menit per sesi`, target numerik evaluasi AI Bab 6.3 dengan kotak batas plus kalibrasi satu garis skala meter dan validator topologi graf, Pasal 56 UU PDP dengan API berbayar nirsimpan, `audio/mp4` iOS Safari, `speechSynthesis`, fallback penolakan izin Bab 5.1, GTM 1 lantai gratis dan mitigasi churn Bab 7.4, pelebaran kolom 5 Tabel 7 ke `29%`, serta perangkaian `38,4 persen variasi sewa ritel [19]`.
  4. Mengurutkan ulang sitasi IEEE menaik murni `[1]..[19]` dengan Capterra/G2 pada `[15]`, Riady `[16]`, Irawan `[17]`, dan Ashraf `[18]`, memindahkan seluruh 17 sitasi Bab 1 hingga 2 ke sebelum tanda baca sehingga tidak ada `[10]` orphan, serta memulihkan judul asli makalah terverifikasi CrossRef dengan nama jurnal miring dan `vol., no., hlm.` pada `Times New Roman 12pt` spasi `1,5`.
  5. Subagen `ui-designer` mengganti badge Layar 8 `Bebas Asap` menjadi `Jalur Tangga` di `build_gsm_wireframes.py` baris `2768` dan membangun ulang `wireframe-02-pengelola-dan-darurat.png` (`2960 x 1520` px, `661.686` byte). `templates/appendix.html` diseragamkan cetak miringnya dan mengganti `kerangka kerja rendah` menjadi `wireframe low-fidelity`. `NamaTim_LeanCanvas.html` disinkronkan pada `disabilitas tak kasatmata`, `228 m²`, target metrik `>=80%` tiba dan `room_id >=92%`, satuan `kueri`, opsi penyiapan awal, rentang rupiah, dan footer sumber.
  6. Menjalankan 1 putaran polesan mikro pasca-QA untuk melebarkan `padding-left` `ul.ref-list li` dari `20pt` ke `26pt` agar `[10]..[19]` lega, menghilangkan baris yatim `Gambar 1.` di awal halaman 2 isi, dan mengganti `2023-2026` menjadi `2023 hingga 2026` pada `[6]`. Subagen `business-ops-manager` menyatakan QA independen akhir **`PASS`** dengan skor **`92,2 / 100`** dan format **`9,7 / 10`** untuk `MBOYZ_Proposal.pdf` (`15.548.108` byte, `13` halaman, `Body=10`, halaman 11 berakhir `259,66 mm` dengan sisa `11,94 mm`, `toc_count=32`, `link_count=67`, `0` LiberationSerif, `0` non-black TNR leak, `exact_pixel_match=True` dengan `max_rgba_diff=0` pada p12 dan p13) dan `MBOYZ_LeanCanvas.pdf` (`329.708` byte, `1` halaman A4 Landscape `297,01 x 209,89 mm`).

### [2026-12-06 18:57 WIB] : `[DOKUMENTASI]` Pembaruan Tipografi Proposal v57: Seluruh Teks Hitam Murni #000000, Hierarki Judul 14/13/12pt, & Pita Lantai Perspektif 3D Layar 6 Seragam Layar 4
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/templates/appendix.html`
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/wireframe-02-pengelola-dan-darurat.png`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,coordinator-proposal.out.md,ui-designer-wireframe.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Mengubah seluruh warna teks judul bab, subbab, judul lampiran, prosa, keterangan tabel dan gambar, serta sel isi tabel pada `NamaTim_Proposal.html` dan `templates/appendix.html` menjadi hitam murni `#000000` dengan mempertahankan tautan klikabel biru `#1D4ED8`, bookmark PDF, serta teks putih header tabel gelap `#0F294A`.
  2. Menerapkan hierarki ukuran judul akademik yang tegas yakni Induk Bab `14pt` tebal, Anak Subbab `13pt` tebal, dan Isi Prosa `12pt` spasi `1,5` asli, serta menguji empiris ukuran font tabel dengan hasil `9pt` pas 10 halaman pada `264,16 mm` sedangkan `9,5pt` hingga `12pt` meluber menjadi 11 sampai 12 halaman dan melanggar batas maksimal 10 halaman teks Guidebook Hackvidia 11.0.
  3. Subagen `ui-designer` merombak jalur lantai pada Layar 6 di `build_gsm_wireframes.py` agar bentukan pita dan 5 chevron perspektif 3D-nya seragam dengan Layar 4 atas dalam gradasi hijau kedatangan `#44C488` hingga `#1F6E4A` menuju cincin elips di lantai kayu `R. 402`, sekaligus menambahkan `fill="none"` pada path centang putih agar artefak segitiga hitam hilang sepenuhnya.
  4. Subagen `business-ops-manager` menyelesaikan audit QA independen akhir berstatus **PASS** pada `MBOYZ_Proposal.pdf` berukuran `15.484.628` byte dengan `total_pages=13`, `toc_count=32`, `link_count=67`, nol kebocoran warna nonhitam di luar 67 tautan biru dan header gelap pada halaman 2 hingga 13, `liberation_hits=[]`, `margin_violations=[]`, serta `exact_pixel_match=True` dengan `channel_max_diff=[0, 0, 0]` pada halaman 12 dan 13.

### [2026-12-06 18:43 WIB] : `[DOKUMENTASI]` Audit & Perbaikan Menyeluruh Konsistensi Wireframe v56: Bahasa Rute Seragam, Sinkronisasi Spasial Lantai 4, Matematika Jarak & Analitik, Engsel Pintu, & Semantik Navbar
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,ui-designer-wireframe.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menyeragamkan bahasa visual garis rute di seluruh layar peta oleh subagen `ui-designer`: Layar 1, Layar 3 termasuk legenda solid, Layar 4 bawah, dan Layar 5 memakai pita rute solid `#D2532B` bercasing putih dengan chevron arah putih selaras Layar 8 yang memakai pita kuning `#F0B232` ber-chevron `#121F3D`, sementara Layar 6 mempertahankan jejak langkah tiba hijau `#1F6E4A` dengan 2 chevron kecil masuk pintu R.402.
  2. Menyelaraskan 100 persen topologi spasial Lantai 4 lintas Layar 3, Layar 4 atas, Layar 4 bawah, dan Layar 6: Layar 3 memindahkan `Lift L4` ke selatan koridor utama sehingga rute lurus utara `26 m` lalu tepat 1 belokan kanan 90 derajat `12 m` masuk pintu `R. 402`; minimap Layar 4 diubah ke mode *heading-up* vertikal sehingga `R. 401` di kiri dan `R. 402` di kanan 100 persen cocok dengan tampilan AR di atasnya; engsel pintu `R. 402` disamakan pada kusen jauh mengayun ke dalam di Layar 3, 4 atas, 4 bawah, dan 6; kompas Layar 4 atas diselaraskan menjadi `Kompas 90° T`.
  3. Menyelaraskan seluruh matematika jarak dan data analitik lintas 8 layar: Lantai 1 `22 m` pada Layar 5 ditambah Lantai 4 `38 m` pada Layar 2 dan 3 sama dengan tepat `60 m` pada Layar 1 dan 6; `26 m + 12 m = 38 m` pada Layar 3 dan 4; `14 m + 6 m = 20 m` pada Layar 6 dan 8; serta total analitik Layar 7 dikoreksi dari `420 Sesi` menjadi `154 Sesi` agar sama persis dengan jumlah 6 batang `18 + 24 + 29 + 22 + 42 + 19` berata-rata `25,7`.
  4. Memperbaiki semantik antarmuka dan detail mikro: mengganti ikon navbar slot `"map"` dari garis daftar ke ikon peta lipat `ico_map`, mengubah tab aktif Layar 8 dari `"user"` ke `"map"`, menghapus 3 titik karosel dekoratif `.s6-dots` pada Layar 6, menghapus tanda kutip ganda mentah pada transkrip Layar 2, memindahkan titik pengguna Layar 8 ke awal Koridor Selatan berkerucut arah lurus timur sejajar chevron `14 m`, serta merapikan langkah 2 menjadi `Belok kanan 6 m ke Tangga Timur`.
  5. Subagen `business-ops-manager` menyelesaikan audit QA independen akhir berstatus **PASS** terhadap `MBOYZ_Proposal.pdf` berukuran `15.459.961` byte dengan `total_pages=13`, `toc_count=32`, `link_count=67`, `liberation_hits=[]`, `margin_violations=[]`, `exact_pixel_match=True` dengan `channel_max_diff=[0, 0, 0]` pada halaman 12 dan 13, serta 0 temuan `rg` hygiene.

### [2026-12-06 17:02 WIB] : `[DOKUMENTASI]` Pembaruan Final v55: Logo ITS & Audit 4-Busur Sampul Bersih, Anyaman Rotan 3D, Header Menepi Simetris, Sistem Wireframe Seragam & Koreksi Geometri Jalur
- **Perubahan File/Folder:**
  - `+ docs/assets/logos/logo-its.png`
  - `~ docs/deliverables/build_cover_diorama.py`, `docs/deliverables/templates/cover.html`, `docs/deliverables/build_gsm_bands.py`
  - `~ docs/assets/gsm/bands/{cover-bg.png,header-band.png,header-band-appendix.png}`
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,coordinator-cover-header.out.md,ui-designer-wireframe.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menambahkan emblem resmi Institut Teknologi Sepuluh Nopember `docs/assets/logos/logo-its.png` mendampingi identitas `Tim MBOYZ · Institut Teknologi Sepuluh Nopember` pada `templates/cover.html`, mengaudit dan memperbaiki seluruh geometri atap dan gedung 4 busur pada `build_cover_diorama.py` termasuk `slanted_r`, `arched`, `sawtooth`, menara kaca putih, atap datar bawah kubah Busur 3, rantai Swing Ride, menara lampu stadion, serta memindahkan pohon sisi kiri Busur 2 ke `x=6.50` agar utuh di dalam bidang potong, meningkatkan keempat keranjang balon menjadi anyaman rotan 3D selang-seling, dan membatalkan tambahan air terjun sesuai arahan langsung user agar diorama busur tetap bersih.
  2. Menggeser isi kiri dan kanan pita running header pada `build_gsm_bands.py` menepi simetris `0.95 cm` agar selaras dengan komposisi header lembar wireframe.
  3. Subagen `ui-designer` menyatukan seluruh 8 layar pada `build_gsm_wireframes.py` ke dalam satu sistem desain ARAHIN Editorial Wayfinding yang konsisten anti-AI-slop berbasis kanvas Kertas `#F6F2E9`, peta `#EFEAE0`, panel folder-tab Kunyit `#FBE8B6`, bidang Midnight `#121F3D`, mode gelap darurat pada Layar 8, dan navbar kapsul gelap v49 seragam, sekaligus memperbaiki seluruh garis jalur rute pada Layar 3, Layar 4 atas dan bawah, Layar 5 dengan pintu geser `Lift Utama L1` menghadap koridor, Layar 6 hingga pusat lantai kayu R.402, serta arah kerucut evakuasi Layar 8 agar 100 persen melewati bukaan pintu tanpa menembus tembok.
  4. Subagen `business-ops-manager` menyelesaikan audit QA independen berstatus **PASS** terhadap `MBOYZ_Proposal.pdf` berukuran `15.452.619` byte dengan `total_pages=13`, `toc_count=32`, `link_count=67`, `liberation_hits=[]`, `margin_violations=[]`, `exact_pixel_match=True` dengan `channel_max_diff=[0, 0, 0]` pada halaman 12 dan 13, serta 0 kecocokan `rg` hygiene.

### [2026-12-06 16:02 WIB] : `[DOKUMENTASI]` Pembaruan Sampul Proposal v53: Latar Putih Potret Hikari dan Reza, Pemusatan Label Keranjang, & Tipografi Google Sans
- **Perubahan File/Folder:**
  - `~ docs/assets/team/{hikari.jpg,reza.jpg}`
  - `~ docs/deliverables/templates/cover.html`, `docs/deliverables/build_cover_diorama.py`, `docs/assets/gsm/bands/cover-bg.png`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{contract.md,status.json,coordinator.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menghapus latar potret `hikari.jpg` dan `reza.jpg` dengan segmentasi manusia `u2net_human_seg`, penghalusan tepi, serta pengurangan pantulan biru menjadi latar putih bersih `#FFFFFF` ukuran `662 x 828` px selaras `arya.jpg` dan `aditya.jpg`.
  2. Menyelaraskan posisi `.members-row` ke `top: 238.5mm` dan `.member-col` ke `height: 9.6mm` berpusat vertikal flexbox di `templates/cover.html` sehingga celah atas dan bawah pada keempat kartu keranjang seimbang dengan selisih di bawah `0,25 mm`.
  3. Mengganti seluruh tipografi sampul pada `cover.html` dan angka vertikal `2026` serta `L1..L4` pada `build_cover_diorama.py` ke font lokal **Google Sans**, merender ulang `cover-bg.png` 300 DPI, serta membangun ulang `MBOYZ_Proposal.pdf` yang lulus QA independen `business-ops-manager` (`PASS`, `pages=13`, `toc=32`, `links=67`, `margin_violations=[]`, `liberation_hits=[]`).

### [2026-12-06 15:50 WIB] : `[DOKUMENTASI]` Pembaruan Tim MBOYZ pada Sampul, Perbaikan Jarak Ikon Awan Diagram, Arah Pintu Layar 6, dan Redesign Anti-AI-Slop Layar 8 (v52)
- **Perubahan File/Folder:**
  - `+ docs/assets/team/{hikari.jpg,reza.jpg}`, `- docs/assets/team/{ica.jpg,nimah.jpg}`
  - `~ docs/deliverables/build_cover_diorama.py`, `docs/deliverables/templates/cover.html`, `docs/assets/gsm/bands/cover-bg.png`
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,ui-designer.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memperbarui foto potret 4:5 (`662 x 828` px) dan susunan anggota Tim MBOYZ pada sampul Proposal menjadi M. Hikari Reiziq R sebagai Ketua Tim bersama Ahmad Syauqi Reza, Arya Bisma Putra Refman, dan Aditya Reza Daffansyah, serta merender ulang `cover-bg.png` 300 DPI.
  2. Merapatkan jarak antara teks `Berjalan di server & cloud` dan ikon awan pada Gambar 2 di `NamaTim_Proposal.html` (`translate(215, 6)` dan jalur batas mulai `M 232 14`).
  3. Subagen `ui-designer` memperbaiki arah ayun pintu Ruang Rapat 402 pada Layar 6 agar membuka 65 derajat ke dalam ruangan dalam perspektif 1-titik nyata berfurnitur lengkap, sekaligus merombak total Layar 8 menjadi antarmuka peta navigasi gelap penuh bebas ruang kosong dan bebas kesan AI slop dengan satu banner belok mengambang, kontrol kompas sudut peta, serta bottom sheet bertimeline rapi.
  4. Subagen `business-ops-manager` melakukan QA independen berstatus **PASS** meliputi pemeriksaan visual sampul baru, diagram arsitektur, Layar 6, Layar 8, kedua PNG `2960 x 1520` px, serta audit PyMuPDF `MBOYZ_Proposal.pdf` (`pages=13`, `toc=32`, `links=67`, `exact_pixel_match=True` pada halaman 12 dan 13, nol `LiberationSerif`).

### [2026-12-06 15:25 WIB] : `[DOKUMENTASI]` Pemulihan Navbar Kapsul Gelap Minimalis Bersih Versi v49 di Seluruh 8 Layar (v51)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,ui-designer.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Atas permintaan langsung user untuk membatalkan variasi kotak pil dan label teks v50, subagen `ui-designer` mengembalikan `bottom_capsule_navbar` dan CSS `.s1-nav-*` persis ke tampilan bersih minimalis v49 dengan empat ikon garis putih rapi, garis penanda putih tipis per layar, serta FAB pin `#F0B232` tanpa stiker tambahan di seluruh delapan layar.
  2. Subagen `business-ops-manager` melakukan QA independen berstatus **LULUS VERIFIKASI** atas kedua PNG `2960 x 1520` px dan audit PyMuPDF `MBOYZ_Proposal.pdf` (`pages=13`, `toc=32`, `links=67`, `exact_pixel_match=True` pada halaman 12 dan 13, serta `liberation_hits=[]`).

### [2026-12-06 14:55 WIB] : `[DOKUMENTASI]` Penyeragaman Navbar Kapsul Gelap Bercekung di Seluruh 8 Layar Wireframe (v49)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,ui-designer.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Subagen `ui-designer` mengekstrak navbar kapsul gelap bercekung tengah-atas dengan FAB pin bulat `#F0B232` ke helper bersama `bottom_capsule_navbar` dan menerapkannya secara konsisten di bagian bawah seluruh delapan layar pada `build_gsm_wireframes.py`.
  2. Indikator aktif berganti sesuai layar aktif meliputi Beranda pada Layar 1, Voice AI pada Layar 2, Peta pada Layar 3, 5, dan 6, cincin sorotan putih-gelap pada FAB tengah Kamera AR pada Layar 4, serta Admin pada Layar 7 dan Layar 8 memakai kapsul `#1C2F5C` bertepi terang `#FAF7F0`; aksi kontekstual di setiap layar direlokasi rapi ke dalam kartu atau strip sheet agar tidak ada penumpukan bilah ganda maupun distorsi penyet.
  3. Subagen `business-ops-manager` melakukan QA independen berstatus **PASS** atas kedua PNG `2960 x 1520` px dan audit PyMuPDF `MBOYZ_Proposal.pdf` (`Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, `exact_pixel_match=True` pada halaman 12 dan 13, serta nol `LiberationSerif`).

### [2026-12-06 14:45 WIB] : `[DOKUMENTASI]` Perbaikan Wireframe v48: Navbar Kapsul Gelap Bercekung, Penghapusan Konektor Titik, Geometri Gedung 3D, & Anti-Penyet
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,ui-designer.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Subagen `ui-designer` memperbarui bilah navigasi bawah Layar 1 menjadi kapsul mengambang biru gelap `#121F3D` bercekung setengah lingkaran di tengah atas menampung tombol pin bulat `#F0B232`, empat ikon garis putih rapi, dan garis indikator aktif putih di bawah Home sesuai referensi pengguna.
  2. Menghapus seluruh konektor garis-titik di dalam layar (`pin_connector` disederhanakan menjadi spasi vertikal rapat `8 px`, serta `.s4-seam-pin` dan `.pin-bridge` dihapus), merapikan penempatan lencana agar tidak tumpang tindih, meluruskan proyeksi ketiga gedung Tower Sains pada Layar 1 agar muka depan tegak lurus serta atap menempel presisi pada tepi dinding, dan mengganti seluruh kemunculan `preserveAspectRatio="none"` dengan `xMidYMid slice` berpadanan `viewBox` piksel eksak agar Layar 6 beserta seluruh lingkaran tampil 1:1 tanpa penyet.
  3. Subagen `business-ops-manager` melakukan QA independen berstatus **PASS** atas kedua PNG `2960 x 1520` px dan audit PyMuPDF `MBOYZ_Proposal.pdf` (`Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, `exact_pixel_match=True` pada halaman 12 dan 13, serta nol `LiberationSerif`).

### [2026-12-06 14:35 WIB] : `[DOKUMENTASI]` Wireframe Neo-Editorial Ink-Outline v47, Proyeksi Isometrik 3D Nyata, Denah 2D Kontinu, & Penghapusan Jarak Kosong Antar Kartu
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,ui-designer.out.md,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Subagen `ui-designer` merombak tata letak seluruh delapan layar pada `build_gsm_wireframes.py` mengikuti bahasa desain neo-editorial bertinta `#121F3D` sesuai referensi pengguna (`media_1796541293058_bf41ece9.jpg`): latar vertikal dua-nada, lencana putus-putus tumpang tindih, konektor simpul tinta menautkan kartu rapat tanpa celah mengambang, kapsul navbar Layar 1 berpin `#F0B232`, direktori zig-zag Layar 2, kartu spesifikasi 3 ikon berpemisah vertikal pada Layar 5 dan 6, portal ringkas Layar 7, HUD evakuasi Layar 8, serta *Joined Split Pill CTA*.
  2. Mengoreksi proyeksi peta: Layar 3 dengan *toggle* `3D` aktif kini menampilkan denah ekstruksi isometrik `30 derajat` dengan dinding ganda serta furnitur 3D dan pita rute 3D `#D2532B`, sementara Layar 4 mini-map, Layar 5, dan Layar 8 menampilkan denah arsitektural 2D tampak atas berdinding koridor kontinu tanpa pulau terpisah.
  3. Subagen `business-ops-manager` memverifikasi QA independen (**PASS**) termasuk kesamaan piksel identik (`exact_pixel_match=True`) gambar `L-1`/`L-2` di dalam `MBOYZ_Proposal.pdf` (`Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, nol `LiberationSerif`, nol `Mushola`) terhadap kedua PNG `2960 x 1520` px.

### [2026-12-06 14:20 WIB] : `[DOKUMENTASI]` Peningkatan Bingkai Ponsel 3D Metalik Setara Proposal SIGAP pada Wireframe (v46)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:** Menyamakan mutu bingkai ponsel di `build_gsm_wireframes.py` dengan implementasi `C:\Users\arya4\SIGAP_PROYEK-SC\docs\final\aset\capture_framed_shots.py`: bezel gradien logam teranodisasi 145 derajat (`padding: 15px`, `594 x 1190` px, `border-radius: 58px`), dua cincin `inset box-shadow` untuk kilau tepi metalik serta ceruk hitam dalam, tiga tombol samping fisik di kiri-kanan, dan kilau lensa safir `radial-gradient` pada Dynamic Island, lalu memverifikasi kedua PNG (`2960 x 1520` px) serta `MBOYZ_Proposal.pdf` (`Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, nol `LiberationSerif`).

### [2026-12-06 14:10 WIB] : `[DOKUMENTASI]` Wireframe v45 Berfont Google Sans, Aset Hyper-Detail Anti-Slop, Layout Padat, dan Balon Udara Footer Utuh
- **Perubahan File/Folder:**
  - `+ docs/assets/fonts/google-sans-{400,500,600,700}.woff2`
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/{brief.md,contract.md,status.json,business-ops-manager.out.md}`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Mengunduh keempat berkas font **Google Sans** (`400`, `500`, `600`, `700` woff2) secara lokal ke `docs/assets/fonts/` dan menyematkannya melalui `@font-face` di `build_gsm_wireframes.py` untuk seluruh antarmuka ponsel Layar 1 hingga 8.
  2. Membebaskan `overflow: visible` pada `.sheet` dan `.gsm-ftr` agar balon udara origami 3D GSM menonjol utuh di atas pita footer di atas keranjang `Tim MBOYZ` tanpa terpotong seperti sebelumnya.
  3. Subagen `ui-designer` merombak aset dan tata letak seluruh delapan layar berdasarkan riset UX navigasi mobile serta keempat referensi aplikasi pengguna (fasad Tower Sains terperinci, orb Voice AI + kartu berilustrasi + floating capsule, denah CAD lengkap dengan meja rapat/sajadah musala/bilik toilet/tangga/jarak langkah, koridor AR 3D berpanel lampu plafon, lobi L1 + stepper lift, pintu isometrik R.402 + bento 2x2, bento KPI + QR 21x21 + analitik `#FBEBC4`, dan HUD radar darurat).
  4. Subagen `business-ops-manager` melakukan QA independen (**PASS**), memverifikasi kedua PNG `2960 x 1520` px, balon utuh tidak terpotong, nol `Mushola`, serta `MBOYZ_Proposal.pdf` (`Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, `liberation_hits=[]`, `margin_violations=[]`).

### [2026-12-06 13:52 WIB] : `[DOKUMENTASI]` Redesain Editorial Wireframe Selaras Cover Diorama, Header Band, Footer Band, dan GSM ARAHIN (v44)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ .agents/handoff/wireframe-gsm-phone/ui-designer.out.md`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Merombak ulang `build_gsm_wireframes.py` mengikuti gaya editorial bersih referensi user dengan menyelaraskan total seluruh elemen visual terhadap `header-band.png` termasuk pita chevron `#EEF3FA`, gedung 3D GSM, chevron Kunyit-Bata, pita `#151B3C`, dan medali crane Hackvidia; `footer-band.png` termasuk blok Bauhaus 4 kuadran, identitas `Tim MBOYZ · Institut Teknologi Sepuluh Nopember`, siluet skyline 3D bertingkat, serta motif keranjang balon; dan `cover-bg.png` termasuk diorama 3D *Tower Sains*, bukit kertas berlapis, balon origami, serta 11 ikon resmi GSM `docs/assets/gsm/icons/*.svg`.
  2. Mengganti bingkai ponsel berat dan kartu bertepi tebal dengan bingkai `#121F3D` tipis minimalis, kartu tonal tanpa border, lembar bawah putih melengkung tumpang tindih pada Layar 1, 3, 4, 5, dan 6, kartu destinasi berilustrasi 3D pada Layar 2, serta grafik batang vertikal berkapsul pada Layar 1 dan Layar 7.
  3. Menguji render kedua PNG `2960 x 1520` px pada 300 DPI dan membangun ulang `MBOYZ_Proposal.pdf` terverifikasi `Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, nol `LiberationSerif`, serta nol pelanggaran margin maupun ukuran kertas.

### [2026-12-06 13:42 WIB] : `[DOKUMENTASI]` Perbaikan Ikon Kategori Fishbone & Perombakan Wireframe Bergaya Aplikasi Nyata Anti-Slop (v43)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memperbaiki keempat ikon kategori pada `Gambar 1` Fishbone (`NamaTim_Proposal.html`): mengganti kotak kosong pada kategori 2 (`Perangkat & Perilaku`) dan 3 (`Arsitektur & Biaya`) menjadi ikon ponsel berlubang suara-tombol dan gedung berjendela 2x2-pintu serta mempertegas dua busur Wi-Fi pada kategori 1.
  2. Subagen `ui-designer` merombak total `build_gsm_wireframes.py` mengacu `ui-hifi/arahin-galeri-8-layar.png` dan `antislop-ui` menjadi tata letak aplikasi mobile nyata bebas pola kotak berulang dan tanpa label kurung siku (`[MIC]`/`[Pilih]` diganti ikon SVG asli, overlapping bottom sheets, segmented `2D | 3D`, denah arsitektural penuh dengan busur pintu, split AR 3D + peta mini, pintu isometrik 3D, QR vektor, dan bar analitik UU PDP).
  3. Subagen `business-ops-manager` melakukan QA independen (hasil **PASS**) terhadap kedua PNG `2960 x 1520` px dan `MBOYZ_Proposal.pdf` (`Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, nol `LiberationSerif`, nol `Mushola`).

### [2026-12-06 13:30 WIB] : `[DOKUMENTASI]` Pembaruan Wireframe Low-Fidelity Berbingkai Ponsel Tema Cover, Header, Footer, dan GSM ARAHIN (v42)
- **Perubahan File/Folder:**
  - `+ docs/deliverables/build_gsm_wireframes.py`
  - `~ docs/assets/wireframes/{wireframe-01-alur-pengunjung.png,wireframe-02-pengelola-dan-darurat.png}`
  - `~ docs/deliverables/templates/appendix.html`, `docs/deliverables/MBOYZ_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Subagen `ui-designer` merancang skrip Playwright `build_gsm_wireframes.py` untuk membangun ulang kedua lembar wireframe (`2960 x 1520` px) menggunakan bingkai ponsel nyata `#121F3D` ber-Dynamic Island, bilah status `09:41` + `5G`, home bar, tajuk bertuliskan `Tim MBOYZ · ARAHIN GSM`, footer Bauhaus skyline, serta skematik low-fidelity berpalet resmi GSM termasuk koreksi KBBI `Musala`.
  2. Subagen `business-ops-manager` melakukan QA independen (hasil **PASS**) terhadap kedua PNG dan `MBOYZ_Proposal.pdf` (`Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, nol `LiberationSerif`, nol `Mushola`, dan Lampiran `L-1`/`L-2` utuh dua halaman).

### [2026-12-06 13:13 WIB] : `[KONSEP/KEPUTUSAN]` Perubahan Nama Tim Menjadi Tim MBOYZ di Seluruh Berkas & PDF Submisi (v41)
- **Perubahan File/Folder:**
  - `+ docs/deliverables/MBOYZ_Proposal.pdf`, `+ docs/deliverables/MBOYZ_LeanCanvas.pdf`
  - `- docs/deliverables/digendongtitut_Proposal.pdf`, `- docs/deliverables/digendongtitut_LeanCanvas.pdf`
  - `~ docs/deliverables/{build_deliverables.py,build_gsm_bands.py,templates/cover.html,NamaTim_LeanCanvas.html,PROPOSAL_HACKVIDIA.md,LEAN_CANVAS.md,VIDEO_SCRIPT_AND_CHECKLIST.md}`
  - `~ docs/assets/gsm/bands/{footer-band.svg,footer-band.png}`, `README.md`, `CATATAN_REVISI.md`, `docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:** Mengubah seluruh identitas tim, default skrip generator, footer, cover, Lean Canvas, naskah panduan video, dan nama berkas PDF submisi dari `digendongtitut` menjadi `MBOYZ`, serta membangun ulang `MBOYZ_Proposal.pdf` terverifikasi `Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, nol `LiberationSerif`, dan `MBOYZ_LeanCanvas.pdf` tepat 1 halaman.

### [2026-12-06 11:35 WIB] : `[DOKUMENTASI]` Penyesuaian Proporsi Sirip Ekor Ikan Fishbone (v40)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/digendongtitut_Proposal.pdf`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:** Memperbesar tinggi sirip ekor bercabang menjadi `82px` lengkap dengan garis sirip halus agar seimbang proporsional terhadap kepala ikan `#0F294A` tanpa menabrak ranting horizontal; rebuild `v40` terverifikasi `Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`.

### [2026-12-06 11:32 WIB] : `[DOKUMENTASI]` Penyempurnaan Kepala Ikan & Jarak Panah Tulang Rusuk Fishbone (v39)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/digendongtitut_Proposal.pdf`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:** Memundurkan pertemuan rusuk merah dan hijau ke `x=360` agar terpisah bersih dari mata panah tulang punggung, serta membentuk siluet kepala ikan `#0F294A` dengan lengkung insang kiri, moncong tirus kanan, dan mata geometris ringkas; rebuild `v39` terverifikasi `Cover=1, Body=10, Total=13`.

### [2026-12-06 11:28 WIB] : `[DOKUMENTASI]` Penyelarasan Warna Header Biru Gelap Sampul, Penghapusan Celah Tepi Kanan, dan Redesain Fishbone Sejati (v38)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_bands.py`, `docs/assets/gsm/bands/header-band*.png`
  - `~ docs/deliverables/build_deliverables.py`
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menyesuaikan warna pita kanan `build_header_band_svg` dari `#22468C` menjadi `#151B3C` agar menyambung harmonis dengan warna awan bawah Sampul, serta menutup celah putih subpiksel tepi kanan dengan menambahkan `preserveAspectRatio="none"` pada `svg_open`, memperlebar bleed `.hdr-wrap img` dan `.ftr-wrap img`, dan menambahkan segel tepi kanan `page.draw_rect` di `stamp_per_page_balloons`.
  2. Mengubah `Gambar 1` di `NamaTim_Proposal.html` menjadi diagram Ishikawa *Fishbone* sejati berlatar transparan dengan sirip ekor kiri, tulang punggung horizontal, 4 tulang rusuk diagonal terbuka, 12 cabang horizontal beserta teks penyebab, pil kategori bernomor ringkas, serta kepala ikan `#0F294A`, dan mengatur lebar SVG ke `79%` agar akhir subbab `2.3` tetap utuh di halaman 2 isi sebelum Bab 3 di halaman 3 isi.
  3. Membangun ulang `digendongtitut_Proposal.pdf` (`v38`) terverifikasi `Cover=1, Body=10, Total=13`, `toc_count=32`, `link_count=67`, nol `LiberationSerif`, dan nol celah putih kanan.

### [2026-12-06 11:25 WIB] : `[DOKUMENTASI]` Gaya Sitasi IEEE Interaktif, Penghapusan Siluet Header, Penyelarasan KBBI/EYD V, dan Kohesi Naskah (v36)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_bands.py`, `docs/assets/gsm/bands/header-band*.png`
  - `~ docs/deliverables/build_deliverables.py`
  - `~ docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/PROPOSAL_HACKVIDIA.md`, `docs/deliverables/templates/appendix.html`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menerapkan gaya sitasi bernomor IEEE standar proposal teknik berupa superskrip klikabel `[1]..[19]` bertaut ke `#ref-1..#ref-19` pada `Daftar Pustaka` dengan tautan DOI/URL aktif serta memperbarui `merge_pdfs` + `attach_pdf_bookmarks` di `build_deliverables.py` berbasis PyMuPDF agar 67 tautan internal/eksternal dan 32 PDF Outline Bookmarks terjaga utuh.
  2. Menghapus siluet gelap bertingkat di belakang teks `PRELIMINARY PROPOSAL` dan emblem Hackvidia pada pita kanan `build_header_band_svg` (`build_gsm_bands.py`) sehingga pita kanan header tampil biru solid bersih.
  3. Menyelaraskan penulisan kata majemuk dan serapan sesuai KBBI/EYD V (*tak kasatmata*, *nonbarometer*, *nonkomersial*, *pascafinalisasi*, *pascakompetisi*, *tembolok luring*, *kendali pengaman*, *penyiapan awal*, *pemantauan*, *pusat perbelanjaan*, serta huruf miring untuk istilah asing teknis) dan menambahkan frasa penghubung antarkalimat/antarsubbab di seluruh Bab 1 hingga 7.
  4. Membangun ulang `digendongtitut_Proposal.pdf` (`v36`) terverifikasi tepat 13 halaman (`Cover=1, Body=10, Total=13`), `toc_count=32`, `link_count=67`, nol `LiberationSerif`, nol pelanggaran margin maupun karakter terlarang.

### [2026-12-06 11:02 WIB] : `[DOKUMENTASI]` Penyempurnaan Diksi Akademis Formal Menyeluruh pada Proposal dan Lampiran (v35)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/deliverables/PROPOSAL_HACKVIDIA.md`
  - `~ docs/deliverables/templates/appendix.html`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Mengaudit serta memperbaiki seluruh kata dan frasa bernada kolokial atau kurang profesional di `NamaTim_Proposal.html`, `PROPOSAL_HACKVIDIA.md`, diagram SVG, dan `templates/appendix.html`, antara lain mengganti *Sinkron penuh dengan Lean Canvas* menjadi *Selaras dengan rancangan pada Lean Canvas*, *HP murah* menjadi *ponsel terjangkau*, *meleset/buram* menjadi *bergeser/resolusi rendah*, *tolak jujur/apa adanya* menjadi *penolakan eksplisit/secara transparan*, *juknis* menjadi *petunjuk teknis*, *lengan pegal* menjadi *kelelahan lengan*, serta *via/plus/lewat* menjadi kata hubung formal *melalui/serta/disertai*.
  2. Membangun ulang `digendongtitut_Proposal.pdf` (`v35`) di Windows dengan hasil 13 halaman (`Cover=1, Body=10, Total=13`), nol `LiberationSerif`, nol pelanggaran margin maupun ukuran kertas, serta pratinjau halaman 1 hingga 10 tersusun rapi dan `Daftar Pustaka` selesai utuh di halaman 10.

### [2026-12-06 10:48 WIB] : `[DOKUMENTASI]` Penggantian Card Callout Persona Menjadi Satu Paragraf Prosa Alami (v33)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/deliverables/PROPOSAL_HACKVIDIA.md`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menghapus blok `.callout-persona` berbentuk card abu-abu bergaris kiri agar naskah tidak terkesan seperti kotak callout buatan AI maupun terpotong di peralihan halaman 2 ke 3, lalu menyajikannya sebagai satu paragraf prosa biasa `Contoh ilustrasi persona berbasis literatur.` di akhir subbab `2.3` berisi skenario Ibu Sari, Raka, serta batas fungsi audio sebagai alat bantu orientasi.
  2. Menyelaraskan teks di `PROPOSAL_HACKVIDIA.md` dan membangun ulang `digendongtitut_Proposal.pdf` (`v33`), terverifikasi halaman 2 selesai utuh di subbab `2.3`, halaman 3 dibuka langsung oleh `3. Deskripsi Solusi`, total 13 halaman (`Cover=1, Body=10, Total=13`), dan nol pelanggaran audit font maupun margin.

### [2026-12-06 10:40 WIB] : `[DOKUMENTASI]` Integrasi Revisi ARAHIN-revisi-v2.zip, Penghapusan Latar Buram Diagram Menjadi Transparan Penuh, dan Build Windows Final (v32)
- **Perubahan File/Folder:**
  - `+ CATATAN_REVISI.md`
  - `~ README.md`, `docs/PROJECT_CONCEPT.md`, `docs/MEMORY.md`, `docs/HISTORY.md`
  - `~ docs/deliverables/{NamaTim_Proposal.html,NamaTim_LeanCanvas.html,PROPOSAL_HACKVIDIA.md,LEAN_CANVAS.md,VIDEO_SCRIPT_AND_CHECKLIST.md,build_deliverables.py}`
  - `~ docs/deliverables/{digendongtitut_Proposal.pdf,digendongtitut_LeanCanvas.pdf}`
- **Ringkasan & Alasan Objektif:**
  1. Mengintegrasikan seluruh pembaruan berkas sumber dan naskah dari `ARAHIN-revisi-v2.zip` tanpa menimpa raster Windows GSM.
  2. Menghapus latar solid `#FFFFFF` pada seluruh kartu diagram (`Gambar 1..4`) maupun panel solid `#F2F6FA` pada `Gambar 3` dan `Gambar 4` serta kotak masker putih di `Gambar 2`, menggantinya menjadi transparan penuh `fill="none"` dengan batas tulang `Gambar 1` berhenti persis di tepi kartu dan jalur atas putus-putus `Gambar 2` terbelah rapi di kiri-kanan label sehingga tanda air halaman tembus serasi seperti `Proposal Overseas.pdf`.
  3. Membangun ulang `digendongtitut_Proposal.pdf` dan `digendongtitut_LeanCanvas.pdf` di Windows tanpa `ALLOW_LIBERATION`; terverifikasi 13 halaman (`Cover=1, Body=10, Total=13`), nol `LiberationSerif`, nol pelanggaran margin maupun ukuran, serta seluruh halaman isi dan lampiran memakai `Times New Roman`.

### [2026-12-06 11:30 WIB] — `[PERBAIKAN]` Penyempurnaan Isi Proposal terhadap Rubrik Preliminary
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`, `PROPOSAL_HACKVIDIA.md`, `NamaTim_LeanCanvas.html`, `LEAN_CANVAS.md`, `VIDEO_SCRIPT_AND_CHECKLIST.md`, `README.md`
- **Ringkasan & Alasan Objektif:**
  Koreksi kutipan Harahap dkk. 2026 (61,1 persen menunjuk minimnya penunjuk arah, 58,3 persen tidak nyaman atau cemas, n 49), judul rujukan Harahap, Sampul, Gamal, dan Kemenkes disesuaikan dengan sumber asli, titik impas dikoreksi menjadi 4 sampai 5 lokasi Pro atau 10 sampai 15 lokasi Starter, kurs asumsi dinyatakan, SOM dilabeli pendapatan rata-rata. Ditambah paragraf pemangku kepentingan, subbab 6.3 Evaluasi Kualitas Data dan Model, subbab 7.2 Analisis Kelayakan dan Skalabilitas, serta proyeksi dampak tahun pertama. Subbab Bab 7 dinomori ulang 7.1 sampai 7.7. Tabel dipindah ke Times New Roman 9 pt dan boleh terbagi antar halaman agar tetap 10 halaman isi.

---

### [2026-12-06 10:05 WIB] : `[DOKUMENTASI]` Perombakan Total Diagram Gambar 1 hingga Gambar 4 Setara Kualitas Proposal Overseas (v31)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memperbesar proporsi tipografi SVG `Gambar 1..4` dengan menyelaraskan `viewBox` selebar `500`, mengubah isi kartu proses menjadi putih polos `#FFFFFF` rata kiri dengan jarak baris lega serta ikon garis tipis ala Lucide di sudut kanan bawah tiap kartu.
  2. Menata ulang `Gambar 2` menyerupai arsitektur `Figure 4.1` lengkap dengan wadah server putus-putus, lapis eksekusi pengunjung penuh di bawah, dan kanal kiri bebas tumpukan garis panah; `Gambar 3` menjadi siklus tata kelola data 5 langkah plus spanduk `Gerbang Privasi Sebelum Tautan Aktif` menyerupai `Figure 4.2`; serta `Gambar 4` menjadi alur U-snake 2 baris plus jangkar awal-akhir `#0F294A` menyerupai `Figure 3.1`, lalu terverifikasi tetap `Body=10` halaman dan lolos audit nol pelanggaran.

### [2026-12-06 09:55 WIB] : `[DOKUMENTASI]` Penyederhanaan Desain Seluruh Diagram dan Tabel Mengikuti Gaya Minimalis Proposal Overseas (v29)
- **Perubahan File/Folder:**
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/deliverables/templates/appendix.html`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Merancang ulang seluruh 4 diagram SVG (`Gambar 1` Fishbone, `Gambar 2` Arsitektur Hibrida, `Gambar 3` Pipeline Data UU PDP, `Gambar 4` Linimasa 24 Jam Hacking Day) dan `.callout-persona` di `NamaTim_Proposal.html` agar seragam dan minimalis persis gaya `Proposal Overseas.pdf` tanpa kotak bingkai luar, memakai kartu membulat pastel lembut, garis tepi berwarna fungsional, grup putus-putus `#64748B`, kartu awal/akhir biru tua `#0F294A`, dan lencana status ringkas.
  2. Menyederhanakan gaya seluruh tabel isi (`Tabel 1..8`) dan tabel anotasi wireframe pada `templates/appendix.html` (`L-1`, `L-2`) memakai header `#0F294A` terpusat, sel putih polos tanpa warna selang-seling maupun lencana badge gelap, grid tipis seragam `#475569`, serta bingkai wireframe membulat putih polos, lalu memverifikasi hasil build 13 halaman (`Cover=1, Body=10, Total=13`) lolos audit nol pelanggaran.

### [2026-12-06 09:40 WIB] : `[DOKUMENTASI]` Finalisasi v27, Perluasan Segmen Biru Header Hingga Tepi Kanan dengan Jarak Tulisan Lega dan Mozaik Persegi Penuh 3x2 di Footer
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_bands.py`
  - `~ docs/assets/gsm/bands/{header-band,header-band-appendix,footer-band}.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memanjangkan segmen biru tua header sampai tepat ke tepi kanan halaman tanpa potongan segitiga di ujung kanan, memperluas jarak antara slogan ARAHIN dan panah kiri serta antara ujung segitiga Bata dan tulisan tahap proposal, sekaligus mempertahankan jarak simetris 2,54 cm antara logo kiri dan lingkaran bangau kanan.
  2. Mengisi penuh kolom paling kanan pada mozaik Bauhaus footer dengan ubin persegi penuh berlatar Kunyit dan Biru Lorong sehingga keseluruhan mozaik membentuk blok persegi 3 kolom x 2 baris yang rapi sebelum nama tim.

---

### [2026-12-06 09:35 WIB] : `[DOKUMENTASI]` Finalisasi v26, Mozaik Geometris Bauhaus di Kiri Footer serta Penyeimbangan Simetris 2,54 cm dan Arah Panah Kanan Header Powerline
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_bands.py`
  - `~ docs/assets/gsm/bands/{header-band,header-band-appendix,footer-band}.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Mengganti motif empat garis tangga dan tulisan vertikal `ITS 2026` di kiri footer pada `build_footer_band_svg` menjadi susunan mozaik geometris bergaya Bauhaus dengan seperempat lingkaran, lingkaran penuh, garis belang, serta segitiga diagonal dalam palet GSM.
  2. Menyelaraskan seluruh lima ujung segitiga Powerline header pada `build_header_band_svg` agar seluruhnya menghadap ke kanan termasuk ujung segmen biru di sisi kanan, serta menyamakan jarak tepi luar simbol kiri dan kanan menjadi persis 2,54 cm sejajar dengan margin isi dokumen dan memberi jarak baca setelah slogan.

---

### [2026-12-06 09:28 WIB] : `[DOKUMENTASI]` Finalisasi v24, Header Transisi Segitiga Powerline dengan Bangau dalam Lingkaran, Penghapusan Roller Coaster, Garis Judul Bab, dan Penyeimbangan Teks Basket
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_gsm_bands.py`
  - `~ docs/deliverables/build_cover_diorama.py`
  - `~ docs/deliverables/templates/cover.html`
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/assets/gsm/bands/{cover-bg,header-band,header-band-appendix}.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Merancang ulang `build_header_band_svg` memakai gaya transisi segitiga Powerline terminal Linux tanpa bingkai penutup bawah, menyeimbangkan komposisi kiri-kanan antara blok merek ARAHIN, kota mini di atas garis dasar lurus penuh, segitiga transisi Kunyit dan Bata, label tahap proposal, serta membungkus logo bangau origami dalam lingkaran putih krem agar kontras terhadap latar biru.
  2. Menurunkan `.members-row` di `cover.html` menjadi `top: 241.2mm` agar jarak teks terhadap tepi atas dan bawah kartu dalam basket seimbang, menghapus `mini_roller_coaster_3d` pada busur keempat di `build_cover_diorama.py` dengan mempertahankan komidi putar kuda-kudaan, kursi terbang, dan tenda karnaval, serta menghapus garis bawah warna pada `h1.bab` di `NamaTim_Proposal.html`.

---

### [2026-12-06 09:20 WIB] : `[DOKUMENTASI]` Finalisasi v23, Variasi Wahana Taman Bermain pada 4 Busur Sampul dan Penghapusan Tabel Identitas Duplikat Halaman 1 Isi
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`
  - `~ docs/deliverables/NamaTim_Proposal.html`
  - `~ docs/assets/gsm/bands/cover-bg.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memperkaya variasi bangunan pada keempat busur konsentris sampul dengan menambah wahana roller coaster lintasan melingkar 360 derajat berkereta 3 gerbong di busur keempat, wahana kursi terbang dan tenda karnaval di busur ketiga, komidi putar kuda-kudaan beratap belang di samping bianglala pada busur kedua, serta tenda karnaval mini di busur pertama.
  2. Menghapus tabel kotak `Identitas Karya dan Tim` dan peta navigasi dari awal `NamaTim_Proposal.html` agar halaman pertama isi langsung dibuka bersih oleh `1. Ringkasan Eksekutif`, lalu membangun ulang `digendongtitut_Proposal.pdf` berukuran 13 halaman terdiri atas 1 Cover, 10 halaman isi, dan 2 Lampiran dengan hasil audit nol pelanggaran.

---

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

### [2026-12-06 02:44 WIB] : `[DOKUMENTASI]` Finalisasi v22, Keranjang Anyaman Balon Udara Klasik dengan Kartu Nama di Tengah, Tali Tegas, dan Teks 2 Baris Tanpa ITS
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`
  - `~ docs/deliverables/templates/cover.html`
  - `~ docs/assets/gsm/bands/cover-bg.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memperjelas keempat tali gantungan balon menggunakan kontras gelap `BIRU_900` dengan serat terang agar terlihat tegas di atas awan biru maupun putih.
  2. Mengubah bentuk basket anggota menjadi keranjang anyaman bulat berkontur klasik lengkap dengan pinggiran bibir berwarna senada balon dan tekstur anyaman horizontal-vertikal yang terlihat jelas di keempat sisi mengitari kartu nama `Kertas Pure` di bagian tengah, selaras dengan desain keranjang balon udara langit atas dan footer.
  3. Menghapus baris `Teknologi Informasi · ITS` pada keempat kartu anggota di `cover.html` sehingga hanya menampilkan nama dan peran 2 baris terpusat rapi di dalam plakat keranjang, lalu membangun ulang `digendongtitut_Proposal.pdf` berukuran 13 halaman dengan hasil audit nol pelanggaran.

---

### [2026-12-06 02:36 WIB] : `[DOKUMENTASI]` Finalisasi v19, Penghapusan Angka dan Card Basket pada Balon Origami Diganti Keranjang Proporsional dan Teks Bersih di Awan Putih
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`
  - `~ docs/deliverables/templates/cover.html`
  - `~ docs/assets/gsm/bands/cover-bg.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menghapus lencana angka `01` hingga `04` pada keempat balon udara origami serta menghilangkan kartu gondola besar yang sebelumnya menggantung di bawah balon, lalu menggantinya dengan keranjang lipatan kertas origami kecil proporsional selaras gaya balon langit atas.
  2. Menata puncak awan putih depan agar menopang langsung teks nama, peran, dan program studi anggota secara bersih tanpa kotak card tambahan pada `cover.html`, lalu membangun ulang `digendongtitut_Proposal.pdf` berukuran 13 halaman dengan hasil audit nol pelanggaran.

---

### [2026-12-06 02:32 WIB] : `[DOKUMENTASI]` Finalisasi v18, Transformasi Profil Anggota Menjadi 4 Balon Udara Origami Pembawa Kartu Gondola Lipatan Origami 3D
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`
  - `~ docs/deliverables/templates/cover.html`
  - `~ docs/assets/gsm/bands/cover-bg.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menghapus bingkai foto bulat polos, garis putus-putus horizontal penghubung antaranggota, dan pil teks terpisah, lalu menggantinya dengan 4 balon udara origami faset 3D bernuansa Biru, Bata, Kunyit, dan Daun pada ketinggian selang-seling yang membingkai tiap foto dalam jendela oktagon lipatan kertas serta lencana belah ketupat origami `01..04`.
  2. Menghubungkan leher masing-masing balon origami dengan empat tali gantungan menuju kartu gondola lipatan origami 3D bersudut sayap samping dan lunas berwarna senada di bagian bawahnya, lengkap dengan penempatan teks vektor yang presisi terpusat di dalam kartu pada `cover.html`, lalu membangun ulang `digendongtitut_Proposal.pdf` berukuran 13 halaman dengan hasil audit nol pelanggaran.

---

### [2026-12-06 02:25 WIB] : `[DOKUMENTASI]` Finalisasi v16, Pemisahan Judul Tim ke Ruang Kertas Bebas Awan dan Pil Label Anggota Membulat pada Sampul
- **Perubahan File/Folder:**
  - `~ docs/deliverables/templates/cover.html`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memindahkan blok `.team-header` ke `top: 196.2mm` pada ruang kertas krem di bawah angka `6` dan busur `L1` agar judul `Tim digendongtitut` dan `Institut Teknologi Sepuluh Nopember` 100 persen bebas dari kontur awan biru.
  2. Membungkus nama, peran, dan program studi keempat anggota dengan kelas `.member-pill` membulat bernuansa `Kertas Pure` beserta warna peran yang diselaraskan dengan cincin potret masing-masing, menjaga kontras tinggi di atas awan bertingkat tanpa memotong lengkungan awan maupun menutupi bayangan kertas, lalu membangun ulang `digendongtitut_Proposal.pdf` dengan hasil audit nol pelanggaran.

---

### [2026-12-06 02:20 WIB] : `[DOKUMENTASI]` Finalisasi v15, Variasi Awan Kertas 3D Organik Asimetris Besar-Kecil dan Perbaikan Urutan Poligon Gugus Kanan
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`
  - `~ docs/assets/gsm/bands/cover-bg.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memecah ritme awan yang sebelumnya seragam menjadi 10 gugusan awan bervariasi dengan kontras radius besar hingga kecil secara tidak simetris serta menambahkan pulau awan tengah mandiri di antara anggota kedua dan ketiga, baik pada lapisan awan biru-putih maupun awan biru tua di dasar halaman.
  2. Memperbaiki helper `_cloud_cluster` agar selalu mengurutkan koordinat lingkaran dari kiri ke kanan sebelum membentuk poligon pengisi sehingga gugus awan sisi kanan tidak lagi memunculkan celah segitiga terlipat di dekat label anggota keempat, lalu membangun ulang `digendongtitut_Proposal.pdf` dengan hasil audit nol pelanggaran.

---

### [2026-12-06 02:16 WIB] : `[DOKUMENTASI]` Finalisasi v12, Persilangan Awan Bertingkat Diagonal di Bagian Tengah Sampul dan Bayangan Paper-Cut Ganda
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`
  - `~ docs/assets/gsm/bands/cover-bg.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memperbaiki efek bidang putih rata di bagian tengah belakang foto anggota dengan membatasi lebar dua awan putih terdepan agar hanya mengapung di kuadran bawah kiri dan kanan, sehingga empat lapisan awan biru menengah dan biru pucat saling menyilang membentuk lembah bertingkat tepat di tengah komposisi sesuai referensi.
  2. Memperkuat filter `cloud_bank_sh` memakai bayangan ganda multiarah lembut serta menurunkan sedikit punggung awan kiri belakang agar seluruh baris judul `Tim digendongtitut` terbaca bersih di ruang kertas hangat, lalu membangun ulang `digendongtitut_Proposal.pdf` dengan hasil audit nol pelanggaran.

---

### [2026-12-06 02:13 WIB] : `[DOKUMENTASI]` Finalisasi v10, Awan Bertingkat Diagonal di Belakang Potret Tim, Header Garis Lurus Sejajar, dan Penghapusan Jendela Footer Gelap
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`
  - `~ docs/deliverables/build_gsm_bands.py`
  - `~ docs/assets/gsm/bands/{cover-bg,header-band,header-band-appendix,footer-band}.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menata ulang `build_creative_team_stations` pada `build_cover_diorama.py` menjadi 8 lapisan awan kertas 3D bertingkat diagonal sehingga kontras dan kedalaman awan terasa alami mengalir di belakang 4 potret bulat anggota tanpa memaksa zona putih rata.
  2. Mengembalikan gaya header gedung 3D mini kotak-kotak dan blok kanan bersudut pada `build_header_band_svg` di `build_gsm_bands.py`, namun menyelaraskan seluruh bangunan dan pohon di atas satu garis dasar horizontal lurus yang solid serta menghapus tonjolan lengkung tengah dan garis putus-putus.
  3. Menghapus kisi jendela 2x2 pada dinding gelap depan `deep_front` di `build_footer_band_svg` sesuai umpan balik visual agar area skyline footer tampil bersih di samping tulisan `ARAHIN · HACKVIDIA 11.0`, lalu membangun ulang seluruh PNG 300 DPI serta memverifikasi `digendongtitut_Proposal.pdf` berukuran 13 halaman tanpa temuan pelanggaran audit.

---

### [2026-12-06 01:57 WIB] — `[DOKUMENTASI]` Finalisasi v8: Awan Kertas 3D Bertingkat Asimetris hingga Dasar Cover & Balon Udara 3D Berbeda Warna di Tiap Halaman (6 Palet GSM)
- **Perubahan File/Folder:**
  - `+ docs/assets/gsm/bands/balloon-{0..5}.{svg,png}` (6 varian warna balon udara 3D alfa transparan 300 DPI)
  - `~ docs/deliverables/build_cover_diorama.py`, `docs/deliverables/templates/cover.html`
  - `~ docs/deliverables/build_gsm_bands.py`, `docs/deliverables/build_deliverables.py`
  - `~ docs/assets/gsm/bands/{cover-bg,footer-band}.png`, `docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menghapus seluruh siluet gedung vertikal di bawah sampul serta pita warna terputus, dan menyatukan seluruh bagian bawah sampul menjadi **hamparan awan kertas 3D bertingkat asimetris (tidak sejajar)** dari gradasi `Langit/Biru` menuju awan depan `Kertas Pure` (memeluk 4 potret bulat Tim `digendongtitut`) lalu bertingkat kembali ke awan biru `Biru 100 -> Langit -> Biru Lorong -> Biru 900` hingga dasar halaman lengkap dengan kapsul pill bernuansa hangat `Kertas` untuk logo `ITB | HMIF ITB | Hackvidia 11.0`.
  2. Menambahkan sistem stempel presisi PyMuPDF (`stamp_per_page_balloons`) terkunci ke koordinat aktual `footer-band.png` sehingga **setiap halaman isi dan lampiran (`1..10`, `L-1`, `L-2`) menampilkan balon udara 3D timbul dengan warna GSM berbeda** (`Bata`, `Kunyit`, `Langit`, `Daun`, `Jambu`, `Biru Lorong`) tanpa memengaruhi font Times New Roman 12pt maupun margin 25,4 mm.

---

### [2026-12-06 01:46 WIB] — `[DOKUMENTASI]` Finalisasi v7: Pemisah Bomboland `Kertas`-on-`Kertas` Mulus, Header/Footer Arsitektur Kotak-Kotak, & Balon Udara 3D Timbul Berkeranjang Nomor Halaman
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`, `docs/deliverables/build_gsm_bands.py`, `docs/deliverables/build_deliverables.py`
  - `~ docs/assets/gsm/bands/{cover-bg,header-band,header-band-appendix,footer-band}.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Memperbaiki pemisah Bomboland *V-valley* pada Cover agar setia pada teknik kertas monokrom referensi Bomboland: memakai warna dasar `Kertas #F4EDE0` yang seragam dengan bidang atas (menghapus blok krem kusam dan menghapus persegi biru yang menyembul), dibentuk murni lewat bayangan 3D paper-cut halus serta ceruk lengkung biru kecil yang tertutup rapi di dalam lekukan V.
  2. Mengembalikan gaya arsitektur kotak-kotak 3D pada Running Header (mini-arc gedung 3D + blok sudut kanan ber-skyline gelap + Hackvidia Crane PNG murni tanpa card) dan Running Footer (skyline bertingkat 3 lapis kotak-kotak berjendela menyala).
  3. Menghapus pin tetesan air terbalik pada Running Footer dan menggantinya dengan ikon khas baru berupa **Balon Udara 3D poligonal yang menyembul keluar melewati batas atas pita footer** (berbasis PNG alfa transparan `21,0 x 2,15 cm` di dalam zona margin bawah `25,4 mm`) dengan keranjang anyaman `Kertas`/`Kunyit` di bagian bawah yang menampilkan nomor halaman dinamis (`1..10`, `L-1`, `L-2`) tepat di tengah.

---

### [2026-12-06 01:40 WIB] — `[DOKUMENTASI]` Finalisasi Desain v6: Balon Udara 3D & Burung Origami, Pemisah Bomboland V-Valley, Penyelarasan Warna Menyeluruh, & Gedung 3D pada Header/Footer
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`, `docs/deliverables/templates/cover.html`, `docs/deliverables/build_gsm_bands.py`
  - `~ docs/assets/gsm/bands/{cover-bg,header-band,header-band-appendix,footer-band}.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Mengisi ruang kosong langit pada Cover dengan 3 balon udara 3D poligonal kertas berkeranjang putih (`Bata`, `Kunyit`, `Langit`) dan 4 burung origami geometris (`Biru`, `Bata`, `Kunyit`, `Daun`) yang serasi dengan motif bangau origami Hackvidia 11.0.
  2. Mengganti pemisah antara cityscape atas dan blok profil anggota menjadi lengkung kubah ganda *V-valley* ala Bomboland dengan riak kontur `Langit`/`Biru Lorong` di ceruk tengah, sekaligus menyatukan tangga warna dari atas ke bawah secara harmonis (`Kertas` -> gradasi lembut `Parchment-Gold` tanpa batas patah -> `Kunyit` -> `Bata` -> `Biru Lorong` -> `Biru 900`) tanpa pita putih pemutus.
  3. Menghadirkan kembali bangunan 3D mini berwarna GSM pada Running Header (mini-arc lengkung + gelombang kanan Overseas & Crane PNG murni tanpa card) serta Running Footer (deretan bangunan 3D mini mengintip di balik gelombang lengkung `Bata/Biru/Biru 900` + pil nomor halaman + pin lokasi tetesan terbalik).

---

### [2026-12-06 01:30 WIB] — `[DOKUMENTASI]` Finalisasi Desain Hybrid v5: Cover `Kertas` 4-Arc + Bukit Kuning Potret Bulat + Gelombang Overseas Siluet Gedung & Pill Logo, Header Crane PNG Murni Tanpa Card
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`, `docs/deliverables/templates/cover.html`, `docs/deliverables/build_gsm_bands.py`
  - `~ docs/assets/gsm/bands/{cover-bg,header-band,header-band-appendix,footer-band}.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  Menggabungkan elemen favorit final user: mempertahankan bagian atas dan 4 busur 3D paper-cut berlatar `Kertas` hangat (v3), mempertahankan blok tim bukit lengkung `Kunyit` dengan 4 potret bulat asli Tim `digendongtitut` (ITS) terhubung garis lengkung S (Gambar 1), serta mengadopsi bahasa desain gelombang lengkung elegan ala `Proposal Overseas.pdf` (Gambar 2) dalam palet GSM ARAHIN — mengganti siluet hiu menjadi siluet gedung transparan halus di dalam gelombang biru tua pada Cover Footer, Running Header, dan Running Footer, menggunakan kapsul pill putih bulat penuh untuk 3 logo penyelenggara pada Cover, meletakkan Hackvidia Crane sebagai PNG transparan murni langsung di atas gelombang gelap Header tanpa card, serta mempertahankan pil nomor halaman bersih plus pin lokasi tetesan terbalik pada Footer.

---

### [2026-12-06 01:15 WIB] — `[DOKUMENTASI]` Perombakan Desain Lengkung Organik Latar Kuning `Kunyit` (Cover, Header, Footer) & Logo PNG Murni Tanpa Card
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`, `docs/deliverables/templates/cover.html`, `docs/deliverables/build_gsm_bands.py`
  - `~ docs/assets/gsm/bands/{cover-bg,header-band,header-band-appendix,footer-band}.png`
  - `~ docs/deliverables/digendongtitut_Proposal.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  Mengikuti 8 catatan estetika final user secara utuh: mengembalikan latar sampul ke tekstur kertas kuning `Kunyit #F0B232` hangat, mengganti seluruh ornamen tajam/kotak pada Cover, Header, dan Footer menjadi gelombang dan kurva lengkung organik (*lengkung-lengkung*), mengisi ruang kosong kanan atas sampul dengan gelombang lengkung warna GSM + awan kumulus 3D berlapis (11 awan berparalaks) + pin lokasi tetesan terbalik `Bata`, mengganti kartu kotak tim menjadi bukit kuning bergelombang dengan 4 medali potret bulat asli Tim `digendongtitut` (ITS) terhubung garis lengkung S, melepaskan seluruh logo (`ITB`, `HMIF ITB`, `Hackvidia 11.0`) dari card/kotak menjadi PNG transparan murni langsung di atas gelombang lengkung `Kertas`, serta menyederhanakan penunjuk halaman footer menjadi pil bulat bersih disandingkan simbol pin lokasi tetesan terbalik klasik.

---

### [2026-12-06 00:58 WIB] — `[DOKUMENTASI]` & `[FILE/FOLDER]` Finalisasi Header/Footer 3D Paper-Cut Senada Cover, Foto Asli Tim digendongtitut (ITS), & Pembersihan Total Placeholder
- **Perubahan File/Folder:**
  - `+ docs/assets/team/{arya.jpg,ica.jpg,nimah.jpg,aditya.jpg}` (4 potret 4:5 terkalibrasi dari `GDGOC-ITB`)
  - `+ docs/deliverables/digendongtitut_Proposal.pdf`, `docs/deliverables/digendongtitut_LeanCanvas.pdf`
  - `- docs/deliverables/NamaTim_Proposal.pdf`, `docs/deliverables/NamaTim_LeanCanvas.pdf` (menghapus PDF placeholder usang)
  - `~ docs/deliverables/build_gsm_bands.py`, `docs/deliverables/build_cover_diorama.py`, `docs/deliverables/build_deliverables.py`
  - `~ docs/deliverables/templates/cover.html`, `docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/NamaTim_LeanCanvas.html`
  - `~ docs/deliverables/PROPOSAL_HACKVIDIA.md`, `docs/deliverables/LEAN_CANVAS.md`, `docs/deliverables/VIDEO_SCRIPT_AND_CHECKLIST.md`
  - `~ docs/assets/gsm/bands/{cover-bg,header-band,header-band-appendix,footer-band}.png`
  - `~ README.md`, `docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Merancang ulang Running Header (`21,0 x 1,90 cm`, 300 DPI) agar menyatu erat dengan tema sampul 4-Arc 3D Paper-Cut: menghadirkan celah busur kertas 3D mini di bagian tengah memuat 7 massa gedung isometrik warna GSM bertumpuk dan pohon lipat `Daun`, rel putus-putus berujung simpul stasiun `Bata`, blok sudut kanan kertas 3D berlatar siluet skyline bertingkat, serta plakat miring `Kertas/Kunyit` untuk emblem Hackvidia 11.0.
  2. Merancang ulang Running Footer (`21,0 x 1,50 cm`, 300 DPI) menjadi skyline kertas 3D bertingkat 3 lapis berjendela menyala senada pita bawah sampul, dengan 4 garis lantai arsitektur plus label vertikal `ITS 2026` dan `Tim digendongtitut` di kiri, `ARAHIN · HACKVIDIA 11.0` di tengah, serta pelat nomor halaman miring `Kertas/Kunyit` (`1..10`, `L-1`, `L-2`) yang terhubung garis rute `Bata` ke pin pintu lengkung `Tujuan` resmi ARAHIN di kanan.
  3. Menyematkan 4 foto asli anggota **Tim digendongtitut (ITS)** ke dalam bingkai plakat stasiun sampul dan mengisi tuntas seluruh placeholder pada Cover, Proposal, Lean Canvas, naskah Markdown, dan default skrip build (0 placeholder tersisa, audit PyMuPDF bersih: tepat 10 halaman isi Times New Roman 12pt spasi 1,5, margin 25,4 mm, 0 LiberationSerif, Lean Canvas tepat 1 halaman).

---

### [2026-12-06 00:46 WIB] — `[DOKUMENTASI]` Pembaruan Final Sampul 4-Arc 3D Paper-Cut Cityscape Padat Bertumpuk & Direktori Stasiun Tim Wayfinding + Skyline 3D
- **Perubahan File/Folder:**
  - `~ docs/deliverables/build_cover_diorama.py`, `docs/deliverables/templates/cover.html`, `docs/deliverables/build_gsm_bands.py`
  - `~ docs/assets/gsm/bands/cover-bg.png`, `docs/deliverables/NamaTim_Proposal.pdf`
  - `- docs/assets/cover-arahin-atrium.jpg` (menghapus berkas sampul raster lama yang tidak lagi dipakai)
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  Mengikuti arahan kreatif final user: menghapus garis rute depan dan panah diagonal kanan atas, memindahkan Logo `Tumpuk` keluar dari lingkaran ke posisi resmi di sisi kiri wordmark `ARAHIN`, menyelaraskan kolom `2 0 2 6` vertikal dengan 4 busur sinyal kertas 3D (`L4` sampai `L1`), memadatkan keempat busur dengan lebih dari 45 massa bangunan 3D bertumpuk dan bervariasi (lapisan belakang dan depan meliputi mal, menara kaca, rumah sakit, kampus, kubah atrium, bianglala rotunda, jembatan langit, dan pepohonan 3D), serta mengganti baris medali bulat polos bawah dengan 4 plakat stasiun direktori tim bergaya `Simbol Aset` berikon GSM resmi di atas skyline kertas 3D bertingkat dengan jendela menyala dan dok logo ITB, HMIF ITB, serta Hackvidia 11.0.

---

### [2026-12-06 00:30 WIB] — `[DOKUMENTASI]` & `[KONSEP/KEPUTUSAN]` Penyelarasan Penuh GSM Resmi `ARKAVVV.zip`, Header/Footer 300 DPI Arsitektur Overseas, & Sampul 3D Paper-Cut Architectural Diorama
- **Perubahan File/Folder:**
  - `+ docs/assets/fonts/{hubot-sans,plus-jakarta-sans,atkinson-hyperlegible-mono}.woff2` (3 font SIL OFL 1.1 resmi GSM lokal)
  - `+ docs/assets/gsm/` (`logo-tumpuk-light.svg`, `logo-tumpuk-dark.svg`, 11 ikon pelat miring `icons/*.svg`, 4 vignette vektor flat Lean Canvas, serta pita master 300 DPI `bands/{cover-bg,header-band,header-band-appendix,footer-band}.png`)
  - `+ docs/deliverables/generate_gsm_art.py`, `docs/deliverables/build_gsm_bands.py`, `docs/deliverables/build_cover_diorama.py`
  - `~ docs/deliverables/templates/cover.html`, `docs/deliverables/templates/appendix.html`, `docs/deliverables/build_deliverables.py`
  - `~ docs/deliverables/NamaTim_Proposal.html`, `docs/deliverables/NamaTim_Proposal.pdf`
  - `~ docs/deliverables/NamaTim_LeanCanvas.html`, `docs/deliverables/NamaTim_LeanCanvas.pdf`
  - `~ docs/MEMORY.md`, `docs/HISTORY.md`
- **Ringkasan & Alasan Objektif:**
  1. Menyelaraskan seluruh identitas visual Proposal dan Lean Canvas secara penuh terhadap GSM resmi `ARKAVVV.zip` (Logo **Tumpuk** murni datar tanpa bayangan/gradien, palet resmi `Biru Lorong`, `Bata`, `Kunyit`, `Kertas`, `Daun`, `Langit`, `Jambu`, `Beton`, 11 ikon pelat miring `Simbol Aset`, serta font lokal `Hubot Sans`, `Plus Jakarta Sans`, `Atkinson Hyperlegible Mono`).
  2. Membangun Running Header (`21,0 x 1,90 cm`, 300 DPI) dan Running Footer (`21,0 x 1,50 cm`, 300 DPI) menggunakan arsitektur pita 300 DPI Chromium-SVG hasil bedah forensik `Proposal Overseas.pdf` sehingga tipografi GSM asli terender tajam tanpa jatuh ke Arial, lengkap dengan perbaikan `background: transparent` agar isi 10 halaman tidak tertutup, serta motif khas ARAHIN berupa pelat miring `Kertas/Kunyit` penunjuk nomor halaman tersambung rute `Bata` ke panah kompas AR putih (`1..10`, `L-1`, `L-2`).
  3. Merancang ulang Sampul Proposal menjadi **3D Layered Paper-Cut Architectural Diorama** (gaya diorama 3D bertingkat Bomboland di atas kertas `Kunyit #F0B232` bertekstur katun 300gsm) dengan bangunan mal dan fasilitas publik 3D isometrik bersisi miring plus jendela cekung, puncak atap kaca 3D origami berbendera `Tujuan`, patung graf 3D `A*` dan rotunda atrium, pepohonan kertas terlipat 3D, lembah cetak biru CAD tersembunyi di antara awan `Kunyit` depan dengan pita rute 3D `Bata/Kertas`, stempel bulat `Biru 900` kanan atas memuat Logo `Tumpuk` resmi, 4 medali tim melingkar, serta jangkar logo ITB, HMIF ITB, dan Hackvidia 11.0.
  4. Menyelaraskan `NamaTim_LeanCanvas.pdf` tepat 1 halaman A4 Landscape terhadap layout resmi `ARKAVVV.zip/Lean Canvas.png` dengan 4 vignette vektor flat serta mengoreksi kliping `Key Metrics`, label `GPS -61dB`, dan margin `81,0 hingga 85,2%`.

---

### [2026-12-05 18:25 WIB] — `[DOKUMENTASI]` & `[KONSEP/KEPUTUSAN]` Perombakan Proposal Juara 10 Halaman, Sampul Kreatif Konsep Gambar 5, Header/Footer Editorial, dan Audit QA Independen
- **Perubahan File/Folder:**
  - `+ docs/assets/cover-arahin-atrium.jpg` (artwork sampul full-bleed resolusi cetak 1792x2400 px berbasis perspektif worm's-eye fisheye Gambar 5 dengan transformasi cetak biru 2D ke atrium 3D)
  - `+ docs/assets/logos/logo-hackvidia-crane.png`, `logo-hmif-itb.png`, `logo-itb.png` (ekstraksi emblem transparan resmi dari Guidebook Hackvidia 11.0)
  - `+ docs/deliverables/build_deliverables.py`, `docs/deliverables/templates/cover.html`, `docs/deliverables/templates/appendix.html`
  - `~ docs/deliverables/PROPOSAL_HACKVIDIA.md`, `NamaTim_Proposal.html`, `NamaTim_Proposal.pdf`
  - `~ docs/deliverables/LEAN_CANVAS.md`, `NamaTim_LeanCanvas.html`, `NamaTim_LeanCanvas.pdf`
  - `~ docs/deliverables/VIDEO_SCRIPT_AND_CHECKLIST.md`, `WIREFRAME_LOW_FI.md`
  - `~ docs/PROJECT_CONCEPT.md`, `README.md`, `docs/MEMORY.md`, `docs/HISTORY.md` (termasuk perbaikan sisa judul lama `DIMANAI` pada baris 1)
- **Ringkasan & Alasan Objektif:**
  1. Meningkatkan struktur proposal berdasarkan analisis benchmark `4 IT 1 ELEKTRO_NUSAQC_PROPOSAL.pdf`, `Proposal Overseas.pdf`, dan pola pemenang Hackvidia/nasional menjadi tepat **10 halaman teks inti** pada **Times New Roman 12pt spasi 1,5 asli** (`C:\Windows\Fonts\times*.ttf`, `0` kemunculan `LiberationSerif`, margin tepat `25,4 mm` empat sisi) lengkap dengan 8 tabel editorial ramping, 4 diagram SVG vektor inline (`Fishbone`, `Arsitektur Hibrida`, `Pipeline Data UU PDP`, `Roadmap 4 Checkpoint 24 Jam`), Kotak Identitas, 2 Persona Sintetis Inklusif, pemodelan TAM/SAM/SOM + BEP + Sensitivitas ROI, Risk Register R01 hingga R05, serta tepat 15 rujukan Daftar Pustaka pada 12pt spasi 1,5 dengan paritas sitasi 1-ke-1 tanpa sitasi yatim.
  2. Membangun desain Cover Full-Bleed berbasis Gambar 5, Running Header (`18 mm`), Running Footer (`14 mm`) dengan *Signature Page Badge* (`1..10`, `L-1`, `L-2`) plus Chevron Kompas AR ARAHIN, Watermark `3,5%`, serta 2 halaman penuh Lampiran Wireframe yang mengadaptasi kualitas editorial `Proposal Overseas.pdf` secara patuh penuh terhadap aturan margin 1 inci Hackvidia 11.0.
  3. Menerapkan seluruh perbaikan audit QA independen: mengganti FCM pada alur nol-instalasi menjadi WebSocket/SSE sesi tab aktif plus tombol darurat luring agar kompatibel iOS Safari, menambahkan `DeviceOrientationEvent.requestPermission` dan `MediaRecorder` ke Gemini Audio, memperjelas keluaran Vision AI skala 0 hingga 1000 plus adjacency list untuk kelayakan CP1 6 jam, mengoreksi atribusi sitasi `Ashraf dkk. 2024`, menyinkronkan biaya variabel Starter (`+Rp20.000` cadangan monitoring = tepat `Rp95.000`) beserta kuota dasar Voice AI 1.000 sesi dan rentang penghematan `44 hingga 84 persen` lintas Proposal, Lean Canvas, Video Script, dan Konsep Produk.

---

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

## 2026-12-06 Revisi Mutu Proposal terhadap Rubrik Juri
- Berkas: deliverables/NamaTim_Proposal.html, PROPOSAL_HACKVIDIA.md, build_deliverables.py, LEAN_CANVAS.md, NamaTim_LeanCanvas.html, VIDEO_SCRIPT_AND_CHECKLIST.md, README.md, PROJECT_CONCEPT.md, MEMORY.md.
- Alasan: Gemini 2.5 Flash berstatus legasi sehingga diganti Gemini Flash seri 3.x lewat adaptor; judul Ashraf dkk. 2024 dikoreksi; angka kota dan harga Mappedin diberi sumber; atribusi galat GPS 10 hingga 30 meter dilepas dari Kim dkk.; ditambah model posisi dan batas akurasi, validator graf, persetujuan suara dan transfer data UU PDP, UU 8 2016, Permen PUPR 14 2017; BEP video disinkronkan; judul bab 12pt; build memiliki ALLOW_LIBERATION untuk pratinjau.
