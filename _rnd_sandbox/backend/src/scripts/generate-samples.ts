import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SAMPLES_DIR = path.resolve(process.cwd(), "../samples");

const LT1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <rect width="1200" height="900" fill="#ffffff"/>
  <!-- Outer Building Shell -->
  <rect x="80" y="100" width="1040" height="700" fill="#fafafa" stroke="#111827" stroke-width="10"/>

  <!-- Central East-West Corridor (y=390..510) -->
  <rect x="85" y="390" width="1030" height="120" fill="#f3f4f6" stroke="none"/>

  <!-- Main Entrance Opening on Left Wall -->
  <line x1="80" y1="415" x2="80" y2="485" stroke="#ffffff" stroke-width="14"/>
  <text x="95" y="455" font-family="sans-serif" font-size="20" font-weight="bold" fill="#1d4ed8">PINTU UTAMA</text>

  <!-- Top Row Rooms -->
  <!-- R-101 Lobby Informasi -->
  <rect x="80" y="100" width="340" height="290" fill="#ffffff" stroke="#111827" stroke-width="8"/>
  <line x1="230" y1="390" x2="280" y2="390" stroke="#ffffff" stroke-width="12"/>
  <text x="150" y="235" font-family="sans-serif" font-size="26" font-weight="bold" fill="#111827">R-101</text>
  <text x="135" y="270" font-family="sans-serif" font-size="22" fill="#374151">Lobby Informasi</text>

  <!-- R-102 Ruang Seminar -->
  <rect x="420" y="100" width="420" height="290" fill="#ffffff" stroke="#111827" stroke-width="8"/>
  <line x1="600" y1="390" x2="660" y2="390" stroke="#ffffff" stroke-width="12"/>
  <text x="580" y="235" font-family="sans-serif" font-size="26" font-weight="bold" fill="#111827">R-102</text>
  <text x="545" y="270" font-family="sans-serif" font-size="22" fill="#374151">Ruang Seminar</text>

  <!-- LIFT BARAT -->
  <rect x="840" y="240" width="130" height="150" fill="#e0f2fe" stroke="#0369a1" stroke-width="7"/>
  <line x1="880" y1="390" x2="930" y2="390" stroke="#e0f2fe" stroke-width="12"/>
  <text x="868" y="315" font-family="sans-serif" font-size="20" font-weight="bold" fill="#0369a1">LIFT</text>
  <text x="860" y="342" font-family="sans-serif" font-size="18" fill="#0369a1">BARAT</text>

  <!-- TANGGA DARURAT -->
  <rect x="970" y="100" width="150" height="290" fill="#dcfce7" stroke="#15803d" stroke-width="8"/>
  <line x1="1020" y1="390" x2="1070" y2="390" stroke="#dcfce7" stroke-width="12"/>
  <text x="990" y="235" font-family="sans-serif" font-size="20" font-weight="bold" fill="#15803d">TANGGA</text>
  <text x="985" y="265" font-family="sans-serif" font-size="20" font-weight="bold" fill="#15803d">DARURAT</text>

  <!-- Bottom Row Rooms -->
  <!-- R-103 Mushola -->
  <rect x="80" y="510" width="480" height="290" fill="#ffffff" stroke="#111827" stroke-width="8"/>
  <line x1="295" y1="510" x2="345" y2="510" stroke="#ffffff" stroke-width="12"/>
  <text x="275" y="645" font-family="sans-serif" font-size="26" font-weight="bold" fill="#111827">R-103</text>
  <text x="270" y="680" font-family="sans-serif" font-size="22" fill="#374151">Mushola</text>

  <!-- R-104 Ruang Admin -->
  <rect x="560" y="510" width="560" height="290" fill="#ffffff" stroke="#111827" stroke-width="8"/>
  <line x1="810" y1="510" x2="860" y2="510" stroke="#ffffff" stroke-width="12"/>
  <text x="795" y="645" font-family="sans-serif" font-size="26" font-weight="bold" fill="#111827">R-104</text>
  <text x="765" y="680" font-family="sans-serif" font-size="22" fill="#374151">Ruang Admin</text>
