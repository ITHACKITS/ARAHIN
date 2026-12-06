# Desain UX dan Wireframe Low-Fidelity ARAHIN

Dokumen ini merangkum alur kerja pengguna dan kerangka *wireframe low-fidelity* untuk kebutuhan Bab 5 dan Lampiran Proposal resmi Hackvidia Arkavidia 11.0 sesuai ketentuan Guidebook halaman 9.

## 1. Alur Utama Pengunjung Menemukan Lokasi Tujuan

![Wireframe Low-Fidelity Alur Utama Pengunjung](../assets/wireframes/wireframe-01-alur-pengunjung.png)

1. **Layar 1, Akses Tautan Lokasi:** Pengunjung membuka tautan ruang atau kode QR lobi di peramban ponsel tanpa menginstal aplikasi. Paket peta tersimpan otomatis ke cache luring peramban, lalu pengunjung memilih titik mulai di Pintu Utama Lantai 1 atau mengetuk posisinya di peta.
2. **Layar 2, Pencarian Tujuan via Voice AI:** Pengunjung mengetik atau mengucapkan kebutuhan ruang maupun fasilitas dalam bahasa Indonesia. *Voice AI* mencocokkan maksud ke daftar ruang terdaftar beserta filter aksesibilitas seperti rute ramah lift tanpa tangga biasa.
3. **Layar 3, Peta Spasial 2D dan 3D Sederhana:** Menampilkan pratinjau jalur algoritma `A*` di atas peta dengan tombol pengalih `2D` ke dinding dan bukaan pintu `3D` sederhana serta pemilih lantai.
4. **Layar 4, Panduan Arah Kamera Layar Terbelah:** Saat ponsel diangkat menghadap lorong, paruh atas menampilkan umpan kamera peramban dengan panah arah dan tombol pindai papan ruang sebagai opsi pasca-MVP untuk pengecekan posisi, sementara paruh bawah menampilkan peta mini sinkron.

## 2. Transisi Lantai, Konfirmasi Tiba, Portal Pengelola, dan Mode Jalur Darurat

![Wireframe Low-Fidelity Transisi Lantai, Portal Pengelola, dan Jalur Darurat](../assets/wireframes/wireframe-02-pengelola-dan-darurat.png)

5. **Layar 5, Peta Penuh Hemat Daya dan Transisi Lantai:** Saat ponsel ditundukkan, kamera dijeda otomatis untuk menghemat baterai dan mengurangi kelelahan lengan. Di depan lift atau tangga, tombol satu ketukan **Sudah Tiba di Lantai Tujuan** menyambung rute pada lantai baru tanpa memerlukan chip barometer.
6. **Layar 6, Konfirmasi Tiba di Lokasi Tujuan:** Menampilkan sudut pintu masuk tujuan pada visual ruang, informasi fasilitas terdekat, dan tombol berbagi tautan lokasi.
7. **Layar 7, Portal Pengelola:** Pengelola mengunggah gambar denah agar *Computer Vision* mengekstrak draf ruang dan pintu untuk diverifikasi manual, membuat tautan/QR tiap ruangan, serta melihat ringkasan lokasi paling dicari secara anonim sesuai UU PDP 2022.
8. **Layar 8, Mode Pendukung Jalur Keluar Darurat:** Akses cepat kontras tinggi yang memblokir lift, memberi peringatan berlindung saat guncangan gempa aktif, dan menghitung rute lokal luring menuju Tangga Darurat terdekat hingga Titik Kumpul.
