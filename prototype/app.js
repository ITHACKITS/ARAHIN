/* ==========================================================================
   ARAHIN Interactive 8-Screen Prototype Engine (100% Mock Data, Zero Backend)
   ========================================================================== */

(function () {
  const state = {
    screen: 1,
    prevScreen: 1,
    desktopView: false,
    cleanRecording: false,

    // Screen 1 state
    startPointId: 'pintu-utama',

    // Screen 2 state
    voiceQuery: 'Cari ruang rapat terdekat tanpa tangga',
    isListening: false,
    liftFriendly: true,
    selectedDestId: 'r-402',

    // Screen 3 state
    map3D: false,
    activeFloor: 'L1',

    // Screen 4 state
    scanningSign: false,
    signConfirmed: false,

    // Screen 5 state
    arrivedFloor4: false,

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

    // Auto-manage desktop preview toggle when leaving Screen 7 unless explicitly kept
    if (num !== 7 && state.desktopView) {
      state.desktopView = false;
    }
    if (num === 3 && !options.preserveFloor) {
      state.activeFloor = 'L1';
    }
    if (num === 5 && options.resetFloorHandoff) {
      state.arrivedFloor4 = false;
    }

    state.screen = num;
    renderAll();

    const vp = document.getElementById('screenViewport');
    if (vp) vp.scrollTop = 0;
  }

  /* ========================================================================
     SVG Spatial Floorplan Renderer (Screen 3 & Screen 5)
     Supports 2D Flat & 3D Isometric Extruded Walls (Zero Gradients)
     ======================================================================== */
  function renderFloorplanSVG(floor, opts = {}) {
    const is3D = !!opts.is3D;
    const stepMode = opts.stepMode || 'preview'; // 'preview' | 'at-lift-l1' | 'on-l4'
    const liftFriendly = state.liftFriendly;

    if (floor === 'L1') {
      const start = getStartPoint();
      const targetX = liftFriendly ? 175 : 275;
      const targetY = 58;

      const userPos = stepMode === 'at-lift-l1'
        ? { x: 175, y: 74 }
        : { x: start.x, y: start.y > 92 ? 188 : 132 };

      const startSvgY = start.id === 'pintu-utama' ? 192 : (start.id === 'meja-info' ? 132 : 142);
      const startSvgX = start.id === 'pintu-barat' ? 56 : 175;

      const routePath = stepMode === 'at-lift-l1'
        ? `M 175 192 L 175 74`
        : (start.id === 'pintu-barat'
          ? `M 56 142 L 175 142 L ${targetX} ${targetY}`
          : `M ${startSvgX} ${startSvgY} L 175 132 L ${targetX} ${targetY}`);

      return `
      <div class="spatial-svg-wrap ${is3D ? 'is-3d' : ''}">
        <svg viewBox="0 0 340 230" width="100%" height="100%" role="img" aria-label="Denah Lantai 1 Tower Sains">
          <!-- Floor Slab -->
          <rect x="14" y="14" width="312" height="202" fill="#F4EDE0" stroke="#121F3D" stroke-width="3"/>

          <!-- Corridor Grid Lines -->
          <line x1="14" y1="118" x2="326" y2="118" stroke="#E6DEC8" stroke-width="1.5"/>
          <line x1="175" y1="14" x2="175" y2="216" stroke="#E6DEC8" stroke-width="1.5"/>

          <!-- Rooms L1 -->
          <!-- Resepsionis & Info -->
          <g>
            <polygon class="wall-extrusion" points="26,30 122,30 128,22 32,22" fill="#1A3770"/>
            <polygon class="wall-extrusion" points="122,30 122,102 128,94 128,22" fill="#22468C"/>
            <rect x="26" y="30" width="96" height="72" fill="#FFFFFF" stroke="#22468C" stroke-width="2.5"/>
            <!-- Door gap -->
            <line x1="88" y1="102" x2="110" y2="102" stroke="#F0B232" stroke-width="4"/>
            <text x="74" y="64" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10.5" fill="#121F3D">Resepsionis</text>
            <text x="74" y="78" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-size="9.5" fill="#646B77">R-101</text>
          </g>

          <!-- Lift Utama Shaft -->
          <g>
            <polygon class="wall-extrusion" points="140,26 212,26 218,18 146,18" fill="#1A3770"/>
            <polygon class="wall-extrusion" points="212,26 212,86 218,78 218,18" fill="#22468C"/>
            <rect x="140" y="26" width="72" height="60" fill="#DCE4F2" stroke="#22468C" stroke-width="3"/>
            <!-- Wide accessible lift door -->
            <line x1="160" y1="86" x2="192" y2="86" stroke="#F0B232" stroke-width="5"/>
            <text x="176" y="46" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10.5" fill="#121F3D">Lift Utama</text>
            <text x="176" y="60" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#22468C">L1 - L4</text>
          </g>

          <!-- Tangga & Toilet Timur -->
          <g>
            <polygon class="wall-extrusion" points="232,28 314,28 320,20 238,20" fill="#1A3770"/>
            <rect x="232" y="28" width="82" height="64" fill="#A9C9E8" stroke="#22468C" stroke-width="2.5"/>
            <line x1="258" y1="92" x2="282" y2="92" stroke="#F0B232" stroke-width="4"/>
            <text x="273" y="56" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">Tangga &amp;</text>
            <text x="273" y="69" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">Toilet L1</text>
          </g>

          <!-- Ruang Tunggu Barat -->
          <g>
            <polygon class="wall-extrusion" points="26,150 120,150 126,142 32,142" fill="#1A3770"/>
            <rect x="26" y="150" width="94" height="54" fill="#FFFFFF" stroke="#22468C" stroke-width="2"/>
            <text x="73" y="176" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">Ruang Tunggu</text>
            <text x="73" y="189" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-size="9" fill="#646B77">LOBI BARAT</text>
          </g>

          <!-- Tangga Darurat Timur -->
          <g>
            <rect x="234" y="150" width="80" height="54" fill="#DCEEE1" stroke="#276B3B" stroke-width="2"/>
            <text x="274" y="175" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="9.5" fill="#121F3D">Tangga</text>
            <text x="274" y="188" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="#276B3B">DARURAT</text>
          </g>

          <!-- Pintu Utama Badge -->
          <rect x="132" y="196" width="88" height="20" fill="#22468C"/>
          <text x="176" y="209" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#FFFFFF">PINTU UTAMA</text>

          <!-- A* Route Line in Bata (#D2532B) -->
          <path d="${routePath}" fill="none" stroke="#D2532B" stroke-width="5" stroke-linecap="square" stroke-linejoin="miter" class="route-dash-anim"/>

          <!-- Lift Symbol Plate Marker -->
          <g transform="translate(163, 66) scale(0.2)">
            <path fill="#22468C" d="M9.6 10.8 L110.6 9.2 L109.6 110.8 L10.4 109.4 Z"/>
            <path fill="#F4EDE0" d="M30 23 L90 22 L91 97 L29 98 Z"/>
            <path fill="#22468C" d="M60 32 L75 52 H45 Z"/>
            <path fill="#22468C" d="M60 88 L45 68 H75 Z"/>
          </g>

          <!-- Anda di Sini Symbol Plate Marker -->
          <g transform="translate(${(stepMode === 'at-lift-l1' ? userPos.x : startSvgX) - 13}, ${(stepMode === 'at-lift-l1' ? userPos.y : startSvgY) - 13}) scale(0.22)">
            <path fill="#22468C" d="M9.2 11.4 L110.8 9.4 L109.4 110.6 L10.8 109.2 Z"/>
            <circle cx="60" cy="60" r="32" fill="#F0B232"/>
            <circle cx="60" cy="60" r="15" fill="#22468C"/>
            <circle cx="60" cy="60" r="7" fill="#F4EDE0"/>
          </g>
        </svg>
      </div>`;
    }

    if (floor === 'L4') {
      return `
      <div class="spatial-svg-wrap ${is3D ? 'is-3d' : ''}">
        <svg viewBox="0 0 340 230" width="100%" height="100%" role="img" aria-label="Denah Lantai 4 Sisi Timur">
          <rect x="14" y="14" width="312" height="202" fill="#F4EDE0" stroke="#121F3D" stroke-width="3"/>
          <line x1="14" y1="118" x2="326" y2="118" stroke="#E6DEC8" stroke-width="1.5"/>

          <!-- R-401 -->
          <g>
            <polygon class="wall-extrusion" points="26,28 122,28 128,20 32,20" fill="#1A3770"/>
            <rect x="26" y="28" width="96" height="68" fill="#FFFFFF" stroke="#22468C" stroke-width="2"/>
            <text x="74" y="60" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10.5" fill="#121F3D">Lab Data</text>
            <text x="74" y="74" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-size="10" fill="#646B77">R-401</text>
          </g>

          <!-- Lift Utama L4 -->
          <g>
            <polygon class="wall-extrusion" points="138,26 206,26 212,18 144,18" fill="#1A3770"/>
            <rect x="138" y="26" width="68" height="62" fill="#DCE4F2" stroke="#22468C" stroke-width="3"/>
            <line x1="156" y1="88" x2="188" y2="88" stroke="#F0B232" stroke-width="5"/>
            <text x="172" y="50" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">Lift Utama</text>
            <text x="172" y="64" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#22468C">L4</text>
          </g>

          <!-- DESTINATION: Ruang Rapat R-402 -->
          <g>
            <polygon class="wall-extrusion" points="222,26 316,26 324,16 230,16" fill="#A63A17"/>
            <polygon class="wall-extrusion" points="316,26 316,104 324,94 324,16" fill="#D2532B"/>
            <rect x="222" y="26" width="94" height="78" fill="#F8DED6" stroke="#D2532B" stroke-width="3.5"/>
            <!-- Door opening on corridor -->
            <line x1="246" y1="104" x2="278" y2="104" stroke="#F0B232" stroke-width="5"/>
            <text x="269" y="52" text-anchor="middle" font-family="Hubot Sans Condensed, Hubot Sans" font-weight="900" font-size="13" fill="#121F3D">RUANG RAPAT</text>
            <text x="269" y="68" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="12" fill="#A63A17">R-402</text>
          </g>

          <!-- Facilities South Side L4 -->
          <rect x="26" y="146" width="88" height="56" fill="#FFFFFF" stroke="#22468C" stroke-width="2"/>
          <text x="70" y="172" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">Toilet L4</text>
          <text x="70" y="186" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-size="9" fill="#646B77">12m</text>

          <rect x="126" y="146" width="92" height="56" fill="#FFFFFF" stroke="#22468C" stroke-width="2"/>
          <text x="172" y="172" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">Mushola L4</text>
          <text x="172" y="186" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-size="9" fill="#646B77">20m</text>

          <rect x="230" y="146" width="86" height="56" fill="#DCEEE1" stroke="#276B3B" stroke-width="2"/>
          <text x="273" y="172" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="9.5" fill="#121F3D">Tangga Darurat</text>
          <text x="273" y="186" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="#276B3B">15m</text>

          <!-- A* Route Line L4: Lift Utama -> Corridor -> R-402 Door -->
          <path d="M 172 92 L 172 124 L 262 124 L 262 96" fill="none" stroke="#D2532B" stroke-width="5" stroke-linecap="square" class="route-dash-anim"/>

          <!-- Anda di Sini at Lift Exit -->
          <g transform="translate(159, 80) scale(0.22)">
            <path fill="#22468C" d="M9.2 11.4 L110.8 9.4 L109.4 110.6 L10.8 109.2 Z"/>
            <circle cx="60" cy="60" r="32" fill="#F0B232"/>
            <circle cx="60" cy="60" r="15" fill="#22468C"/>
            <circle cx="60" cy="60" r="7" fill="#F4EDE0"/>
          </g>

          <!-- Tujuan Bata Plate Marker on R-402 -->
          <g transform="translate(250, 74) scale(0.22)">
            <path fill="#D2532B" d="M10.8 9.6 L110.4 11.2 L109.2 110.4 L9.4 109.0 Z"/>
            <path fill="#F4EDE0" d="M36 96 V54 C36 38 46 28 60 28 C74 28 84 38 84 54 V96 Z"/>
            <circle cx="60" cy="66" r="9" fill="#D2532B"/>
          </g>
        </svg>
      </div>`;
    }

    // Intermediate Floors L2 & L3
    const floorTitle = floor === 'L2' ? 'Poli Gigi K-201' : 'Aula Seminar R-305';
    const secondRoom = floor === 'L2' ? 'Mushola Timur' : 'Ruang Diskusi R-302';
    return `
      <div class="spatial-svg-wrap ${is3D ? 'is-3d' : ''}">
        <svg viewBox="0 0 340 230" width="100%" height="100%" role="img" aria-label="Denah ${floor}">
          <rect x="14" y="14" width="312" height="202" fill="#F4EDE0" stroke="#121F3D" stroke-width="3"/>
          <polygon class="wall-extrusion" points="26,28 126,28 132,20 32,20" fill="#1A3770"/>
          <rect x="26" y="28" width="100" height="72" fill="#A9C9E8" stroke="#22468C" stroke-width="2.5"/>
          <text x="76" y="62" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10.5" fill="#121F3D">${floorTitle}</text>
          <text x="76" y="77" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-size="9.5" fill="#121F3D">${floor}</text>

          <polygon class="wall-extrusion" points="140,26 208,26 214,18 146,18" fill="#1A3770"/>
          <rect x="140" y="26" width="68" height="64" fill="#DCE4F2" stroke="#22468C" stroke-width="3"/>
          <text x="174" y="52" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">Poros Lift</text>
          <text x="174" y="68" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10" fill="#D2532B">LEWATI ${floor} ↑</text>

          <rect x="224" y="28" width="90" height="72" fill="#FFFFFF" stroke="#22468C" stroke-width="2"/>
          <text x="269" y="64" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">${secondRoom}</text>

          <rect x="26" y="142" width="288" height="58" fill="#FFFFFF" stroke="#E6DEC8" stroke-width="2"/>
          <text x="170" y="174" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10.5" fill="#22468C">TRANSIT LIFT UTAMA MENUJU L4 (R-402)</text>
        </svg>
      </div>`;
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

          <!-- Interactive Mini Lobby Map -->
          <svg class="mini-lobby-svg" viewBox="0 0 340 124" role="group" aria-label="Peta mini lobi lantai 1">
            <rect x="8" y="8" width="324" height="108" fill="#F4EDE0" stroke="#22468C" stroke-width="2"/>
            <rect x="128" y="14" width="84" height="32" fill="#DCE4F2" stroke="#22468C" stroke-width="2"/>
            <text x="170" y="34" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#22468C">LIFT UTAMA L1</text>

            <!-- Route preview line -->
            <line x1="${start.x}" y1="${start.y}" x2="170" y2="46" stroke="#D2532B" stroke-width="3.5" stroke-dasharray="6 4"/>

            <!-- Tap Point 1: Pintu Barat -->
            <g data-action="pick-start" data-start="pintu-barat" style="cursor:pointer;">
              <rect x="16" y="52" width="84" height="38" fill="${state.startPointId === 'pintu-barat' ? '#F0B232' : '#FFFFFF'}" stroke="#121F3D" stroke-width="2"/>
              <text x="58" y="75" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="#121F3D">PINTU BARAT</text>
            </g>

            <!-- Tap Point 2: Meja Info -->
            <g data-action="pick-start" data-start="meja-info" style="cursor:pointer;">
              <rect x="234" y="44" width="90" height="36" fill="${state.startPointId === 'meja-info' ? '#F0B232' : '#FFFFFF'}" stroke="#121F3D" stroke-width="2"/>
              <text x="279" y="66" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="#121F3D">MEJA INFO L1</text>
            </g>

            <!-- Tap Point 3: Pintu Utama -->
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

        <!-- Primary & Voice Actions -->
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

        <!-- Prominent Voice AI Hero -->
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

        <!-- Clickable Demo Voice Input Chips -->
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

        <!-- Accessible Lift-Friendly Toggle Pill -->
        <button type="button" class="toggle-pill-btn ${state.liftFriendly ? 'checked' : ''}" data-action="toggle-lift" aria-pressed="${state.liftFriendly}">
          <span style="display:flex;align-items:center;gap:8px;">
            ${window.gsmSymbol('akses', 26)}
            ${window.gsmSymbol('lift', 26)}
            <span>Rute Ramah Lift (Tanpa Tangga)</span>
          </span>
          <span class="toggle-check-box">${state.liftFriendly ? '✓' : ''}</span>
        </button>

        <!-- Directory-Bound Results -->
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
     Screen 3: Peta Rute Spasial 2D / 3D Sederhana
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
        <!-- Header & 2D / 3D Switch -->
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

        <!-- Floor Selector Pills in Atkinson Hyperlegible Mono -->
        <div class="row-between">
          <div class="floor-pills-bar" role="tablist" aria-label="Pilih Lantai">
            ${['L1', 'L2', 'L3', 'L4'].map((fl) => `
              <button type="button" role="tab" aria-selected="${state.activeFloor === fl}" class="floor-pill ${state.activeFloor === fl ? 'active' : ''}" data-action="set-floor" data-floor="${fl}">
                ${fl}
              </button>
            `).join('')}
          </div>
          <span class="status-pill">${state.map3D ? '3D DINDING' : '2D DATAR'}</span>
        </div>

        <!-- Interactive 2D / 3D Spatial Floorplan -->
        <div class="spatial-map-stage">
          ${renderFloorplanSVG(state.activeFloor, { is3D: state.map3D, stepMode: 'preview' })}
        </div>

        <!-- Legend Strip -->
        <div class="row-between" style="font-size:11.5px;background:var(--putih);border:1.5px solid var(--biru-900);padding:6px 10px;">
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:700;">
            <span style="width:14px;height:4px;background:var(--bata);display:inline-block;"></span> Jalur A* (${start.distM}m)
          </span>
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:700;">
            <span style="width:12px;height:4px;background:var(--kunyit);display:inline-block;"></span> Bukaan Pintu
          </span>
          <span class="mono-label" style="color:var(--biru-lorong);">${state.liftFriendly ? 'RAMAH LIFT' : 'JALUR TANGGA'}</span>
        </div>

        <!-- Step Summary Card -->
        <section class="gsm-card" style="padding:11px 12px;">
          <div class="row-between" style="margin-bottom:3px;">
            <span class="mono-label" style="color:var(--bata-700);">TAHAP AKTIF · ${state.activeFloor}</span>
            <span class="mono-label" style="color:var(--biru-lorong);">18m + 20m = 38m</span>
          </div>
          <p class="body-copy" style="font-weight:700;">${stepInfo}</p>
        </section>

        <!-- Primary CTA to AR Camera -->
        <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="btn-primary-bata" data-action="goto" data-screen="4">
            ${window.gsmSymbol('kamera-ar', 26)}
            <span>Mulai Panduan Kamera</span>
          </button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Screen 4: Panduan Arah Kamera AR (Split-Screen Angkat-Tunduk)
     ======================================================================== */
  function renderScreen4() {
    return `
      <div class="ar-split-container">
        <!-- Top 55%: Stylized Architectural Corridor Camera View (Flat, Zero Gradients) -->
        <section class="ar-camera-top" aria-label="Panduan Kamera AR Lorong Lantai 1">
          <svg class="ar-corridor-svg" viewBox="0 0 390 400" preserveAspectRatio="none">
            <!-- Ceiling -->
            <polygon points="0,0 390,0 285,125 105,125" fill="#DCE4F2"/>
            <!-- Ceiling Lamp Panels -->
            <polygon points="155,22 235,22 222,44 168,44" fill="#FFFFFF" stroke="#22468C" stroke-width="1.5"/>
            <polygon points="172,66 218,66 210,80 180,80" fill="#FFFFFF" stroke="#22468C" stroke-width="1.5"/>

            <!-- Left Corridor Wall -->
            <polygon points="0,0 105,125 105,265 0,400" fill="#F4EDE0" stroke="#121F3D" stroke-width="2"/>
            <!-- Left Wall Lift Portal Ahead-Left -->
            <polygon points="56,118 98,136 98,266 56,322" fill="#22468C" stroke="#121F3D" stroke-width="2"/>
            <polygon points="64,134 92,146 92,262 64,306" fill="#A9C9E8"/>
            <rect x="58" y="102" width="42" height="16" fill="#F0B232" stroke="#121F3D" stroke-width="1.5"/>
            <text x="79" y="113" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="8.5" fill="#121F3D">LIFT L1</text>

            <!-- Right Corridor Wall -->
            <polygon points="390,0 285,125 285,265 390,400" fill="#E6DEC8" stroke="#121F3D" stroke-width="2"/>
            <!-- Right Room Door & Signboard R-102 -->
            <polygon points="312,138 356,96 356,348 312,292" fill="#FFFFFF" stroke="#22468C" stroke-width="2"/>
            <rect x="294" y="146" width="38" height="20" fill="${state.signConfirmed ? '#F0B232' : '#22468C'}" stroke="#121F3D" stroke-width="1.5"/>
            <text x="313" y="159" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="${state.signConfirmed ? '#121F3D' : '#FFFFFF'}">R-102</text>

            <!-- Back End Wall -->
            <rect x="105" y="125" width="180" height="140" fill="#FFFFFF" stroke="#121F3D" stroke-width="2"/>
            <rect x="155" y="165" width="80" height="100" fill="#DCE4F2" stroke="#22468C" stroke-width="2"/>

            <!-- Corridor Floor -->
            <polygon points="105,265 285,265 390,400 0,400" fill="#F4EDE0" stroke="#121F3D" stroke-width="2"/>

            <!-- AR Floor Route Carpet & Directional Chevrons in Bata (#D2532B) & Kunyit (#F0B232) -->
            <polygon points="172,268 218,268 262,400 128,400" fill="#F8DED6" stroke="#D2532B" stroke-width="2"/>
            <polygon points="195,342 232,374 214,374 195,358 176,374 158,374" fill="#D2532B"/>
            <polygon points="195,298 222,322 208,322 195,310 182,322 168,322" fill="#D2532B"/>
            <!-- Left Turn Arrow into Lift -->
            <path d="M 195 278 L 195 242 L 132 242" fill="none" stroke="#D2532B" stroke-width="7" stroke-linecap="square"/>
            <polygon points="114,242 138,228 138,256" fill="#F0B232" stroke="#121F3D" stroke-width="2"/>

            ${state.scanningSign ? `
              <!-- Active Vision Scan Reticle -->
              <rect x="276" y="128" width="74" height="58" fill="none" stroke="#F0B232" stroke-width="3" stroke-dasharray="8 4"/>
              <rect x="256" y="192" width="118" height="20" fill="#121F3D"/>
              <text x="315" y="205" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9" fill="#F0B232">MEMINDAI R-102...</text>
            ` : ''}
          </svg>

          <!-- Top Sensor Status Strip -->
          <div class="ar-hud-top">
            <span class="status-pill" style="background:var(--biru-900);color:var(--putih);border-color:var(--putih);">
              PONSEL DIANGKAT · AR AKTIF
            </span>
            <span class="status-pill kunyit">
              ${state.signConfirmed ? 'PATOKAN R-102 AKURAT ✓' : 'KOMPAS WEB 12° U'}
            </span>
          </div>

          <!-- Floating Directional AR Banner -->
          <div class="ar-floating-card" role="status" aria-live="polite">
            <div class="ar-distance-badge">18m</div>
            <div style="flex:1;">
              <p class="mono-label" style="color:var(--kunyit);font-size:10px;">MENUJU LIFT UTAMA L1</p>
              <p style="font-family:var(--font-body);font-weight:700;font-size:14px;line-height:1.25;color:var(--putih);">
                Lurus 18m lalu Belok Kiri ke Lift
              </p>
            </div>
          </div>

          <!-- Bottom Camera Controls: Scan Room Sign + Simulate Phone Tilted Down -->
          <div class="ar-hud-bottom">
            <button type="button" class="ar-action-btn" data-action="scan-sign">
              ${window.gsmSymbol('pindai', 22)}
              <span>Pindai Papan Ruang</span>
            </button>
            <button type="button" class="ar-tilt-btn" data-action="simulate-tilt-down">
              <span>Simulasikan Ponsel Ditundukkan ↓</span>
            </button>
          </div>
        </section>

        <!-- Bottom 45%: Synchronized Mini 2D Map -->
        <section class="ar-minimap-bottom" aria-label="Peta Mini Sinkron Lantai 1">
          <div class="row-between">
            <span class="section-heading" style="display:flex;align-items:center;gap:6px;">
              ${window.gsmSymbol('anda-di-sini', 22)}
              <span>Peta Mini Sinkron · Lantai 1</span>
            </span>
            <span class="mono-label" style="color:var(--bata-700);">TUJUAN: R-402 (L4)</span>
          </div>

          <svg viewBox="0 0 356 150" width="100%" height="150" style="background:var(--putih);border:2px solid var(--biru-900);display:block;">
            <rect x="8" y="8" width="340" height="134" fill="#F4EDE0" stroke="#22468C" stroke-width="1.5"/>
            <!-- Lift L1 -->
            <rect x="134" y="16" width="88" height="44" fill="#DCE4F2" stroke="#22468C" stroke-width="2.5"/>
            <line x1="158" y1="60" x2="198" y2="60" stroke="#F0B232" stroke-width="4"/>
            <text x="178" y="42" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10" fill="#22468C">LIFT UTAMA L1</text>

            <!-- Side Rooms -->
            <rect x="18" y="18" width="96" height="46" fill="#FFFFFF" stroke="#22468C" stroke-width="1.5"/>
            <text x="66" y="45" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10" fill="#121F3D">Resepsionis</text>

            <rect x="242" y="18" width="96" height="46" fill="#FFFFFF" stroke="#22468C" stroke-width="1.5"/>
            <text x="290" y="45" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10" fill="#121F3D">R-102</text>

            <!-- Camera View Cone -->
            <polygon points="178,116 142,68 214,68" fill="#DCE4F2"/>

            <!-- Synchronized Bata Route -->
            <path d="M 178 122 L 178 58" stroke="#D2532B" stroke-width="5" stroke-dasharray="8 5" class="route-dash-anim"/>

            <!-- Anda di Sini Marker -->
            <g transform="translate(164, 104) scale(0.23)">
              <path fill="#22468C" d="M9.2 11.4 L110.8 9.4 L109.4 110.6 L10.8 109.2 Z"/>
              <circle cx="60" cy="60" r="32" fill="#F0B232"/>
              <circle cx="60" cy="60" r="15" fill="#22468C"/>
              <circle cx="60" cy="60" r="7" fill="#F4EDE0"/>
            </g>
          </svg>

          <p class="muted-copy" style="font-size:12px;">
            Tundukkan ponsel kapan saja untuk menjeda kamera dan menghemat baterai.
          </p>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     Screen 5: Mode Peta Penuh Hemat Daya & Pindah Lantai
     ======================================================================== */
  function renderScreen5() {
    const onL4 = state.arrivedFloor4;
    const currentFloor = onL4 ? 'L4' : 'L1';

    return `
      <div class="screen-pad">
        <!-- Auto-Paused Power Saving Banner (Biru 900 on Kunyit 100 — High Contrast) -->
        <div style="background:var(--kunyit-100);border:2px solid var(--biru-900);border-left:6px solid var(--kunyit);padding:9px 11px;" class="row-between">
          <div>
            <p style="font-weight:700;font-size:13px;color:var(--biru-900);">Kamera Dijeda — Mode Hemat Daya</p>
            <p style="font-size:11.5px;color:var(--biru-900);">Ponsel ditundukkan rata · Beban lengan &amp; baterai dihemat</p>
          </div>
          <button type="button" class="btn-secondary-kertas" style="width:auto;min-height:44px;padding:4px 10px;font-size:11.5px;" data-action="goto" data-screen="4">
            Angkat AR
          </button>
        </div>

        <!-- Floor Indicator Row -->
        <div class="row-between">
          <div class="floor-pills-bar">
            <button type="button" class="floor-pill ${!onL4 ? 'active' : ''}" data-action="set-s5-floor" data-l4="false">L1</button>
            <span class="mono-label" style="color:var(--beton);">→ LIFT →</span>
            <button type="button" class="floor-pill ${onL4 ? 'active' : ''}" data-action="set-s5-floor" data-l4="true">L4</button>
          </div>
          <span class="status-pill ${onL4 ? 'bata' : ''}">
            ${onL4 ? 'SISA 20m KE R-402' : 'TIBA DI LIFT L1'}
          </span>
        </div>

        <!-- Expanded Full-Screen Map -->
        <div class="spatial-map-stage tall">
          ${renderFloorplanSVG(currentFloor, {
            is3D: false,
            stepMode: onL4 ? 'on-l4' : 'at-lift-l1'
          })}
        </div>

        <!-- One-Tap Floor Transition Card (No Barometer Needed) -->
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
        <!-- Arrival Status Card using Daun (#276B3B) Accent -->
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

        <!-- Visual Door-Angle Preview Card -->
        <section class="gsm-card" style="padding:12px;">
          <div class="row-between" style="margin-bottom:8px;">
            <span class="section-heading">Panduan Posisi Pintu di Hadapan Anda</span>
            <span class="mono-label" style="color:var(--bata-700);">SISI KANAN</span>
          </div>
          <svg viewBox="0 0 330 148" width="100%" height="148" style="background:var(--kertas);border:2px solid var(--biru-900);display:block;" role="img" aria-label="Ilustrasi posisi pintu Ruang R-402 di sisi kanan koridor">
            <!-- Corridor Perspective -->
            <polygon points="0,0 92,34 92,114 0,148" fill="#DCE4F2" stroke="#121F3D" stroke-width="1.5"/>
            <rect x="92" y="34" width="136" height="80" fill="#FFFFFF" stroke="#121F3D" stroke-width="1.5"/>
            <polygon points="330,0 228,34 228,114 330,148" fill="#E6DEC8" stroke="#121F3D" stroke-width="1.5"/>

            <!-- Highlighted Destination Door on Right Wall -->
            <polygon points="246,38 298,18 298,136 246,116" fill="#D2532B" stroke="#121F3D" stroke-width="2.5"/>
            <circle cx="256" cy="78" r="4" fill="#F0B232"/>

            <!-- Eye-Level Plaque R-402 -->
            <rect x="252" y="44" width="40" height="18" fill="#F4EDE0" stroke="#121F3D" stroke-width="1.5"/>
            <text x="272" y="56" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#121F3D">R-402</text>

            <!-- Curved Directional Indicator to Right Door -->
            <path d="M 154 134 Q 168 92 234 84" fill="none" stroke="#276B3B" stroke-width="5"/>
            <polygon points="244,83 228,75 230,93" fill="#276B3B"/>

            <rect x="18" y="118" width="156" height="22" fill="#276B3B"/>
            <text x="96" y="132" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#FFFFFF">PINTU DI SISI KANAN</text>
          </svg>
        </section>

        <!-- Nearby Facilities Chips with Official GSM Symbols -->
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

        <!-- Action Buttons -->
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
  function renderQRPatternSVG(seedStr) {
    // Deterministic crisp flat SVG QR matrix based on room id
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
      hash |= 0;
    }
    const cells = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const isCorner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        if (isCorner) continue;
        const bit = Math.abs((hash >> ((r * 9 + c) % 16)) + r * 7 + c * 13) % 3 !== 0;
        if (bit) {
          cells.push(`<rect x="${14 + c * 8}" y="${14 + r * 8}" width="6.5" height="6.5" fill="#121F3D"/>`);
        }
      }
    }
    return `
      <svg viewBox="0 0 100 100" width="88" height="88" style="background:#FFFFFF;border:2px solid #121F3D;flex-shrink:0;" role="img" aria-label="Kode QR Ruangan">
        <!-- Finder patterns -->
        <rect x="12" y="12" width="22" height="22" fill="none" stroke="#22468C" stroke-width="4"/>
        <rect x="19" y="19" width="8" height="8" fill="#D2532B"/>
        <rect x="66" y="12" width="22" height="22" fill="none" stroke="#22468C" stroke-width="4"/>
        <rect x="73" y="19" width="8" height="8" fill="#22468C"/>
        <rect x="12" y="66" width="22" height="22" fill="none" stroke="#22468C" stroke-width="4"/>
        <rect x="19" y="73" width="8" height="8" fill="#22468C"/>
        ${cells.join('')}
      </svg>
    `;
  }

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
        <!-- Top Manager Bar + Mobile/Desktop View Toggle -->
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
          <!-- Section A: Digitasi Denah Vision AI -->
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

            <!-- Interactive Uploaded Floorplan Blueprint with Editable Polygons/Nodes -->
            <svg viewBox="0 0 320 156" width="100%" height="156" style="background:#FFFFFF;border:2px solid var(--biru-900);display:block;" role="group" aria-label="Editor poligon draf Vision AI">
              <!-- Blueprint Grid -->
              <rect x="0" y="0" width="320" height="156" fill="#F4EDE0"/>
              <line x1="0" y1="78" x2="320" y2="78" stroke="#DCE4F2" stroke-width="1.5"/>
              <line x1="160" y1="0" x2="160" y2="156" stroke="#DCE4F2" stroke-width="1.5"/>

              <!-- Polygon 1: R-401 -->
              <g data-action="pick-poly" data-poly="R-401" style="cursor:pointer;">
                <rect x="14" y="14" width="92" height="54" fill="${state.selectedPolygon === 'R-401' ? '#FBE8C4' : '#DCE4F2'}" stroke="#22468C" stroke-width="2" stroke-dasharray="5 3"/>
                <circle cx="14" cy="14" r="3.5" fill="#22468C"/>
                <circle cx="106" cy="14" r="3.5" fill="#22468C"/>
                <circle cx="84" cy="68" r="4.5" fill="#F0B232" stroke="#121F3D" stroke-width="1.5"/>
                <text x="60" y="45" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10" fill="#121F3D">R-401</text>
              </g>

              <!-- Polygon 2: Lift Utama -->
              <g data-action="pick-poly" data-poly="LIFT-L4" style="cursor:pointer;">
                <rect x="118" y="14" width="74" height="54" fill="${state.selectedPolygon === 'LIFT-L4' ? '#FBE8C4' : '#A9C9E8'}" stroke="#22468C" stroke-width="2.5"/>
                <circle cx="155" cy="68" r="4.5" fill="#F0B232" stroke="#121F3D" stroke-width="1.5"/>
                <text x="155" y="45" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#121F3D">LIFT-L4</text>
              </g>

              <!-- Polygon 3: R-402 -->
              <g data-action="pick-poly" data-poly="R-402" style="cursor:pointer;">
                <rect x="204" y="14" width="102" height="60" fill="${state.selectedPolygon === 'R-402' ? '#FBE8C4' : '#F8DED6'}" stroke="#D2532B" stroke-width="2.5"/>
                <circle cx="204" cy="14" r="4" fill="#D2532B"/>
                <circle cx="306" cy="14" r="4" fill="#D2532B"/>
                <circle cx="306" cy="74" r="4" fill="#D2532B"/>
                <circle cx="242" cy="74" r="5" fill="#F0B232" stroke="#121F3D" stroke-width="1.5"/>
                <text x="255" y="46" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10.5" fill="#121F3D">R-402 ✓</text>
              </g>

              <!-- Polygon 4: Tangga Timur -->
              <g data-action="pick-poly" data-poly="TANGGA-TIMUR" style="cursor:pointer;">
                <rect x="204" y="96" width="102" height="46" fill="${state.selectedPolygon === 'TANGGA-TIMUR' ? '#FBE8C4' : '#DCEEE1'}" stroke="#276B3B" stroke-width="2"/>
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

          <!-- Section B: Generator Tautan & QR Ruang -->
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
              ${renderQRPatternSVG(qrRoom.id)}
              <div style="flex:1;min-width:0;">
                <span class="mono-label" style="color:var(--bata-700);display:block;">TAUTAN TANPA INSTAL</span>
                <p style="font-family:var(--font-mono);font-weight:700;font-size:11.5px;color:var(--biru-900);word-break:break-all;margin:4px 0;">
                  ${qrRoom.slug}
                </p>
                <span style="font-size:11.5px;color:var(--beton);">Siap cetak plakat pintu &amp; pesan undangan</span>
              </div>
            </div>

            <button type="button" class="btn-primary-biru" data-action="copy-link" data-url="https://${qrRoom.slug}">
              ${window.gsmSymbol('pindai', 22)}
              <span>Salin Tautan &amp; Kode QR</span>
            </button>
          </section>

          <!-- Section C: Analitik Tujuan Anonim (Patuh UU PDP 2022) -->
          <section class="gsm-card" style="display:flex;flex-direction:column;gap:10px;">
            <div class="row-between">
              <h2 class="section-heading">3. Analitik Tujuan Anonim</h2>
              <button type="button" class="status-pill" style="min-height:36px;cursor:pointer;" data-action="toggle-analytics-range">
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
     High-Contrast Daun (#276B3B) & Biru 900 (#121F3D) Theme
     ======================================================================== */
  function renderScreen8() {
    return `
      <div class="screen-pad" style="color:var(--putih);">
        <!-- High-Contrast Emergency Banner -->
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

        <!-- Offline Emergency Floorplan (Lift Blocked, Green Daun Route to Emergency Stairs) -->
        <section class="emergency-card">
          <div class="row-between" style="margin-bottom:8px;">
            <span class="mono-label" style="color:var(--kunyit);">RUTE A* TERKUNCI LURING</span>
            <span class="status-pill daun" style="border-color:var(--putih);">BEBAS SINYAL</span>
          </div>

          <svg viewBox="0 0 330 166" width="100%" height="166" style="background:#121F3D;border:2px solid var(--putih);display:block;" role="img" aria-label="Peta jalur keluar darurat menuju Tangga Darurat Timur">
            <!-- Corridor Outline -->
            <rect x="12" y="12" width="306" height="142" fill="#18294F" stroke="#F4EDE0" stroke-width="2"/>

            <!-- Lift Utama LOCKED OUT -->
            <rect x="26" y="22" width="96" height="54" fill="#3A1D1E" stroke="#F8DED6" stroke-width="2"/>
            <line x1="34" y1="30" x2="114" y2="68" stroke="#D2532B" stroke-width="3"/>
            <line x1="114" y1="30" x2="34" y2="68" stroke="#D2532B" stroke-width="3"/>
            <text x="74" y="52" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#FFFFFF">LIFT DIBLOKIR</text>

            <!-- Tangga Darurat Timur -->
            <rect x="202" y="22" width="104" height="58" fill="#276B3B" stroke="#FFFFFF" stroke-width="2.5"/>
            <text x="254" y="45" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="700" font-size="10.5" fill="#FFFFFF">Tangga Darurat</text>
            <text x="254" y="61" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="10.5" fill="#F0B232">TIMUR (22m)</text>

            <!-- Titik Kumpul Halaman Utara -->
            <rect x="156" y="114" width="150" height="30" fill="#276B3B" stroke="#F0B232" stroke-width="2"/>
            <text x="231" y="133" text-anchor="middle" font-family="Atkinson Hyperlegible Mono" font-weight="700" font-size="9.5" fill="#FFFFFF">TITIK KUMPUL UTARA</text>

            <!-- Emergency Route Path -->
            <path d="M 74 118 L 164 118 L 164 52 L 202 52" fill="none" stroke="#F0B232" stroke-width="5" stroke-dasharray="9 5" class="route-dash-anim"/>
            <path d="M 254 80 L 254 114" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-dasharray="5 4"/>

            <!-- Anda di Sini -->
            <circle cx="74" cy="118" r="10" fill="#F0B232" stroke="#FFFFFF" stroke-width="2"/>
            <circle cx="74" cy="118" r="4" fill="#121F3D"/>
          </svg>

          <!-- Step-by-Step Offline Evacuation Directions -->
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

        <!-- Earthquake Safety Reminder (Biru 900 on Kunyit #F0B232 — Strictly Safe Contrast) -->
        <section class="earthquake-box" aria-label="Pengingat keselamatan gempa bumi">
          <p class="mono-label" style="color:var(--biru-900);margin-bottom:2px;">PENGINGAT KESELAMATAN GEMPA</p>
          <p style="font-weight:700;font-size:13px;line-height:1.45;color:var(--biru-900);">
            Jika gempa berlangsung, berlindung di bawah meja kokoh sebelum bergerak
          </p>
        </section>

        <!-- Exit Emergency Mode Button -->
        <div style="margin-top:auto;">
          <button type="button" class="btn-secondary-kertas" data-action="exit-emergency">
            <span>← Kembali ke Navigasi Tujuan</span>
          </button>
        </div>
      </div>
    `;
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

    dock.innerHTML = Object.entries(SCREEN_NAMES).map(([numStr, label]) => {
      const n = Number(numStr);
      const isEm = n === 8;
      return `<button type="button" class="dock-step-btn ${isEm ? 'emergency' : ''} ${state.screen === n ? 'active' : ''}" data-action="goto" data-screen="${n}" title="Lompat ke Layar ${n}">${label}</button>`;
    }).join('');
  }

  function handleAction(target) {
    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    switch (action) {
      case 'goto': {
        const sc = Number(actionEl.getAttribute('data-screen'));
        goToScreen(sc, { resetFloorHandoff: sc === 5 && state.screen === 4 });
        break;
      }
      case 'home': {
        goToScreen(1);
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
        goToScreen(3, { preserveFloor: true });
        break;
      }
      case 'set-3d': {
        state.map3D = actionEl.getAttribute('data-val') === 'true';
        renderAll();
        break;
      }
      case 'set-floor': {
        state.activeFloor = actionEl.getAttribute('data-floor') || 'L1';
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
          renderAll();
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
        renderAll();
        showToast('Peta diperbarui ke Lantai 4 — Sisa 20m ke R-402');
        break;
      }
      case 'set-s5-floor': {
        state.arrivedFloor4 = actionEl.getAttribute('data-l4') === 'true';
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

    // Keyboard shortcuts for effortless 90-second video recording
    document.addEventListener('keydown', (e) => {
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

    // Support deep-link query params (?screen=1..8&desktop=1&map3d=1&l4=1&clean=1)
    const params = new URLSearchParams(window.location.search);
    const qScreen = Number(params.get('screen'));
    if (qScreen >= 1 && qScreen <= 8) state.screen = qScreen;
    if (params.get('desktop') === '1') state.desktopView = true;
    if (params.get('map3d') === '1') state.map3D = true;
    if (params.get('floor')) state.activeFloor = params.get('floor');
    if (params.get('l4') === '1') state.arrivedFloor4 = true;
    if (params.get('clean') === '1') state.cleanRecording = true;

    renderAll();
  });
})();
