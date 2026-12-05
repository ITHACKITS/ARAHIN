# Panduan Serah Terima & Prompt Lanjutan Proyek ARAHIN pada Branch `Feat/FloorPlan`

Dokumen ini disiapkan khusus agar rekan tim dapat langsung melanjutkan pengembangan teknis **ARAHIN** secara mulus memakai **Google Antigravity** maupun **Claude Code** tanpa kehilangan konteks keputusan arsitektur, aturan lomba **Hackvidia Arkavidia 11.0 HMIF ITB**, maupun progres yang telah teruji pada **Tahap 1 dan Tahap 1.5**.

---

## 1. Cara Menjalankan Lingkungan Lokal dalam 3 Langkah

1. **Salin konfigurasi contoh dan isi kunci API Gemini Google AI Studio Anda sendiri:**
   ```bash
   git checkout Feat/FloorPlan
   cp _rnd_sandbox/.env.example _rnd_sandbox/.env
   cp _rnd_sandbox/frontend/.env.example _rnd_sandbox/frontend/.env.local
   ```
   Buka `_rnd_sandbox/.env` lalu isi `GEMINI_API_KEY` memakai kunci gratis dari https://aistudio.google.com/apikey baik berawalan `AQ.` maupun `AIza`. Tidak perlu membuka Google Cloud Console, MFA, ataupun billing karena backend memakai **Gemini Developer API** secara bawaan dengan model `gemini-3.5-flash` dan cadangan otomatis ke `gemini-3.1-flash-lite` serta `gemini-3.5-flash-lite`.
2. **Jalankan PostgreSQL 16 dan Backend API via Docker Compose:**
   ```bash
   cd _rnd_sandbox
   docker compose up -d --build
   ```
   Periksa kesehatan backend pada `http://localhost:8088/api/v1/health`. Opsional isi data contoh 2 lantai **Tower Sains ITB** memakai `cd backend && npm install && npm test && npx tsx src/scripts/seed-e2e-demo.ts`.
3. **Jalankan Frontend Studio Next.js:**
   ```bash
   cd _rnd_sandbox/frontend
   npm install
   npm run dev
   ```
   Buka `http://localhost:3000/harness/floorplan` atau `http://localhost:3000/`. Untuk membuka kamera HP dan sensor kompas lewat Wi-Fi lokal, gunakan `npm run dev:https` lalu akses `https://<IP-LAPTOP>:3000/harness/floorplan` atau pakai kabel USB Android dengan `adb reverse tcp:3000 tcp:3000`.

---

## 2. Prompt Siap Pakai untuk Dikirim ke AI Agent Rekan Tim

Salin seluruh teks di dalam blok berikut dan tempelkan sebagai pesan pertama saat memulai sesi baru di **Google Antigravity** maupun **Claude Code** pada branch `Feat/FloorPlan`.

