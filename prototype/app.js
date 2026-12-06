/* ==========================================================================
   ARAHIN Interactive 8-Screen Prototype Engine (100% Mock Data, Zero Backend)
   Upgraded with:
   - Interactive 360-deg 3D Spatial Map (spatial-map-3d.js)
   - Live Rear Camera & 3D Perspective AR Floor Path (ar-camera.js)
   - Real Scannable ISO/IEC 18004 QR Code Generator & Mobile 100dvh PWA Support
   ========================================================================== */

(function () {
  const state = {
    screen: 1,
    prevScreen: 1,
    desktopView: false,
    cleanRecording: false,
    mobileDockOpen: false,
    qrCustomUrl: '',

    // Screen 1 state
    startPointId: 'pintu-utama',

    // Screen 2 state
    voiceQuery: 'Cari ruang rapat terdekat tanpa tangga',
    isListening: false,
    liftFriendly: true,
    selectedDestId: 'r-402',

    // Screen 3 state
    map3D: true,
    activeFloor: 'L1',
    s3Cam: null,

    // Screen 4 state
    preferLiveCamera: true,
    liveCameraActive: false,
    arWalkM: 0,
    arSteerDeg: 0,
    s4Map3D: true,
    scanningSign: false,
    signConfirmed: false,

    // Screen 5 state
    arrivedFloor4: false,
    s5Map3D: true,
    s5Cam: null,

    // Screen 6 state
    selectedFacility: 'toilet',

    // Screen 7 state
    visionPublished: false,
    selectedPolygon: 'R-402',
    qrRoomId: 'r-402',
    analyticsRange: '7d'
  };

  const START_POINTS = {
    'pintu-utama': {
      id: 'pintu-utama',
      name: 'Pintu Utama Lantai 1',
      zone: 'Lobi Selatan · Drop-off Utama',
      distM: 38,
      eta: '1,5 mnt',
      x: 170,
      y: 104
    },
    'meja-info': {
      id: 'meja-info',
      name: 'Meja Informasi Lobi L1',
      zone: 'Tengah Atrium · Dekat Lift',
      distM: 30,
      eta: '1 mnt',
      x: 170,
      y: 62
    },
    'pintu-barat': {
      id: 'pintu-barat',
      name: 'Pintu Parkir Sisi Barat L1',
      zone: 'Koridor Barat · Akses Ramp',
      distM: 46,
      eta: '2 mnt',
      x: 58,
      y: 72
    }
  };

  const DIRECTORY_ROOMS = [
    {
      id: 'r-402',
      code: 'R-402',
      name: 'Ruang Rapat R-402',
      fullTitle: 'Ruang Rapat R-402 (Lantai 4)',
      floor: 'L4',
      floorLabel: 'Lantai 4',
      wing: 'LANTAI 4 - SISI TIMUR',
      liftAccess: true,
      distLift: '38m',
      distStairs: '34m',
      slug: 'arahin.app/tower-sains/r-402',
      tags: ['rapat', 'terdekat', 'tanpa tangga', 'lift', 'pertemuan', '402']
    },
    {
      id: 'poli-gigi',
      code: 'K-201',
      name: 'Poli Gigi & Klinik Pratama',
      fullTitle: 'Poli Gigi K-201 (Lantai 2)',
      floor: 'L2',
      floorLabel: 'Lantai 2',
      wing: 'LANTAI 2 - SISI BARAT',
      liftAccess: true,
      distLift: '26m',
      distStairs: '22m',
      slug: 'arahin.app/tower-sains/poli-gigi',
      tags: ['poli', 'gigi', 'klinik', 'kesehatan', 'kursi roda', 'lift']
    },
    {
      id: 'mushola-l2',
      code: 'M-204',
      name: 'Mushola Utama Timur',
      fullTitle: 'Mushola Utama M-204 (Lantai 2)',
      floor: 'L2',
      floorLabel: 'Lantai 2',
      wing: 'LANTAI 2 - SISI TIMUR',
      liftAccess: true,
      distLift: '29m',
      distStairs: '25m',
      slug: 'arahin.app/tower-sains/mushola-l2',
      tags: ['mushola', 'ibadah', 'wudhu', 'lift', 'tanpa tangga']
    },
    {
      id: 'r-305',
      code: 'R-305',
      name: 'Aula Seminar Sains',
      fullTitle: 'Aula Seminar R-305 (Lantai 3)',
      floor: 'L3',
      floorLabel: 'Lantai 3',
      wing: 'LANTAI 3 - TENGAH',
      liftAccess: true,
      distLift: '35m',
      distStairs: '31m',
      slug: 'arahin.app/tower-sains/r-305',
      tags: ['aula', 'seminar', 'rapat', 'diskusi', 'lift']
    }
  ];

  const SCREEN_URLS = {
    1: () => getSelectedRoom().slug,
    2: () => 'arahin.app/tower-sains/cari',
    3: () => `arahin.app/tower-sains/rute/${state.selectedDestId}`,
    4: () => `arahin.app/tower-sains/ar/${state.selectedDestId}`,
    5: () => `arahin.app/tower-sains/rute/${state.selectedDestId}?mode=hemat-daya`,
    6: () => `arahin.app/tower-sains/tiba/${state.selectedDestId}`,
    7: () => 'arahin.app/kelola/tower-sains',
    8: () => 'arahin.app/tower-sains/darurat'
  };

  const SCREEN_NAMES = {
    1: '1. Tautan',
    2: '2. Suara AI',
    3: '3. Peta 2D/3D',
    4: '4. Kamera AR',
    5: '5. Pindah Lantai',
    6: '6. Tiba',
    7: '7. Pengelola',
    8: '8. Darurat'
  };

  function getSelectedRoom() {
    return DIRECTORY_ROOMS.find((r) => r.id === state.selectedDestId) || DIRECTORY_ROOMS[0];
  }

  function getStartPoint() {
    return START_POINTS[state.startPointId] || START_POINTS['pintu-utama'];
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toastBanner');
    const txt = document.getElementById('toastText');
    if (!el || !txt) return;
    txt.textContent = message;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('visible');
    }, 3000);
  }

  function goToScreen(num, options = {}) {
    if (num < 1 || num > 8) return;
    if (state.screen !== 8 && num === 8) {
      state.prevScreen = state.screen;
    } else if (num !== 8) {
      state.prevScreen = num;
    }

    if (num !== 7 && state.desktopView) {
      state.desktopView = false;
    }
    if (num === 3 && !options.preserveFloor) {
      state.activeFloor = 'L1';
      state.s3Cam = null;
    }
    if (num === 5 && options.resetFloorHandoff) {
      state.arrivedFloor4 = false;
      state.s5Cam = null;
    }
    state.mobileDockOpen = false;
    state.screen = num;
    renderAll();

    const vp = document.getElementById('screenViewport');
    if (vp) vp.scrollTop = 0;
  }

  /* ========================================================================
     Zero-Dependency ISO/IEC 18004 Scannable QR Code SVG Generator (V1-V5, L)
     ======================================================================== */
  const QR_L_SPECS = [
    null,
    { ver: 1, size: 21, dataCw: 19, ecCw: 7, align: [] },
    { ver: 2, size: 25, dataCw: 34, ecCw: 10, align: [6, 18] },
    { ver: 3, size: 29, dataCw: 55, ecCw: 15, align: [6, 22] },
    { ver: 4, size: 33, dataCw: 80, ecCw: 20, align: [6, 26] },
    { ver: 5, size: 37, dataCw: 108, ecCw: 26, align: [6, 30] }
  ];

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsEncode(data, ecLen) {
    let gen = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], GF_EXP[i]);
      }
      gen = next;
    }
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
      rem[ecLen - 1] = 0;
      for (let j = 0; j < ecLen; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return rem;
  }

  function encodeQRMatrix(rawText) {
    const bytes = Array.from(new TextEncoder().encode(String(rawText || 'https://arahin.app').slice(0, 104)));
    let spec = QR_L_SPECS[5];
    for (let v = 1; v <= 5; v++) {
      if (bytes.length + 2 <= QR_L_SPECS[v].dataCw) {
        spec = QR_L_SPECS[v];
        break;
      }
    }

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    bytes.forEach((b) => pushBits(b, 8));
    const maxDataBits = spec.dataCw * 8;
    for (let i = 0; i < 4 && bits.length < maxDataBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
      dataCw.push(byte);
    }
    let padToggle = 0;
    while (dataCw.length < spec.dataCw) {
      dataCw.push(padToggle % 2 === 0 ? 0xec : 0x11);
      padToggle++;
    }

    const ecCw = rsEncode(dataCw, spec.ecCw);
    const allCw = dataCw.concat(Array.from(ecCw));
    const streamBits = [];
    allCw.forEach((cw) => pushBits.call(null, cw, 8));
    // Re-build streamBits cleanly
    streamBits.length = 0;
    allCw.forEach((cw) => {
      for (let i = 7; i >= 0; i--) streamBits.push((cw >> i) & 1);
    });

    const N = spec.size;
    const grid = Array.from({ length: N }, () => new Int8Array(N));
    const reserved = Array.from({ length: N }, () => new Uint8Array(N));

    function setMod(r, c, dark) {
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      grid[r][c] = dark ? 1 : 0;
      reserved[r][c] = 1;
    }

    function placeFinder(r0, c0) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= N || c < 0 || c >= N) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const inRing = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setMod(r, c, inOuter && (inRing || inCore));
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, N - 7);
    placeFinder(N - 7, 0);

    // Alignment patterns
    for (let i = 0; i < spec.align.length; i++) {
      for (let j = 0; j < spec.align.length; j++) {
        const cr = spec.align[i];
        const cc = spec.align[j];
        if (reserved[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(cr + dr, cc + dc, dark);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < N - 8; i++) {
      if (!reserved[6][i]) setMod(6, i, i % 2 === 0);
      if (!reserved[i][6]) setMod(i, 6, i % 2 === 0);
    }

    // Reserve format info slots & dark module
    for (let i = 0; i < 9; i++) {
      if (!reserved[8][i]) reserved[8][i] = 1;
      if (!reserved[i][8]) reserved[i][8] = 1;
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][N - 1 - i] = 1;
      reserved[N - 1 - i][8] = 1;
    }
    setMod(N - 8, 8, 1);

    // Zigzag upward/downward bit placement with Mask 0 ((r + c) % 2 === 0)
    let bitIdx = 0;
    let upward = true;
    for (let col = N - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < N; step++) {
        const r = upward ? N - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (reserved[r][c]) continue;
          const rawBit = bitIdx < streamBits.length ? streamBits[bitIdx++] : 0;
          const maskBit = (r + c) % 2 === 0 ? 1 : 0;
          grid[r][c] = rawBit ^ maskBit;
        }
      }
      upward = !upward;
    }

    // Format Info for Level L (01) + Mask 0 (000) => 0x77C4
    const fmt = 0x77c4;
    const tlCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
      [8, 7], [8, 8], [7, 8],
      [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      const [tr, tc] = tlCoords[i];
      grid[tr][tc] = bit;
    }
    for (let i = 0; i < 7; i++) {
      grid[N - 1 - i][8] = (fmt >> (14 - i)) & 1;
    }
    for (let i = 7; i < 15; i++) {
      grid[8][N - 15 + i] = (fmt >> (14 - i)) & 1;
    }

    return { N, grid };
  }

  function renderQRPatternSVG(urlText, pxSize = 92) {
    const { N, grid } = encodeQRMatrix(urlText);
    const quiet = 2;
    const total = N + quiet * 2;
    const rects = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (grid[r][c]) {
          const isFinderCenter =
            (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
            (r >= 2 && r <= 4 && c >= N - 5 && c <= N - 3) ||
            (r >= N - 5 && r <= N - 3 && c >= 2 && c <= 4);
          const fill = isFinderCenter && r < 5 && c < 5 ? '#D2532B' : '#121F3D';
          rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1.03" height="1.03" fill="${fill}"/>`);
        }
      }
    }
    return `<svg viewBox="0 0 ${total} ${total}" width="${pxSize}" height="${pxSize}" shape-rendering="crispEdges" style="background:#FFFFFF;border:2px solid #121F3D;flex-shrink:0;display:block;" role="img" aria-label="Kode QR Pindai Cepat">${rects.join('')}</svg>`;
  }

  /* ========================================================================
     Screen 1: Buka Tautan Lokasi (Instant Link Landing)
     ======================================================================== */
  function renderScreen1() {
    const start = getStartPoint();
    return `
      <div class="screen-pad">
        <div class="row-between">
          <span class="mono-label" style="color:var(--biru-lorong);">TOWER SAINS · TANPA INSTALASI</span>
          <span class="status-pill" aria-label="Status penyimpanan luring">
            <span style="width:8px;height:8px;background:var(--biru-lorong);display:inline-block;"></span>
            Offline Cache Siap (240 KB)
          </span>
        </div>

        <!-- Destination Card -->
        <section class="gsm-card" aria-labelledby="s1-dest-title">
          <div style="display:flex;align-items:flex-start;gap:12px;">
            ${window.gsmSymbol('tujuan', 48, 'Simbol Tujuan Ruang R-402')}
            <div style="flex:1;">
              <p class="mono-label" style="color:var(--bata-700);margin-bottom:3px;">LANTAI 4 - SISI TIMUR</p>
              <h1 id="s1-dest-title" class="title-main">Ruang Rapat R-402 (Lantai 4)</h1>
              <p class="muted-copy" style="margin-top:4px;">Tautan lokasi siap digunakan langsung di peramban ponsel.</p>
            </div>
          </div>
          <div class="metrics-strip">
            <div class="metric-box">
              <span class="metric-val">${start.distM}m</span>
              <span class="metric-lbl">Jarak Rute A*</span>
            </div>
            <div class="metric-box">
              <span class="metric-val">~${start.eta}</span>
              <span class="metric-lbl">Waktu Jalan</span>
            </div>
            <div class="metric-box">
              <span class="metric-val">L1 → L4</span>
              <span class="metric-lbl">Ramah Lift</span>
            </div>
          </div>
        </section>

        <!-- Confirm Starting Point + Tap Mini Lobby Map -->
        <section class="gsm-card-soft" style="border-color:var(--biru-900);">
          <div class="row-between" style="margin-bottom:8px;">
            <h2 class="section-heading">Konfirmasi Titik Mulai Anda</h2>
            <span class="mono-label" style="color:var(--beton);">KETUK PETA / PILIH</span>
          </div>

          <svg class="mini-lobby-svg" viewBox="0 0 340 124" role="group" aria-label="Peta mini lobi lantai 1">
            <rect x="8" y="8" width="324" height="108" fill="#F4EDE0" stroke="#22468C" stroke-width="2"/>
            <rect x="128" y="14" width="84" height="32" fill="#DCE4F2" stroke="#22468C" stroke-width="2"/>
            <text x="170" y="34" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#22468C">LIFT UTAMA L1</text>

            <line x1="${start.x}" y1="${start.y}" x2="170" y2="46" stroke="#D2532B" stroke-width="3.5" stroke-dasharray="6 4"/>

            <g data-action="pick-start" data-start="pintu-barat" style="cursor:pointer;">
              <rect x="16" y="52" width="84" height="38" fill="${state.startPointId === 'pintu-barat' ? '#F0B232' : '#FFFFFF'}" stroke="#121F3D" stroke-width="2"/>
              <text x="58" y="75" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="#121F3D">PINTU BARAT</text>
            </g>

            <g data-action="pick-start" data-start="meja-info" style="cursor:pointer;">
              <rect x="234" y="44" width="90" height="36" fill="${state.startPointId === 'meja-info' ? '#F0B232' : '#FFFFFF'}" stroke="#121F3D" stroke-width="2"/>
              <text x="279" y="66" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="#121F3D">MEJA INFO L1</text>
            </g>

            <g data-action="pick-start" data-start="pintu-utama" style="cursor:pointer;">
              <rect x="112" y="82" width="116" height="30" fill="${state.startPointId === 'pintu-utama' ? '#F0B232' : '#FFFFFF'}" stroke="#121F3D" stroke-width="2"/>
              <text x="170" y="101" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#121F3D">PINTU UTAMA L1</text>
            </g>
          </svg>

          <div class="start-option-list" style="margin-top:8px;">
            ${Object.values(START_POINTS).map((pt) => `
              <button type="button" class="start-option-btn ${state.startPointId === pt.id ? 'selected' : ''}" data-action="pick-start" data-start="${pt.id}">
                <span style="display:flex;align-items:center;gap:8px;">
                  ${window.gsmSymbol(pt.id === 'meja-info' ? 'info' : 'anda-di-sini', 26)}
                  <span>
                    <strong style="display:block;font-size:13px;color:var(--biru-900);">${pt.name}</strong>
                    <span style="font-size:11.5px;color:var(--beton);">${pt.zone}</span>
                  </span>
                </span>
                <span class="mono-label" style="color:${state.startPointId === pt.id ? 'var(--biru-lorong)' : 'var(--beton)'};">
                  ${state.startPointId === pt.id ? 'DIPILIH ✓' : `${pt.distM}m`}
                </span>
              </button>
            `).join('')}
          </div>
        </section>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:auto;">
          <button type="button" class="btn-primary-bata" data-action="goto" data-screen="3">
            ${window.gsmSymbol('tujuan', 24)}
            <span>Mulai Arahkan</span>
          </button>
          <button type="button" class="btn-secondary-kertas" data-action="goto" data-screen="2">
            ${window.gsmSymbol('suara', 24)}
            <span>Cari Tujuan Lain via Voice AI</span>
          </button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Screen 2: Tanya Tujuan via Voice AI (Voice & Accessible Search)
     ======================================================================== */
  function renderScreen2() {
    const q = state.voiceQuery.toLowerCase();
    const sorted = [...DIRECTORY_ROOMS].sort((a, b) => {
      const aMatch = a.tags.some((t) => q.includes(t)) ? 1 : 0;
      const bMatch = b.tags.some((t) => q.includes(t)) ? 1 : 0;
      return bMatch - aMatch;
    });

    return `
      <div class="screen-pad">
        <div class="row-between">
          <span class="mono-label" style="color:var(--biru-lorong);">PENCARIAN SUARA INKLUSIF</span>
          <span class="status-pill kunyit">KATALOG TERDAFTAR</span>
        </div>

        <section class="voice-hero-box" aria-label="Pencarian Suara Voice AI">
          <button type="button" class="mic-cta-btn ${state.isListening ? 'listening' : ''}" data-action="trigger-mic" aria-label="Tekan dan ucapkan tujuan">
            ${window.gsmSymbol('suara', 54, 'Tanya Suara')}
          </button>
          <div>
            <p style="font-family:var(--font-display);font-weight:900;font-size:20px;letter-spacing:0.01em;">
              ${state.isListening ? 'Mendengarkan Suara Anda...' : 'Tekan & Ucapkan Tujuan'}
            </p>
            <p style="font-size:12.5px;color:var(--kertas);margin-top:2px;">
              Voice AI memetakan ucapan ke direktori ruang resmi tanpa mengarang rute.
            </p>
          </div>
          <div class="voice-wave ${state.isListening ? 'active' : ''}" aria-hidden="true">
            <span class="voice-bar"></span>
            <span class="voice-bar" style="height:14px;"></span>
            <span class="voice-bar" style="height:20px;"></span>
            <span class="voice-bar" style="height:12px;"></span>
            <span class="voice-bar"></span>
          </div>
        </section>

        <section style="display:flex;flex-direction:column;gap:6px;">
          <span class="mono-label" style="color:var(--bata-700);">CONTOH UCAPAN DEMO (KETUK UNTUK SIMULASI)</span>
          <button type="button" class="demo-chip-btn" data-action="voice-chip" data-query="Cari ruang rapat terdekat tanpa tangga" data-dest="r-402">
            <span>"Cari ruang rapat terdekat tanpa tangga"</span>
            <span class="mono-label" style="color:var(--bata-700);">COBA →</span>
          </button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button type="button" class="btn-secondary-kertas" style="font-size:12px;padding:6px 8px;" data-action="voice-chip" data-query="Poli Gigi ramah kursi roda" data-dest="poli-gigi">
              "Poli Gigi ramah lift"
            </button>
            <button type="button" class="btn-secondary-kertas" style="font-size:12px;padding:6px 8px;" data-action="voice-chip" data-query="Mushola terdekat lantai 2" data-dest="mushola-l2">
              "Mushola terdekat"
            </button>
          </div>
        </section>

        <button type="button" class="toggle-pill-btn ${state.liftFriendly ? 'checked' : ''}" data-action="toggle-lift" aria-pressed="${state.liftFriendly}">
          <span style="display:flex;align-items:center;gap:8px;">
            ${window.gsmSymbol('akses', 26)}
            ${window.gsmSymbol('lift', 26)}
            <span>Rute Ramah Lift (Tanpa Tangga)</span>
          </span>
          <span class="toggle-check-box">${state.liftFriendly ? '✓' : ''}</span>
        </button>

        <section style="display:flex;flex-direction:column;gap:8px;">
          <div class="row-between">
            <span class="section-heading">Hasil Direktori Gedung</span>
            <span class="mono-label" style="color:var(--beton);">UCAPAN: "${state.voiceQuery.slice(0, 22)}..."</span>
          </div>

          ${sorted.slice(0, 2).map((room, idx) => {
            const isTop = idx === 0;
            const dist = state.liftFriendly ? room.distLift : room.distStairs;
            const accessText = state.liftFriendly ? 'Akses Lift Tersedia' : 'Via Tangga Tengah';
            return `
              <article class="gsm-card" style="border-color:${isTop ? 'var(--biru-lorong)' : 'var(--biru-900)'};padding:12px;">
                <div class="row-between" style="margin-bottom:6px;">
                  <span class="status-pill ${isTop ? 'kunyit' : ''}">${isTop ? 'COCOK TERDEKAT' : 'ALTERNATIF'} · ${room.code}</span>
                  <span class="mono-label" style="color:var(--biru-lorong);">${dist}</span>
                </div>
                <p style="font-weight:700;font-size:14.5px;color:var(--biru-900);">
                  ${room.code} ${room.name.replace(room.code, '').trim()} — ${room.floorLabel} — ${accessText}
                </p>
                <p class="muted-copy" style="margin:4px 0 10px;">${room.wing} · Rute A* terverifikasi pengelola</p>
                <button type="button" class="${isTop ? 'btn-primary-bata' : 'btn-secondary-kertas'}" style="min-height:44px;" data-action="select-dest-route" data-dest="${room.id}">
                  ${window.gsmSymbol('tujuan', 22)}
                  <span>Lihat Rute</span>
                </button>
              </article>
            `;
          }).join('')}
        </section>
      </div>
    `;
  }

  /* ========================================================================
     Screen 3: Peta Rute Spasial 2D / 3D Interaktif (360° Orbit & Zoom)
     ======================================================================== */
  function renderScreen3() {
    const room = getSelectedRoom();
    const start = getStartPoint();
    const stepInfo = state.activeFloor === 'L1'
      ? `Dari ${start.name} jalan lurus 18m menuju Lift Utama L1.`
      : state.activeFloor === 'L4'
        ? `Keluar Lift Utama L4, lurus 14m lalu belok kanan 6m ke pintu ${room.code}.`
        : `Lantai transit lift menuju ${room.floorLabel} (${room.code}).`;

    return `
      <div class="screen-pad">
        <div class="row-between">
          <div>
            <span class="mono-label" style="color:var(--bata-700);">RUTE GRAF A* LURING</span>
            <h1 class="subtitle-gsm" style="color:var(--biru-900);margin-top:2px;">Rute ke ${room.code} (${room.floorLabel})</h1>
          </div>
          <div class="mode-2d3d-switch" role="group" aria-label="Pilih mode peta 2D atau 3D">
            <button type="button" class="mode-2d3d-btn ${!state.map3D ? 'active' : ''}" data-action="set-3d" data-val="false">2D</button>
            <button type="button" class="mode-2d3d-btn ${state.map3D ? 'active' : ''}" data-action="set-3d" data-val="true">3D</button>
          </div>
        </div>

        <div class="row-between">
          <div class="floor-pills-bar" role="tablist" aria-label="Pilih Lantai">
            ${['L1', 'L2', 'L3', 'L4'].map((fl) => `
              <button type="button" role="tab" aria-selected="${state.activeFloor === fl}" class="floor-pill ${state.activeFloor === fl ? 'active' : ''}" data-action="set-floor" data-floor="${fl}">
                ${fl}
              </button>
            `).join('')}
          </div>
          <span class="status-pill ${state.map3D ? 'kunyit' : ''}">${state.map3D ? '3D PUTAR 360°' : '2D DATAR'}</span>
        </div>

        <!-- Mounted Interactive 3D Canvas Floorplan -->
        <div id="s3SpatialMount" class="spatial-map-stage"></div>

        <div class="row-between" style="font-size:11.5px;background:var(--putih);border:1.5px solid var(--biru-900);padding:6px 10px;">
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:700;">
            <span style="width:14px;height:4px;background:var(--bata);display:inline-block;"></span> Jalur A* (${start.distM}m)
          </span>
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:700;">
            <span style="width:12px;height:4px;background:var(--kunyit);display:inline-block;"></span> Bukaan Pintu
          </span>
          <span class="mono-label" style="color:var(--biru-lorong);">${state.liftFriendly ? 'RAMAH LIFT' : 'JALUR TANGGA'}</span>
        </div>

        <section class="gsm-card" style="padding:11px 12px;">
          <div class="row-between" style="margin-bottom:3px;">
            <span class="mono-label" style="color:var(--bata-700);">TAHAP AKTIF · ${state.activeFloor}</span>
            <span class="mono-label" style="color:var(--biru-lorong);">18m + 20m = 38m</span>
          </div>
          <p class="body-copy" style="font-weight:700;">${stepInfo}</p>
        </section>

        <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="btn-primary-bata" data-action="start-ar-guide">
            ${window.gsmSymbol('kamera-ar', 26)}
            <span>Mulai Panduan Kamera</span>
          </button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Screen 4: Panduan Arah Kamera AR Live + 3D Floor Ribbon + Synced Mini-Map
     ======================================================================== */
  function renderScreen4() {
    const remDist = Math.max(1, Math.round(18 - state.arWalkM));
    return `
      <div class="ar-split-container">
        <!-- Top: Live Rear Camera Video + Architectural Corridor Fallback + 3D AR Floor Ribbon Canvas -->
        <section class="ar-camera-top" aria-label="Panduan Kamera AR Lorong Lantai 1">
          <video id="arLiveVideo" class="ar-live-video" autoplay playsinline muted></video>

          <!-- Clean Stylized Corridor Fallback (Shown when camera permission not active) -->
          <svg id="arFallbackSvg" class="ar-corridor-svg" viewBox="0 0 390 400" preserveAspectRatio="none">
            <polygon points="0,0 390,0 285,125 105,125" fill="#DCE4F2"/>
            <polygon points="155,22 235,22 222,44 168,44" fill="#FFFFFF" stroke="#22468C" stroke-width="1.5"/>
            <polygon points="172,66 218,66 210,80 180,80" fill="#FFFFFF" stroke="#22468C" stroke-width="1.5"/>

            <polygon points="0,0 105,125 105,265 0,400" fill="#F4EDE0" stroke="#121F3D" stroke-width="2"/>
            <polygon points="56,118 98,136 98,266 56,322" fill="#22468C" stroke="#121F3D" stroke-width="2"/>
            <polygon points="64,134 92,146 92,262 64,306" fill="#A9C9E8"/>
            <rect x="58" y="102" width="42" height="16" fill="#F0B232" stroke="#121F3D" stroke-width="1.5"/>
            <text x="79" y="113" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="8.5" fill="#121F3D">LIFT L1</text>

            <polygon points="390,0 285,125 285,265 390,400" fill="#E6DEC8" stroke="#121F3D" stroke-width="2"/>
            <polygon points="312,138 356,96 356,348 312,292" fill="#FFFFFF" stroke="#22468C" stroke-width="2"/>
            <rect x="294" y="146" width="38" height="20" fill="${state.signConfirmed ? '#F0B232' : '#22468C'}" stroke="#121F3D" stroke-width="1.5"/>
            <text x="313" y="159" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="${state.signConfirmed ? '#121F3D' : '#FFFFFF'}">R-102</text>

            <rect x="105" y="125" width="180" height="140" fill="#FFFFFF" stroke="#121F3D" stroke-width="2"/>
            <rect x="155" y="165" width="80" height="100" fill="#DCE4F2" stroke="#22468C" stroke-width="2"/>
            <polygon points="105,265 285,265 390,400 0,400" fill="#F4EDE0" stroke="#121F3D" stroke-width="2"/>
          </svg>

          <!-- 3D Perspective AR Floor Line & Turn Signpost Canvas -->
          <canvas id="arOverlayCanvas" class="ar-overlay-canvas"></canvas>

          <!-- Top Camera Toggle & Sensor Status Strip -->
          <div class="ar-hud-top">
            <button type="button" id="arCamToggleBtn" class="ar-cam-toggle-btn ${state.preferLiveCamera ? 'live-on' : ''}" data-action="toggle-ar-camera">
              ${window.gsmSymbol('kamera-ar', 20)}
              <span id="arCamToggleLabel">${state.preferLiveCamera ? 'KAMERA LIVE' : 'MODE SIMULASI'}</span>
            </button>
            <span id="arSensorPill" class="status-pill kunyit">
              ${state.signConfirmed ? 'PATOKAN R-102 AKURAT ✓' : 'KOMPAS WEB 12° U'}
            </span>
          </div>

          <!-- Floating Directional AR Banner -->
          <div class="ar-floating-card" role="status" aria-live="polite">
            <div id="arDistBadge" class="ar-distance-badge">${remDist}m</div>
            <div style="flex:1;min-width:0;">
              <p id="arModeStatus" class="mono-label" style="color:var(--kunyit);font-size:9.5px;">MENUJU LIFT UTAMA L1</p>
              <p id="arInstructionText" style="font-family:var(--font-body);font-weight:700;font-size:13.5px;line-height:1.25;color:var(--putih);">
                Lurus ${remDist}m lalu Belok Kiri ke Lift
              </p>
            </div>
          </div>

          <!-- Bottom Camera Controls: Scan Room Sign + Simulate Phone Tilted Down -->
          <div class="ar-hud-bottom">
            <button type="button" class="ar-action-btn" data-action="scan-sign">
              ${window.gsmSymbol('pindai', 20)}
              <span>Pindai Papan Ruang</span>
            </button>
            <button type="button" class="ar-tilt-btn" data-action="simulate-tilt-down">
              <span>Simulasikan Ponsel Ditundukkan ↓</span>
            </button>
          </div>
        </section>

        <!-- Bottom: Synchronized Interactive Mini Map + Manual Demo Scrubber -->
        <section class="ar-minimap-bottom" aria-label="Peta Mini Sinkron Lantai 1">
          <div class="row-between">
            <span class="section-heading" style="display:flex;align-items:center;gap:6px;">
              ${window.gsmSymbol('anda-di-sini', 22)}
              <span>Peta Mini Sinkron · L1</span>
            </span>
            <div class="mode-2d3d-switch" role="group" aria-label="Mode peta mini">
              <button type="button" class="mode-2d3d-btn ${!state.s4Map3D ? 'active' : ''}" data-action="set-s4-3d" data-val="false">2D</button>
              <button type="button" class="mode-2d3d-btn ${state.s4Map3D ? 'active' : ''}" data-action="set-s4-3d" data-val="true">3D</button>
            </div>
          </div>

          <div id="s4MinimapMount" class="spatial-map-stage minimap"></div>

          <!-- Presenter Walk & Steer Scrubber (Works alongside live phone compass) -->
          <div class="ar-scrubber-bar" aria-label="Kontrol simulasi langkah dan arah AR">
            <div class="ar-scrubber-item">
              <label for="arWalkSlider"><span>MAJU KORIDOR</span><span id="arWalkVal">${Math.round(state.arWalkM)}m / 18m</span></label>
              <input id="arWalkSlider" class="ar-range-input" type="range" min="0" max="17" step="0.5" value="${state.arWalkM}" />
            </div>
            <div class="ar-scrubber-item">
              <label for="arSteerSlider"><span>ARAH KAMERA</span><span id="arSteerVal">${Math.round(state.arSteerDeg)}°</span></label>
              <input id="arSteerSlider" class="ar-range-input" type="range" min="-40" max="40" step="1" value="${state.arSteerDeg}" />
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     Screen 5: Mode Peta Penuh Hemat Daya & Pindah Lantai
     ======================================================================== */
  function renderScreen5() {
    const onL4 = state.arrivedFloor4;
    return `
      <div class="screen-pad">
        <div style="background:var(--kunyit-100);border:2px solid var(--biru-900);border-left:6px solid var(--kunyit);padding:9px 11px;" class="row-between">
          <div>
            <p style="font-weight:700;font-size:13px;color:var(--biru-900);">Kamera Dijeda — Mode Hemat Daya</p>
            <p style="font-size:11.5px;color:var(--biru-900);">Ponsel ditundukkan rata · Beban lengan &amp; baterai dihemat</p>
          </div>
          <button type="button" class="btn-secondary-kertas" style="width:auto;min-height:44px;padding:4px 10px;font-size:11.5px;" data-action="start-ar-guide">
            Angkat AR
          </button>
        </div>

        <div class="row-between">
          <div class="floor-pills-bar">
            <button type="button" class="floor-pill ${!onL4 ? 'active' : ''}" data-action="set-s5-floor" data-l4="false">L1</button>
            <span class="mono-label" style="color:var(--beton);">→ LIFT →</span>
            <button type="button" class="floor-pill ${onL4 ? 'active' : ''}" data-action="set-s5-floor" data-l4="true">L4</button>
          </div>
          <div class="mode-2d3d-switch" role="group" aria-label="Pilih mode peta 2D atau 3D">
            <button type="button" class="mode-2d3d-btn ${!state.s5Map3D ? 'active' : ''}" data-action="set-s5-3d" data-val="false">2D</button>
            <button type="button" class="mode-2d3d-btn ${state.s5Map3D ? 'active' : ''}" data-action="set-s5-3d" data-val="true">3D</button>
          </div>
        </div>

        <!-- Expanded Interactive 2D/3D Floorplan -->
        <div id="s5SpatialMount" class="spatial-map-stage tall"></div>

        ${!onL4 ? `
          <section class="gsm-card" style="margin-top:auto;">
            <div class="row-between" style="margin-bottom:4px;">
              <span class="mono-label" style="color:var(--biru-lorong);">PINDAH LANTAI · TANPA BAROMETER</span>
              <span class="mono-label" style="color:var(--bata-700);">L1 → L4</span>
            </div>
            <p class="section-heading">Anda berada di depan Lift Utama Lantai 1</p>
            <p class="muted-copy" style="margin:4px 0 10px;">
              Silakan naik lift menuju Lantai 4, lalu ketuk tombol satu ketukan di bawah saat pintu lift terbuka.
            </p>
            <button type="button" class="btn-primary-biru" data-action="confirm-floor-4">
              ${window.gsmSymbol('lantai', 26)}
              <span>Sudah Tiba di Lantai 4</span>
            </button>
          </section>
        ` : `
          <section class="gsm-card" style="margin-top:auto;border-color:var(--daun);">
            <div class="row-between" style="margin-bottom:4px;">
              <span class="mono-label" style="color:var(--daun);">LANTAI 4 AKTIF · KORIDOR TIMUR</span>
              <span class="mono-label" style="color:var(--bata-700);">20m LAGI</span>
            </div>
            <p class="section-heading">Keluar Lift L4, belok kanan 20m ke Ruang R-402</p>
            <p class="muted-copy" style="margin:4px 0 10px;">
              Pintu Ruang Rapat R-402 berada di sisi kanan koridor timur.
            </p>
            <button type="button" class="btn-primary-daun" data-action="goto" data-screen="6">
              ${window.gsmSymbol('tujuan', 26)}
              <span>Konfirmasi Tiba</span>
            </button>
          </section>
        `}
      </div>
    `;
  }

  /* ========================================================================
     Screen 6: Konfirmasi Tiba di Tujuan
     ======================================================================== */
  function renderScreen6() {
    const facilityDetails = {
      toilet: 'Toilet L4 berada 12m di seberang kiri koridor timur.',
      mushola: 'Mushola L4 berada 20m lurus ke arah tengah lantai 4.',
      tangga: 'Tangga Darurat Timur berada 15m di ujung koridor kanan.'
    };

    return `
      <div class="screen-pad">
        <section class="arrival-banner" aria-labelledby="s6-title">
          <div class="row-between" style="margin-bottom:6px;">
            <span class="mono-label" style="color:var(--kertas);">TUJUAN TERCAPAI · LANTAI 4</span>
            <span style="background:var(--putih);color:var(--daun);font-family:var(--font-mono);font-weight:700;font-size:11px;padding:2px 8px;">
              SELESAI ✓
            </span>
          </div>
          <h1 id="s6-title" class="title-main" style="color:var(--putih);">Anda Tiba di Ruang R-402</h1>
          <p style="font-size:13px;color:var(--kertas);margin-top:4px;">
            Waktu tempuh ~1,5 menit · Rute ramah lift bebas tangga berhasil dilalui.
          </p>
        </section>

        <section class="gsm-card" style="padding:12px;">
          <div class="row-between" style="margin-bottom:8px;">
            <span class="section-heading">Panduan Posisi Pintu di Hadapan Anda</span>
            <span class="mono-label" style="color:var(--bata-700);">SISI KANAN</span>
          </div>
          <svg viewBox="0 0 330 148" width="100%" height="148" style="background:var(--kertas);border:2px solid var(--biru-900);display:block;" role="img" aria-label="Ilustrasi posisi pintu Ruang R-402 di sisi kanan koridor">
            <polygon points="0,0 92,34 92,114 0,148" fill="#DCE4F2" stroke="#121F3D" stroke-width="1.5"/>
            <rect x="92" y="34" width="136" height="80" fill="#FFFFFF" stroke="#121F3D" stroke-width="1.5"/>
            <polygon points="330,0 228,34 228,114 330,148" fill="#E6DEC8" stroke="#121F3D" stroke-width="1.5"/>

            <polygon points="246,38 298,18 298,136 246,116" fill="#D2532B" stroke="#121F3D" stroke-width="2.5"/>
            <circle cx="256" cy="78" r="4" fill="#F0B232"/>

            <rect x="252" y="44" width="40" height="18" fill="#F4EDE0" stroke="#121F3D" stroke-width="1.5"/>
            <text x="272" y="56" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#121F3D">R-402</text>

            <path d="M 154 134 Q 168 92 234 84" fill="none" stroke="#276B3B" stroke-width="5"/>
            <polygon points="244,83 228,75 230,93" fill="#276B3B"/>

            <rect x="18" y="118" width="156" height="22" fill="#276B3B"/>
            <text x="96" y="132" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#FFFFFF">PINTU DI SISI KANAN</text>
          </svg>
        </section>

        <section>
          <p class="section-heading" style="margin-bottom:8px;">Fasilitas Terdekat di Lantai 4</p>
          <div class="facility-chips-grid">
            <button type="button" class="facility-chip ${state.selectedFacility === 'toilet' ? 'active' : ''}" data-action="pick-facility" data-fac="toilet">
              ${window.gsmSymbol('toilet', 28, 'Toilet')}
              <span style="font-weight:700;font-size:12px;">Toilet (12m)</span>
            </button>
            <button type="button" class="facility-chip ${state.selectedFacility === 'mushola' ? 'active' : ''}" data-action="pick-facility" data-fac="mushola">
              ${window.gsmSymbol('mushola', 28, 'Mushola')}
              <span style="font-weight:700;font-size:12px;">Mushola (20m)</span>
            </button>
            <button type="button" class="facility-chip ${state.selectedFacility === 'tangga' ? 'active' : ''}" data-action="pick-facility" data-fac="tangga">
              ${window.gsmSymbol('tangga', 28, 'Tangga Darurat')}
              <span style="font-weight:700;font-size:12px;">Tangga Darurat (15m)</span>
            </button>
          </div>
          <p class="muted-copy" style="margin-top:6px;background:var(--putih);border:1.5px solid var(--kertas-200);padding:6px 10px;">
            ${facilityDetails[state.selectedFacility]}
          </p>
        </section>

        <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="btn-primary-biru" data-action="copy-link" data-url="https://arahin.app/tower-sains/r-402">
            <span>Bagikan Tautan Lokasi</span>
          </button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="btn-secondary-kertas" data-action="finish-journey">
              <span>Selesai</span>
            </button>
            <button type="button" class="btn-secondary-kertas" style="background:var(--kunyit-100);" data-action="goto" data-screen="7">
              <span>Mode Pengelola →</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Screen 7: Portal Pengelola & Analitik (Mobile + Toggleable Desktop View)
     ======================================================================== */
  function renderScreen7() {
    const qrRoom = DIRECTORY_ROOMS.find((r) => r.id === state.qrRoomId) || DIRECTORY_ROOMS[0];
    const mult = state.analyticsRange === '30d' ? 3 : 1;
    const stats = [
      { label: 'R-402', desc: 'Ruang Rapat L4', count: 142 * mult, pct: 100, top: true },
      { label: 'Poli Gigi', desc: 'Klinik K-201 L2', count: 98 * mult, pct: 69, top: false },
      { label: 'Toilet L2', desc: 'Fasilitas Umum L2', count: 76 * mult, pct: 54, top: false }
    ];

    return `
      <div class="screen-pad">
        <div class="row-between" style="flex-wrap:wrap;gap:8px;">
          <div>
            <span class="mono-label" style="color:var(--bata-700);">PORTAL PENGELOLA B2B · TOWER SAINS</span>
            <h1 class="subtitle-gsm" style="color:var(--biru-900);">Kelola Denah, Tautan QR, &amp; Analitik</h1>
          </div>
          <button type="button" class="status-pill kunyit" style="min-height:44px;padding:6px 12px;cursor:pointer;" data-action="toggle-desktop">
            ${state.desktopView ? '⇄ Kembali ke Tampilan Mobile (390px)' : '⇄ Buka Tampilan Desktop Lebar'}
          </button>
        </div>

        <div class="manager-grid">
          <section class="gsm-card" style="display:flex;flex-direction:column;gap:10px;">
            <div class="row-between">
              <h2 class="section-heading">1. Digitasi Denah Vision AI</h2>
              <span class="status-pill ${state.visionPublished ? 'daun' : 'kunyit'}">
                ${state.visionPublished ? 'TERPUBLIKASI ✓' : 'DRAF VISION AI'}
              </span>
            </div>

            <p class="mono-label" style="color:var(--biru-lorong);background:var(--biru-100);padding:6px 8px;border:1px solid var(--biru-900);">
              Draf Vision AI: 18 Ruang, 4 Pintu, 2 Lift Terdeteksi
            </p>

            <svg viewBox="0 0 320 156" width="100%" height="156" style="background:#FFFFFF;border:2px solid var(--biru-900);display:block;" role="group" aria-label="Editor poligon draf Vision AI">
              <rect x="0" y="0" width="320" height="156" fill="#F4EDE0"/>
              <line x1="0" y1="78" x2="320" y2="78" stroke="#DCE4F2" stroke-width="1.5"/>
              <line x1="160" y1="0" x2="160" y2="156" stroke="#DCE4F2" stroke-width="1.5"/>

              <g data-action="pick-poly" data-poly="R-401" style="cursor:pointer;">
                <rect x="14" y="14" width="92" height="54" fill="${state.selectedPolygon === 'R-401' ? '#FBE8C4' : '#DCE4F2'}" stroke="#22468C" stroke-width="2" stroke-dasharray="5 3"/>
                <circle cx="14" cy="14" r="3.5" fill="#22468C"/>
                <circle cx="106" cy="14" r="3.5" fill="#22468C"/>
                <circle cx="84" cy="68" r="4.5" fill="#F0B232" stroke="#121F3D" stroke-width="1.5"/>
                <text x="60" y="45" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10" fill="#121F3D">R-401</text>
              </g>

              <g data-action="pick-poly" data-poly="LIFT-L4" style="cursor:pointer;">
                <rect x="118" y="14" width="74" height="54" fill="${state.selectedPolygon === 'LIFT-L4' ? '#FBE8C4' : '#A9C9E8'}" stroke="#22468C" stroke-width="2.5"/>
                <circle cx="155" cy="68" r="4.5" fill="#F0B232" stroke="#121F3D" stroke-width="1.5"/>
                <text x="155" y="45" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#121F3D">LIFT-L4</text>
              </g>

              <g data-action="pick-poly" data-poly="R-402" style="cursor:pointer;">
                <rect x="204" y="14" width="102" height="60" fill="${state.selectedPolygon === 'R-402' ? '#FBE8C4' : '#F8DED6'}" stroke="#D2532B" stroke-width="2.5"/>
                <circle cx="204" cy="14" r="4" fill="#D2532B"/>
                <circle cx="306" cy="14" r="4" fill="#D2532B"/>
                <circle cx="306" cy="74" r="4" fill="#D2532B"/>
                <circle cx="242" cy="74" r="5" fill="#F0B232" stroke="#121F3D" stroke-width="1.5"/>
                <text x="255" y="46" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10.5" fill="#121F3D">R-402 ✓</text>
              </g>

              <g data-action="pick-poly" data-poly="TANGGA-TIMUR" style="cursor:pointer;">
                <rect x="204" y="96" width="102" height="46" fill="${state.selectedPolygon === 'TANGGA-TIMUR' ? '#FBE8C4' : '#DCE4F2'}" stroke="#22468C" stroke-width="2"/>
                <text x="255" y="123" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="#121F3D">TANGGA TIMUR</text>
              </g>

              <rect x="14" y="96" width="178" height="46" fill="#FFFFFF" stroke="#646B77" stroke-width="1.5" stroke-dasharray="4 3"/>
              <text x="103" y="122" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-size="9" fill="#646B77">NODE AKTIF: ${state.selectedPolygon}</text>
            </svg>

            <p class="muted-copy" style="font-size:12px;">
              Ketuk poligon ruang untuk memeriksa titik pintu sebelum publikasi GeoJSON (48 KB).
            </p>

            <button type="button" class="${state.visionPublished ? 'btn-primary-biru' : 'btn-primary-bata'}" data-action="publish-vision">
              <span>${state.visionPublished ? 'Denah L4 Terpublikasi · Perbarui' : 'Verifikasi & Publikasikan'}</span>
            </button>
          </section>

          <section class="gsm-card" style="display:flex;flex-direction:column;gap:10px;">
            <div class="row-between">
              <h2 class="section-heading">2. Generator Tautan &amp; QR Ruang</h2>
              ${window.gsmSymbol('pindai', 28, 'Pindai QR')}
            </div>

            <label for="qrRoomSelect" class="mono-label" style="color:var(--beton);">PILIH RUANGAN DIREKTORI</label>
            <select id="qrRoomSelect" data-action="change-qr-room" style="min-height:44px;width:100%;padding:8px 10px;border:2px solid var(--biru-900);background:var(--kertas);font-weight:700;font-size:13.5px;">
              ${DIRECTORY_ROOMS.map((r) => `
                <option value="${r.id}" ${r.id === state.qrRoomId ? 'selected' : ''}>${r.code} — ${r.name} (${r.floor})</option>
              `).join('')}
            </select>

            <div style="display:flex;align-items:center;gap:12px;background:var(--kertas);border:1.5px solid var(--biru-900);padding:10px;">
              ${renderQRPatternSVG(`https://${qrRoom.slug}`, 92)}
              <div style="flex:1;min-width:0;">
                <span class="mono-label" style="color:var(--bata-700);display:block;">TAUTAN TANPA INSTAL</span>
                <p style="font-family:var(--font-mono);font-weight:700;font-size:11.5px;color:var(--biru-900);word-break:break-all;margin:4px 0;">
                  ${qrRoom.slug}
                </p>
                <span style="font-size:11.5px;color:var(--beton);">Kode QR standar ISO · Siap pindai langsung</span>
              </div>
            </div>

            <button type="button" class="btn-primary-biru" data-action="copy-link" data-url="https://${qrRoom.slug}">
              ${window.gsmSymbol('pindai', 22)}
              <span>Salin Tautan &amp; Kode QR</span>
            </button>
          </section>

          <section class="gsm-card" style="display:flex;flex-direction:column;gap:10px;">
            <div class="row-between">
              <h2 class="section-heading">3. Analitik Tujuan Anonim</h2>
              <button type="button" class="status-pill" style="min-height:44px;min-width:44px;padding:6px 10px;cursor:pointer;" data-action="toggle-analytics-range">
                ${state.analyticsRange === '7d' ? '7 HARI' : '30 HARI'} ↻
              </button>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;">
              ${stats.map((item) => `
                <div class="bar-row">
                  <div class="row-between">
                    <span style="font-weight:700;font-size:13px;">${item.label} <span style="font-weight:400;color:var(--beton);font-size:11.5px;">· ${item.desc}</span></span>
                    <span style="font-family:var(--font-mono);font-weight:700;font-size:13px;color:var(--biru-900);">${item.label}: ${item.count}x</span>
                  </div>
                  <div class="bar-track">
                    <div class="bar-fill ${item.top ? 'top' : ''}" style="width:${item.pct}%;"></div>
                  </div>
                </div>
              `).join('')}
            </div>

            <div style="background:var(--kertas);border-left:4px solid var(--biru-lorong);padding:8px 10px;">
              <p style="font-weight:700;font-size:12px;color:var(--biru-900);">
                Data agregat anonim, tanpa pelacakan individu
              </p>
              <p class="muted-copy" style="font-size:11.5px;">
                Patuh UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP 2022).
              </p>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Screen 8: Mode Pendukung Jalur Keluar Darurat
     ======================================================================== */
  function renderScreen8() {
    return `
      <div class="screen-pad" style="color:var(--putih);">
        <section class="emergency-banner" role="alert">
          <div style="display:flex;align-items:center;gap:10px;">
            ${window.gsmSymbol('keluar', 42, 'Simbol Keluar Darurat ISO 7010')}
            <div>
              <p class="mono-label" style="color:var(--kertas);font-size:10.5px;">MODUL KESELAMATAN LURING · ISO 7010</p>
              <h1 style="font-family:var(--font-display);font-weight:900;font-size:18px;line-height:1.15;color:var(--putih);margin-top:2px;">
                MODE JALUR KELUAR DARURAT — LIFT DINONAKTIFKAN
              </h1>
            </div>
          </div>
        </section>

        <section class="emergency-card">
          <div class="row-between" style="margin-bottom:8px;">
            <span class="mono-label" style="color:var(--kunyit);">RUTE A* TERKUNCI LURING</span>
            <span class="status-pill daun" style="border-color:var(--putih);">BEBAS SINYAL</span>
          </div>

          <svg viewBox="0 0 330 166" width="100%" height="166" style="background:#121F3D;border:2px solid var(--putih);display:block;" role="img" aria-label="Peta jalur keluar darurat menuju Tangga Darurat Timur">
            <rect x="12" y="12" width="306" height="142" fill="#18294F" stroke="#F4EDE0" stroke-width="2"/>

            <rect x="26" y="22" width="96" height="54" fill="#3A1D1E" stroke="#F8DED6" stroke-width="2"/>
            <line x1="34" y1="30" x2="114" y2="68" stroke="#D2532B" stroke-width="3"/>
            <line x1="114" y1="30" x2="34" y2="68" stroke="#D2532B" stroke-width="3"/>
            <text x="74" y="52" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#FFFFFF">LIFT DIBLOKIR</text>

            <rect x="202" y="22" width="104" height="58" fill="#276B3B" stroke="#FFFFFF" stroke-width="2.5"/>
            <text x="254" y="45" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10.5" fill="#FFFFFF">Tangga Darurat</text>
            <text x="254" y="61" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10.5" fill="#F0B232">TIMUR (22m)</text>

            <rect x="156" y="114" width="150" height="30" fill="#276B3B" stroke="#F0B232" stroke-width="2"/>
            <text x="231" y="133" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#FFFFFF">TITIK KUMPUL UTARA</text>

            <path d="M 74 118 L 164 118 L 164 52 L 202 52" fill="none" stroke="#F0B232" stroke-width="5" stroke-dasharray="9 5" class="route-dash-anim"/>
            <path d="M 254 80 L 254 114" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-dasharray="5 4"/>

            <circle cx="74" cy="118" r="10" fill="#F0B232" stroke="#FFFFFF" stroke-width="2"/>
            <circle cx="74" cy="118" r="4" fill="#121F3D"/>
          </svg>

          <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;gap:10px;background:#121F3D;padding:8px 10px;border-left:4px solid var(--daun);">
              ${window.gsmSymbol('tangga', 28)}
              <div>
                <p style="font-family:var(--font-mono);font-weight:700;font-size:12.5px;color:var(--kunyit);">LANGKAH 1 · 22m</p>
                <p style="font-weight:700;font-size:13.5px;color:var(--putih);">Tangga Darurat Timur (22m)</p>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;background:#121F3D;padding:8px 10px;border-left:4px solid var(--kunyit);">
              ${window.gsmSymbol('keluar', 28)}
              <div>
                <p style="font-family:var(--font-mono);font-weight:700;font-size:12.5px;color:var(--kertas);">LANGKAH 2 · LANTAI DASAR</p>
                <p style="font-weight:700;font-size:13.5px;color:var(--putih);">Titik Kumpul Halaman Utara</p>
              </div>
            </div>
          </div>
        </section>

        <section class="earthquake-box" aria-label="Pengingat keselamatan gempa bumi">
          <p class="mono-label" style="color:var(--biru-900);margin-bottom:2px;">PENGINGAT KESELAMATAN GEMPA</p>
          <p style="font-weight:700;font-size:13px;line-height:1.45;color:var(--biru-900);">
            Jika gempa berlangsung, berlindung di bawah meja kokoh sebelum bergerak
          </p>
        </section>

        <div style="margin-top:auto;">
          <button type="button" class="btn-secondary-kertas" data-action="exit-emergency">
            <span>← Kembali ke Navigasi Tujuan</span>
          </button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Mount Interactive Engines (3D Map & Live Camera AR) After DOM Update
     ======================================================================== */
  function mountInteractiveEngines() {
    // Always stop previous AR camera stream & map loops first
    if (window.ArahinARCamera) {
      window.ArahinARCamera.unmount();
      window.ArahinARCamera.stopLiftWatcher();
    }
    if (window.ArahinSpatialMap3D) {
      window.ArahinSpatialMap3D.unmount();
    }

    if (state.screen === 3 && window.ArahinSpatialMap3D) {
      const el = document.getElementById('s3SpatialMount');
      window.ArahinSpatialMap3D.mount(el, {
        floor: state.activeFloor,
        is3D: state.map3D,
        stepMode: 'preview',
        liftFriendly: state.liftFriendly,
        startPointId: state.startPointId,
        destId: state.selectedDestId,
        savedCam: state.s3Cam,
        onCameraChange: (cam) => {
          state.s3Cam = cam;
        }
      });
    } else if (state.screen === 4) {
      if (window.ArahinSpatialMap3D) {
        const miniEl = document.getElementById('s4MinimapMount');
        window.ArahinSpatialMap3D.mount(miniEl, {
          floor: 'L1',
          is3D: state.s4Map3D,
          stepMode: 'ar-minimap',
          liftFriendly: state.liftFriendly,
          startPointId: state.startPointId,
          destId: state.selectedDestId,
          compact: true,
          walkProgressM: state.arWalkM,
          userHeadingDeg: state.arSteerDeg
        });
      }

      if (window.ArahinARCamera) {
        const arSession = window.ArahinARCamera.mount(
          {
            videoEl: document.getElementById('arLiveVideo'),
            canvasEl: document.getElementById('arOverlayCanvas'),
            fallbackEl: document.getElementById('arFallbackSvg'),
            distBadgeEl: document.getElementById('arDistBadge'),
            instructionEl: document.getElementById('arInstructionText'),
            sensorPillEl: document.getElementById('arSensorPill'),
            statusNoteEl: document.getElementById('arModeStatus')
          },
          {
            preferLiveCamera: state.preferLiveCamera,
            walkProgressM: state.arWalkM,
            manualSteerDeg: state.arSteerDeg,
            scanningSign: state.scanningSign,
            signConfirmed: state.signConfirmed,
            onPoseChange: (pose) => {
              if (window.ArahinSpatialMap3D) {
                window.ArahinSpatialMap3D.updateLivePose(pose);
              }
            },
            onCameraStatusChange: (status) => {
              state.liveCameraActive = !!status.live;
              const btn = document.getElementById('arCamToggleBtn');
              const lbl = document.getElementById('arCamToggleLabel');
              if (btn && lbl) {
                btn.classList.toggle('live-on', !!status.live);
                lbl.textContent = status.live ? 'KAMERA LIVE AKTIF' : 'SIMULASI (KETUK LIVE)';
              }
            },
            onAutoTiltDown: () => {
              if (state.screen === 4) {
                state.arrivedFloor4 = false;
                goToScreen(5, { resetFloorHandoff: true });
                showToast('Sensor mendeteksi ponsel ditundukkan: Kamera dijeda (Hemat Daya)');
              }
            }
          }
        );

        const walkSlider = document.getElementById('arWalkSlider');
        const steerSlider = document.getElementById('arSteerSlider');
        const walkVal = document.getElementById('arWalkVal');
        const steerVal = document.getElementById('arSteerVal');

        if (walkSlider && arSession) {
          walkSlider.addEventListener('input', (ev) => {
            state.arWalkM = Number(ev.target.value) || 0;
            if (walkVal) walkVal.textContent = `${Math.round(state.arWalkM)}m / 18m`;
            arSession.setManualWalk(state.arWalkM);
          });
        }
        if (steerSlider && arSession) {
          steerSlider.addEventListener('input', (ev) => {
            state.arSteerDeg = Number(ev.target.value) || 0;
            if (steerVal) steerVal.textContent = `${Math.round(state.arSteerDeg)}°`;
            arSession.setManualSteer(state.arSteerDeg);
          });
        }
      }
    } else if (state.screen === 5) {
      if (window.ArahinSpatialMap3D) {
        const s5El = document.getElementById('s5SpatialMount');
        window.ArahinSpatialMap3D.mount(s5El, {
          floor: state.arrivedFloor4 ? 'L4' : 'L1',
          is3D: state.s5Map3D,
          stepMode: state.arrivedFloor4 ? 'on-l4' : 'at-lift-l1',
          liftFriendly: state.liftFriendly,
          startPointId: state.startPointId,
          destId: state.selectedDestId,
          savedCam: state.s5Cam,
          onCameraChange: (cam) => {
            state.s5Cam = cam;
          }
        });
      }
      if (!state.arrivedFloor4 && window.ArahinARCamera) {
        window.ArahinARCamera.watchLiftToResume(() => {
          if (state.screen === 5 && !state.arrivedFloor4) {
            goToScreen(4);
            showToast('Ponsel diangkat tegak: Panduan Kamera AR dilanjutkan');
          }
        });
      }
    }
  }

  function refreshPhoneQrModal() {
    const box = document.getElementById('livePhoneQrBox');
    const inp = document.getElementById('qrCustomUrlInput');
    if (!box) return;
    const defaultUrl = window.location.href;
    const targetUrl = (state.qrCustomUrl || defaultUrl).trim();
    if (inp && document.activeElement !== inp) {
      inp.value = targetUrl;
    }
    box.innerHTML = renderQRPatternSVG(targetUrl, 144);
  }

  /* ========================================================================
     Master Render & Event Delegation
     ======================================================================== */
  function renderAll() {
    const stage = document.getElementById('studioStage');
    const frame = document.getElementById('deviceFrame');
    const urlText = document.getElementById('browserUrlText');
    const brandSlot = document.getElementById('headerBrandSlot');
    const managerBtn = document.getElementById('headerManagerBtn');
    const emergencyBtn = document.getElementById('headerEmergencyBtn');
    const viewport = document.getElementById('screenViewport');
    const dock = document.getElementById('demoSwitcherDock');
    const mobileFab = document.getElementById('mobileDockToggle');
    const desktopStudioBtn = document.getElementById('studioDesktopBtn');
    const cleanModeBtn = document.getElementById('studioCleanBtn');

    stage.classList.toggle('clean-recording', state.cleanRecording);
    frame.classList.toggle('desktop-mode', state.desktopView && state.screen === 7);
    frame.classList.toggle('emergency-theme', state.screen === 8);

    urlText.textContent = SCREEN_URLS[state.screen]();
    brandSlot.innerHTML = window.ARAHIN_ICONS.lockupTerang;

    managerBtn.classList.toggle('active', state.screen === 7);
    emergencyBtn.classList.toggle('active', state.screen === 8);
    emergencyBtn.innerHTML = `${window.gsmSymbol('keluar', 24)}<span>Keluar Darurat</span>`;

    if (desktopStudioBtn) {
      desktopStudioBtn.classList.toggle('active', state.desktopView && state.screen === 7);
      desktopStudioBtn.textContent = (state.desktopView && state.screen === 7)
        ? 'Layar 7: Mode Desktop Aktif'
        : 'Layar 7: Uji Tampilan Desktop';
    }
    if (cleanModeBtn) {
      cleanModeBtn.classList.toggle('active', state.cleanRecording);
    }
    if (mobileFab) {
      mobileFab.textContent = state.mobileDockOpen ? 'Tutup ✕' : `Layar ${state.screen}/8 ▾`;
    }

    const renderers = {
      1: renderScreen1,
      2: renderScreen2,
      3: renderScreen3,
      4: renderScreen4,
      5: renderScreen5,
      6: renderScreen6,
      7: renderScreen7,
      8: renderScreen8
    };
    viewport.innerHTML = renderers[state.screen]();

    dock.classList.toggle('mobile-open', state.mobileDockOpen);
    dock.innerHTML = Object.entries(SCREEN_NAMES).map(([numStr, label]) => {
      const n = Number(numStr);
      const isEm = n === 8;
      return `<button type="button" class="dock-step-btn ${isEm ? 'emergency' : ''} ${state.screen === n ? 'active' : ''}" data-action="goto" data-screen="${n}" title="Lompat ke Layar ${n}">${label}</button>`;
    }).join('');

    mountInteractiveEngines();
  }

  function handleAction(target) {
    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    switch (action) {
      case 'goto': {
        const sc = Number(actionEl.getAttribute('data-screen'));
        if (sc === 4 && window.ArahinARCamera) {
          window.ArahinARCamera.requestOrientationPermissionFromGesture();
        }
        goToScreen(sc, { resetFloorHandoff: sc === 5 && state.screen === 4 });
        break;
      }
      case 'start-ar-guide': {
        if (window.ArahinARCamera) {
          window.ArahinARCamera.requestOrientationPermissionFromGesture();
        }
        state.preferLiveCamera = true;
        goToScreen(4);
        break;
      }
      case 'toggle-ar-camera': {
        if (window.ArahinARCamera) {
          window.ArahinARCamera.requestOrientationPermissionFromGesture();
        }
        state.preferLiveCamera = !state.preferLiveCamera;
        renderAll();
        showToast(state.preferLiveCamera
          ? 'Meminta aliran Kamera Belakang Live...'
          : 'Beralih ke Mode Simulasi Koridor AR');
        break;
      }
      case 'home': {
        goToScreen(1);
        break;
      }
      case 'toggle-mobile-dock': {
        state.mobileDockOpen = !state.mobileDockOpen;
        const dock = document.getElementById('demoSwitcherDock');
        const fab = document.getElementById('mobileDockToggle');
        if (dock) dock.classList.toggle('mobile-open', state.mobileDockOpen);
        if (fab) fab.textContent = state.mobileDockOpen ? 'Tutup ✕' : `Layar ${state.screen}/8 ▾`;
        break;
      }
      case 'open-phone-qr': {
        const modal = document.getElementById('phoneQrModal');
        if (modal) {
          modal.hidden = false;
          refreshPhoneQrModal();
        }
        break;
      }
      case 'close-phone-qr': {
        const modal = document.getElementById('phoneQrModal');
        if (modal) modal.hidden = true;
        break;
      }
      case 'copy-qr-url': {
        const inp = document.getElementById('qrCustomUrlInput');
        const url = (inp && inp.value.trim()) || window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
        }
        showToast(`URL disalin: ${url}`);
        break;
      }
      case 'toggle-manager': {
        if (state.screen === 7) {
          goToScreen(state.prevScreen === 7 ? 1 : state.prevScreen);
        } else {
          goToScreen(7);
        }
        break;
      }
      case 'toggle-emergency': {
        if (state.screen === 8) {
          goToScreen(state.prevScreen || 1);
        } else {
          goToScreen(8);
        }
        break;
      }
      case 'exit-emergency': {
        goToScreen(state.prevScreen || 1);
        break;
      }
      case 'pick-start': {
        const pt = actionEl.getAttribute('data-start');
        if (START_POINTS[pt]) {
          state.startPointId = pt;
          state.s3Cam = null;
          renderAll();
          showToast(`Titik mulai diatur: ${START_POINTS[pt].name}`);
        }
        break;
      }
      case 'trigger-mic': {
        if (state.isListening) return;
        state.isListening = true;
        renderAll();
        setTimeout(() => {
          state.isListening = false;
          state.voiceQuery = 'Cari ruang rapat terdekat tanpa tangga';
          state.liftFriendly = true;
          state.selectedDestId = 'r-402';
          renderAll();
          showToast('Suara dikenali: "Cari ruang rapat terdekat tanpa tangga"');
        }, 1000);
        break;
      }
      case 'voice-chip': {
        state.voiceQuery = actionEl.getAttribute('data-query') || state.voiceQuery;
        state.selectedDestId = actionEl.getAttribute('data-dest') || 'r-402';
        renderAll();
        showToast(`Voice AI memfilter direktori: "${state.voiceQuery}"`);
        break;
      }
      case 'toggle-lift': {
        state.liftFriendly = !state.liftFriendly;
        renderAll();
        showToast(state.liftFriendly
          ? 'Filter Rute Ramah Lift diaktifkan (tanpa tangga)'
          : 'Filter tangga standar diaktifkan');
        break;
      }
      case 'select-dest-route': {
        const dest = actionEl.getAttribute('data-dest');
        if (dest) state.selectedDestId = dest;
        state.activeFloor = 'L1';
        state.s3Cam = null;
        goToScreen(3, { preserveFloor: true });
        break;
      }
      case 'set-3d': {
        state.map3D = actionEl.getAttribute('data-val') === 'true';
        state.s3Cam = null;
        renderAll();
        break;
      }
      case 'set-s4-3d': {
        state.s4Map3D = actionEl.getAttribute('data-val') === 'true';
        renderAll();
        break;
      }
      case 'set-s5-3d': {
        state.s5Map3D = actionEl.getAttribute('data-val') === 'true';
        state.s5Cam = null;
        renderAll();
        break;
      }
      case 'set-floor': {
        state.activeFloor = actionEl.getAttribute('data-floor') || 'L1';
        state.s3Cam = null;
        renderAll();
        break;
      }
      case 'scan-sign': {
        if (state.scanningSign) return;
        state.scanningSign = true;
        renderAll();
        setTimeout(() => {
          state.scanningSign = false;
          state.signConfirmed = true;
          if (state.screen === 4) renderAll();
          showToast('Papan R-102 terverifikasi! Posisi koridor L1 akurat.');
        }, 900);
        break;
      }
      case 'simulate-tilt-down': {
        state.arrivedFloor4 = false;
        goToScreen(5, { resetFloorHandoff: true });
        showToast('Ponsel ditundukkan: Kamera dijeda otomatis (Hemat Daya)');
        break;
      }
      case 'confirm-floor-4': {
        state.arrivedFloor4 = true;
        state.s5Cam = null;
        renderAll();
        showToast('Peta diperbarui ke Lantai 4 — Sisa 20m ke R-402');
        break;
      }
      case 'set-s5-floor': {
        state.arrivedFloor4 = actionEl.getAttribute('data-l4') === 'true';
        state.s5Cam = null;
        renderAll();
        break;
      }
      case 'pick-facility': {
        state.selectedFacility = actionEl.getAttribute('data-fac') || 'toilet';
        renderAll();
        break;
      }
      case 'copy-link': {
        const url = actionEl.getAttribute('data-url') || 'https://arahin.app/tower-sains/r-402';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
        }
        showToast(`Tautan disalin: ${url}`);
        break;
      }
      case 'finish-journey': {
        state.arrivedFloor4 = false;
        state.signConfirmed = false;
        state.arWalkM = 0;
        state.arSteerDeg = 0;
        goToScreen(1);
        showToast('Perjalanan selesai! Siap memulai simulasi baru.');
        break;
      }
      case 'toggle-desktop': {
        if (state.screen !== 7) {
          state.screen = 7;
          state.desktopView = true;
        } else {
          state.desktopView = !state.desktopView;
        }
        renderAll();
        break;
      }
      case 'pick-poly': {
        state.selectedPolygon = actionEl.getAttribute('data-poly') || 'R-402';
        renderAll();
        break;
      }
      case 'publish-vision': {
        state.visionPublished = true;
        renderAll();
        showToast('Denah Lantai 4 (18 Ruang, 4 Pintu, 2 Lift) resmi dipublikasikan!');
        break;
      }
      case 'toggle-analytics-range': {
        state.analyticsRange = state.analyticsRange === '7d' ? '30d' : '7d';
        renderAll();
        break;
      }
      case 'toggle-clean-recording': {
        state.cleanRecording = !state.cleanRecording;
        renderAll();
        showToast(state.cleanRecording
          ? 'Mode Rekam Bersih aktif (tekan H untuk menampilkan bar atas)'
          : 'Bar studio ditampilkan kembali');
        break;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.body.addEventListener('click', (e) => {
      const modal = document.getElementById('phoneQrModal');
      if (modal && !modal.hidden && e.target === modal) {
        modal.hidden = true;
        return;
      }
      handleAction(e.target);
    });

    document.body.addEventListener('change', (e) => {
      const target = e.target;
      if (target && target.getAttribute('data-action') === 'change-qr-room') {
        state.qrRoomId = target.value;
        renderAll();
        showToast(`Kode QR diperbarui untuk ${target.value.toUpperCase()}`);
      }
    });

    const qrInput = document.getElementById('qrCustomUrlInput');
    if (qrInput) {
      qrInput.addEventListener('input', (e) => {
        state.qrCustomUrl = e.target.value;
        refreshPhoneQrModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = document.getElementById('phoneQrModal');
        if (modal && !modal.hidden) {
          modal.hidden = true;
          return;
        }
      }
      if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key >= '1' && e.key <= '8') {
        goToScreen(Number(e.key));
      } else if (e.key === 'ArrowRight') {
        goToScreen(Math.min(8, state.screen + 1));
      } else if (e.key === 'ArrowLeft') {
        goToScreen(Math.max(1, state.screen - 1));
      } else if (e.key.toLowerCase() === 'd') {
        state.screen = 7;
        state.desktopView = !state.desktopView;
        renderAll();
      } else if (e.key.toLowerCase() === 'h') {
        state.cleanRecording = !state.cleanRecording;
        renderAll();
      }
    });

    const params = new URLSearchParams(window.location.search);
    const qScreen = Number(params.get('screen'));
    if (qScreen >= 1 && qScreen <= 8) state.screen = qScreen;
    if (params.get('desktop') === '1') state.desktopView = true;
    if (params.get('map3d') === '0') state.map3D = false;
    if (params.get('map3d') === '1') state.map3D = true;
    if (params.get('floor')) state.activeFloor = params.get('floor');
    if (params.get('l4') === '1') state.arrivedFloor4 = true;
    if (params.get('clean') === '1') state.cleanRecording = true;

    renderAll();

    // Register Offline PWA Service Worker
    if ('serviceWorker' in navigator && (window.isSecureContext || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });
})();