</svg>`;

const LT4_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <rect width="1200" height="900" fill="#ffffff"/>
  <rect x="80" y="100" width="1040" height="700" fill="#fafafa" stroke="#111827" stroke-width="10"/>
  <rect x="85" y="390" width="1030" height="120" fill="#f3f4f6" stroke="none"/>

  <!-- R-401 Lab Komputer -->
  <rect x="80" y="100" width="380" height="290" fill="#ffffff" stroke="#111827" stroke-width="8"/>
  <line x1="245" y1="390" x2="295" y2="390" stroke="#ffffff" stroke-width="12"/>
  <text x="225" y="235" font-family="sans-serif" font-size="26" font-weight="bold" fill="#111827">R-401</text>
  <text x="195" y="270" font-family="sans-serif" font-size="22" fill="#374151">Lab Komputer</text>

  <!-- R-402 Ruang Kelas 402 -->
  <rect x="460" y="100" width="380" height="290" fill="#ffffff" stroke="#111827" stroke-width="8"/>
  <line x1="625" y1="390" x2="675" y2="390" stroke="#ffffff" stroke-width="12"/>
  <text x="605" y="235" font-family="sans-serif" font-size="26" font-weight="bold" fill="#111827">R-402</text>
  <text x="555" y="270" font-family="sans-serif" font-size="22" fill="#374151">Ruang Kelas 402</text>

  <!-- LIFT BARAT -->
  <rect x="840" y="240" width="130" height="150" fill="#e0f2fe" stroke="#0369a1" stroke-width="7"/>
  <line x1="880" y1="390" x2="930" y2="390" stroke="#e0f2fe" stroke-width="12"/>
  <text x="868" y="315" font-family="sans-serif" font-size="20" font-weight="bold" fill="#0369a1">LIFT</text>
  <text x="860" y="342" font-family="sans-serif" font-size="18" fill="#0369a1">BARAT</text>

  <!-- TANGGA DARURAT -->
  <rect x="970" y="100" width="150" height="290" fill="#dcfce7" stroke="#15803d" stroke-width="8"/>
  <line x1="1020" y1="390" x2="1070" y2="390" stroke="#dcfce7" stroke-width="12"/>
  <text x="990" y="235" font-family="sans-serif" font-size="20" font-weight="bold" fill="#15803d">TANGGA</text>
  <text x="985" y="265" font-family="sans-serif" font-size="20" font-weight="bold" fill="#15803d">DARURAT</text>

  <!-- R-403 Ruang Dosen -->
  <rect x="80" y="510" width="640" height="290" fill="#ffffff" stroke="#111827" stroke-width="8"/>
  <line x1="375" y1="510" x2="425" y2="510" stroke="#ffffff" stroke-width="12"/>
  <text x="355" y="645" font-family="sans-serif" font-size="26" font-weight="bold" fill="#111827">R-403</text>
  <text x="325" y="680" font-family="sans-serif" font-size="22" fill="#374151">Ruang Dosen</text>

  <!-- R-404 Toilet -->
  <rect x="720" y="510" width="400" height="290" fill="#ffffff" stroke="#111827" stroke-width="8"/>
  <line x1="895" y1="510" x2="945" y2="510" stroke="#ffffff" stroke-width="12"/>
  <text x="875" y="645" font-family="sans-serif" font-size="26" font-weight="bold" fill="#111827">R-404</text>
  <text x="885" y="680" font-family="sans-serif" font-size="22" fill="#374151">Toilet</text>
</svg>`;

async function main() {
  await fs.mkdir(SAMPLES_DIR, { recursive: true });
  await sharp(Buffer.from(LT1_SVG)).png().toFile(path.join(SAMPLES_DIR, "tower-sains-lt1.png"));
  await sharp(Buffer.from(LT4_SVG)).png().toFile(path.join(SAMPLES_DIR, "tower-sains-lt4.png"));
  console.log("Generated public-domain synthetic floorplans in", SAMPLES_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