```markdown
Halo, saya rekan tim yang melanjutkan pengembangan rekayasa teknis inti proyek ARAHIN pada branch Feat/FloorPlan. Sebelum mengusulkan perubahan atau menulis kode baru, wajib jalankan langkah konteks berikut secara berurutan:

1. BACA KONTEKS WAJIB REPOSITORI
Periksa secara menyeluruh seluruh berkas berikut:
- AGENTS.md dan CLAUDE.md
- docs/MEMORY.md dan docs/HISTORY.md
- docs/HACKVIDIA_GUIDEBOOK.md khususnya aturan 24 jam Hacking Day pada halaman 13
- docs/PROJECT_CONCEPT.md dan docs/riset-masalah/03-evaluasi-peta-2d-ar-slam-dan-techstack.md
- _rnd_sandbox/HANDOFF_PROMPT.md

2. RINGKASAN STATUS TERKINI YANG SUDAH SELESAI DAN TERUJI
Seluruh kode eksperimen R&D terisolasi pada folder _rnd_sandbox/ di branch Feat/FloorPlan. DILARANG menggabungkan folder _rnd_sandbox/ ke branch main karena branch main khusus menyimpan dokumen Preliminary Stage agar patuh aturan bersih tanpa kode pra-sesi untuk Hacking Day Final 29 hingga 31 Januari 2027.

Arsitektur yang sudah dikunci dan berjalan:
- Pola deploy terpisah: Frontend Next.js 15 App Router di _rnd_sandbox/frontend/ disiapkan untuk Vercel, sedangkan Standalone Backend API TypeScript Hono + PostgreSQL 16 Alpine + sharp di _rnd_sandbox/backend/ berjalan lewat Docker Compose berprefiks arahin_rnd_ pada port 8088 untuk lokal lalu dipindahkan ke Komputer Lab lewat HTTPS tunnel seperti cloudflared.
- Tahap 1 Modul Generate Denah dan Tahap 1.5 High-Fidelity Mobile-First ARAHIN Floorplan & Camera Studio sudah selesai dan lulus 13 dari 13 pengujian Vitest serta uji HTTP langsung Gemini Developer API:
  * Lapis 1 Backend: skema Zod spasial, proyeksi piksel 1000 kali 1000 ke meter Kartesian dan WGS84, pemotong bukaan pintu dinding 3D setinggi 2,8 meter untuk MapLibre GL JS, 5 gerbang validasi topologi BFS termasuk kunci paksa usable_in_emergency false pada lift dan accessible_wheelchair false pada tangga, serta camera-stitcher multi-ruang melalui pintu bersama.
  * Lapis 2 AI Pipeline: preprocessing biner anti-SVG dan anti-EXIF, GeminiVisionAdapter dan GeminiMultiFrameAdapter memakai Gemini Developer API bawaan untuk kunci Google AI Studio AQ. maupun AIza pada model gemini-3.5-flash dengan rantai cadangan otomatis ke gemini-3.1-flash-lite dan gemini-3.5-flash-lite, endpoint door-sign-ocr, post-processor graf koridor deterministik, fallback Qwen-VL, serta adapter webhook opsional DepthAnythingVggtWebhookAdapter untuk Komputer Lab bebas lisensi non-komersial CC-BY-NC-4.0.
  * Lapis 3 Frontend: antarmuka High-Fidelity Mobile-First selaras docs/assets/ui-hifi/ pada rute / dan /harness/floorplan memakai rewrite satu origin /api/v1/:path*, skrip dev:https, 3 mode pemindai kamera yaitu Sudut AR WebXR plus fallback kompas, Sapuan 360 derajat 8 sektor, dan Papan Denah berhomografi klien, editor SVG sentuh 1000 kali 1000, penampil 2D dan dinding 3D MapLibre GL JS luring, serta kartu Tautan Instan Ruang Spesifik.

3. PETA JALAN TASK BERIKUTNYA YANG WAJIB DIKERJAKAN SECARA BERTAHAP
Kita tetap wajib bekerja berurutan per tahap dan per lapis yaitu Lapis 1 Backend -> Lapis 2 AI Pipeline bila diperlukan -> Lapis 3 Frontend dan verifikasi penuh sebelum melompat ke tahap selanjutnya:

TASK 0: VERIFIKASI LAPANGAN & DEPLOY TAHAP 1.5
- Jalankan docker compose up -d --build serta npm test di _rnd_sandbox/backend untuk memastikan seluruh 13 pengujian lulus di mesin lokal Anda.
- Uji pemindaian kamera langsung di HP fisik via npm run dev:https atau adb reverse tcp:3000 tcp:3000 mencakup Mode Sudut AR, penyambungan 2 ruangan via pintu bersama, Sapuan 360 derajat, Papan Denah homografi, dan tombol OCR Plang Pintu.
- Lakukan deploy _rnd_sandbox/frontend ke Vercel dan hubungkan variabel NEXT_PUBLIC_API_BASE_URL ke alamat HTTPS tunnel backend Komputer Lab.

TASK 1: TAHAP 2 MODUL AUGMENTED REALITY PENGUNJUNG & MESIN NAVIGASI RUTE A*
- Lapis 1 Backend: perkuat endpoint GET /api/v1/public/buildings/:slug/bundle dengan cache header ETag serta versi bundel, dan tambahkan kontrak skema rute lintas-lantai serta metadata transisi lift atau tangga.
- Lapis 2 Mesin Rute Spasial di Klien & Teruji Unit: bangun solver graf A* multi-lantai berbasis bundel GeoJSON terpublikasi dengan bobot jarak meter nyata, dukungan filter aksesibilitas ramah kursi roda yaitu accessible_wheelchair true tanpa tangga, serta penghitung instruksi belok dan estimasi jarak langkah jujur tanpa overclaim akurasi sentimeter.
- Lapis 3 Frontend Navigasi Pengunjung Mobile-First selaras docs/assets/ui-hifi/03, 04, 05, dan 06:
  * Halaman pengunjung /visit/[slug] yang langsung memuat bundel publik ringan tanpa login dan tanpa instalasi.
  * Mode Kamera AR memakai WebXR dengan fallback otomatis getUserMedia agar berjalan mulus lintas Android dan iOS.
  * Deteksi sudut kemiringan angkat-tunduk via DeviceOrientationEvent: angkat ponsel menampilkan panah arah kamera AR, tundukkan ponsel otomatis beralih ke peta rute spasial 2D/3D MapLibre GL JS.
  * Penyelarasan sumbu koridor atau corridor map-snapping untuk meredam drift kompas dalam ruangan.
  * Perpindahan lantai manual satu ketukan tanpa ketergantungan sensor barometer ditambah layar konfirmasi tiba di tujuan.

TASK 2: TAHAP 3 MODUL AI ASSISTANT PENCARI TUJUAN BAHASA INDONESIA
- Lapis 1 Backend: endpoint POST /api/v1/public/buildings/:slug/concierge dengan validasi ketat terhadap daftar ruangan aktif gedung tersebut serta rate limiting aman.
- Lapis 2 AI Pipeline Anti-Halusinasi: integrasi suara Web Speech API atau audio input plus Gemini 3.5 Flash yang dikunci ketat pada katalog ruangan terdaftar beserta alias sinonim bahasa Indonesia sehari-hari seperti tempat salat ke Mushola atau kamar kecil ke Toilet, sekaligus mendeteksi preferensi ramah kursi roda atau tanpa tangga tanpa pernah mengarang ruangan fiktif.
- Lapis 3 Frontend selaras docs/assets/ui-hifi/02-tanya-tujuan-voice-ai.png: tombol mikrofon dan ketik cepat yang langsung mengunci tujuan serta menghitung rute A*.

TASK 3: TAHAP 4 MODUL TEKNIS PENDUKUNG & KEPATUHAN UU PDP
- Generator dan penerima tautan spesifik ruangan tanpa instalasi pada URL /visit/[slug]?room=KODE&from=PINTU.
- Cache luring PWA memakai IndexedDB dan Service Worker agar bundel gedung yang pernah dibuka tetap dapat menuntun rute ketika sinyal lorong hilang.
- Endpoint analitik tujuan agregat anonim tanpa identitas perangkat maupun PII demi kepatuhan penuh UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, ditampilkan pada panel analitik pengelola selaras docs/assets/ui-hifi/07-portal-denah-dan-analitik.png.
- Mode Jalur Keluar Darurat bebas lift memakai filter paksa usable_in_emergency true serta antarmuka kontras tinggi selaras docs/assets/ui-hifi/08-mode-pendukung-jalur-keluar.png.

4. ATURAN WAJIB SEPANJANG PENGERJAAN
- Selalu perbarui docs/MEMORY.md dan docs/HISTORY.md setiap selesai membuat perubahan atau keputusan teknis.
- Patuhi gaya penulisan objektif, anti-overclaim, tanpa em dash, en dash, tanda kutip, tanda kurung pada teks prosa, simbol bagian, serta tanda dolar.
- Wajib gunakan format Conventional Commits secara bersih tanpa atribusi AI maupun Claude, dan dilarang keras meng-commit berkas .env atau kunci API asli.

Tolong konfirmasi pemahaman konteks seluruh berkas di atas terlebih dahulu, jalankan verifikasi singkat Task 0, lalu susun rencana teknis mendalam untuk memulai Tahap 2 yaitu Modul Augmented Reality Pengunjung dan Mesin Navigasi Rute A*.
```
