/* ==========================================================================
   ARAHIN Interactive 360-Degree 3D Spatial Floorplan Engine
   - Pure 2D Canvas 3D Perspective Projection (Zero WebGL contention with Camera)
   - Strictly Flat GSM v0.1 Palette (Zero gradients, crisp extruded walls)
   - 360-deg orbit, 0-62 deg pitch, 0.65x-2.8x zoom, pan, upright GSM billboards
   ========================================================================== */

(function () {
  const PALETTE = {
    kertas: '#F4EDE0',
    kertas200: '#E6DEC8',
    putih: '#FFFFFF',
    biruLorong: '#22468C',
    biru900: '#121F3D',
    biru700: '#1A3770',
    biru100: '#DCE4F2',
    bata: '#D2532B',
    bata700: '#A63A17',
    bata100: '#F8DED6',
    kunyit: '#F0B232',
    kunyit100: '#FBE8C4',
    langit: '#A9C9E8',
    beton: '#646B77'
  };

  // World coordinate system: slab 308 x 198 centered at (0,0)
  // +X = East (Right), -X = West (Left), -Y = North (Top), +Y = South (Bottom)
  const SLAB_HALF_W = 154;
  const SLAB_HALF_H = 99;
  const WALL_HEIGHT = 24;
  const CAM_DIST = 540;

  const FLOOR_GEOMETRY = {
    L1: {
      rooms: [
        {
          id: 'r-101',
          code: 'R-101',
          name: 'Resepsionis',
          x: -142, y: -86, w: 92, h: 66,
          fill: PALETTE.putih,
          door: { side: 'S', offset: 58, width: 22 },
          symbol: 'info'
        },
        {
          id: 'lift-l1',
          code: 'LIFT L1',
          name: 'Lift Utama',
          x: -34, y: -88, w: 70, h: 58,
          fill: PALETTE.biru100,
          door: { side: 'S', offset: 20, width: 30 },
          symbol: 'lift'
        },
        {
          id: 'r-102',
          code: 'R-102',
          name: 'Tangga & Toilet',
          x: 52, y: -86, w: 90, h: 62,
          fill: PALETTE.langit,
          door: { side: 'S', offset: 24, width: 24 },
          symbol: 'tangga'
        },
        {
          id: 'lobi-barat',
          code: 'LOBI BARAT',
          name: 'Ruang Tunggu',
          x: -142, y: 30, w: 88, h: 54,
          fill: PALETTE.putih,
          door: { side: 'N', offset: 52, width: 22 }
        },
        {
          id: 'darurat-l1',
          code: 'TANGGA TIMUR',
          name: 'Tangga Timur',
          x: 56, y: 30, w: 86, h: 54,
          fill: PALETTE.biru100,
          door: { side: 'N', offset: 18, width: 22 },
          symbol: 'tangga'
        }
      ],
      entrances: [
        { label: 'PINTU UTAMA', x: 1, y: 92, w: 86, h: 14 }
      ]
    },
    L2: {
      rooms: [
        {
          id: 'poli-gigi',
          code: 'K-201',
          name: 'Poli Gigi',
          x: -142, y: -86, w: 96, h: 68,
          fill: PALETTE.langit,
          door: { side: 'S', offset: 58, width: 24 },
          isDestCandidate: true
        },
        {
          id: 'lift-l2',
          code: 'LIFT L2',
          name: 'Poros Lift',
          x: -32, y: -88, w: 68, h: 58,
          fill: PALETTE.biru100,
          door: { side: 'S', offset: 19, width: 30 },
          symbol: 'lift'
        },
        {
          id: 'mushola-l2',
          code: 'M-204',
          name: 'Mushola Timur',
          x: 50, y: -86, w: 92, h: 68,
          fill: PALETTE.putih,
          door: { side: 'S', offset: 22, width: 24 },
          symbol: 'mushola',
          isDestCandidate: true
        },
        {
          id: 'toilet-l2',
          code: 'TOILET L2',
          name: 'Toilet Umum',
          x: -142, y: 28, w: 96, h: 54,
          fill: PALETTE.putih,
          door: { side: 'N', offset: 36, width: 22 },
          symbol: 'toilet'
        },
        {
          id: 'koridor-l2',
          code: 'TRANSIT L2',
          name: 'Balkon Atrium',
          x: -28, y: 32, w: 170, h: 50,
          fill: PALETTE.putih,
          door: { side: 'N', offset: 68, width: 32 }
        }
      ],
      entrances: []
    },
    L3: {
      rooms: [
        {
          id: 'r-305',
          code: 'R-305',
          name: 'Aula Seminar',
          x: -142, y: -86, w: 98, h: 70,
          fill: PALETTE.langit,
          door: { side: 'S', offset: 58, width: 26 },
          isDestCandidate: true
        },
        {
          id: 'lift-l3',
          code: 'LIFT L3',
          name: 'Poros Lift',
          x: -30, y: -88, w: 68, h: 58,
          fill: PALETTE.biru100,
          door: { side: 'S', offset: 19, width: 30 },
          symbol: 'lift'
        },
        {
          id: 'r-302',
          code: 'R-302',
          name: 'Ruang Diskusi',
          x: 52, y: -86, w: 90, h: 68,
          fill: PALETTE.putih,
          door: { side: 'S', offset: 22, width: 22 }
        },
        {
          id: 'lab-l3',
          code: 'R-308',
          name: 'Ruang Baca',
          x: -142, y: 30, w: 284, h: 52,
          fill: PALETTE.putih,
          door: { side: 'N', offset: 126, width: 32 }
        }
      ],
      entrances: []
    },
    L4: {
      rooms: [
        {
          id: 'r-401',
          code: 'R-401',
          name: 'Lab Data',
          x: -142, y: -86, w: 92, h: 66,
          fill: PALETTE.putih,
          door: { side: 'S', offset: 54, width: 22 }
        },
        {
          id: 'lift-l4',
          code: 'LIFT L4',
          name: 'Lift Utama',
          x: -36, y: -88, w: 68, h: 58,
          fill: PALETTE.biru100,
          door: { side: 'S', offset: 19, width: 30 },
          symbol: 'lift'
        },
        {
          id: 'r-402',
          code: 'R-402',
          name: 'Ruang Rapat',
          x: 46, y: -88, w: 96, h: 74,
          fill: PALETTE.bata100,
          door: { side: 'S', offset: 24, width: 28 },
          isDestCandidate: true
        },
        {
          id: 'toilet-l4',
          code: 'TOILET (12m)',
          name: 'Toilet L4',
          x: -142, y: 30, w: 84, h: 54,
          fill: PALETTE.putih,
          door: { side: 'N', offset: 30, width: 22 },
          symbol: 'toilet'
        },
        {
          id: 'mushola-l4',
          code: 'MUSHOLA (20m)',
          name: 'Mushola L4',
          x: -46, y: 30, w: 90, h: 54,
          fill: PALETTE.putih,
          door: { side: 'N', offset: 34, width: 22 },
          symbol: 'mushola'
        },
        {
          id: 'tangga-l4',
          code: 'DARURAT (15m)',
          name: 'Tangga Timur',
          x: 56, y: 30, w: 86, h: 54,
          fill: PALETTE.biru100,
          door: { side: 'N', offset: 28, width: 22 },
          symbol: 'tangga'
        }
      ],
      entrances: []
    }
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function computeRoutePoints(opts) {
    const floor = opts.floor || 'L1';
    const liftFriendly = opts.liftFriendly !== false;
    const stepMode = opts.stepMode || 'preview';
    const startId = opts.startPointId || 'pintu-utama';
    const destId = opts.destId || 'r-402';

    if (floor === 'L1') {
      const targetX = liftFriendly ? 1 : 88;
      const targetY = -36;
      if (stepMode === 'at-lift-l1') {
        return {
          user: { x: 1, y: -14 },
          path: [
            { x: 1, y: 78 },
            { x: 1, y: -14 },
            { x: 1, y: -36 }
          ]
        };
      }
      if (stepMode === 'ar-minimap') {
        const walkM = clamp(Number(opts.walkProgressM) || 0, 0, 18);
        const t = walkM / 18;
        const uy = 72 - t * 88;
        return {
          user: { x: 1, y: uy },
          path: [
            { x: 1, y: uy },
            { x: 1, y: -36 }
          ]
        };
      }
      if (startId === 'pintu-barat') {
        return {
          user: { x: -124, y: 6 },
          path: [
            { x: -124, y: 6 },
            { x: 1, y: 6 },
            { x: targetX, y: 6 },
            { x: targetX, y: targetY }
          ]
        };
      }
      if (startId === 'meja-info') {
        return {
          user: { x: -72, y: 6 },
          path: [
            { x: -72, y: 6 },
            { x: targetX, y: 6 },
            { x: targetX, y: targetY }
          ]
        };
      }
      return {
        user: { x: 1, y: 76 },
        path: [
          { x: 1, y: 76 },
          { x: 1, y: 6 },
          { x: targetX, y: 6 },
          { x: targetX, y: targetY }
        ]
      };
    }

    if (floor === 'L4' && destId === 'r-402') {
      return {
        user: { x: -2, y: -22 },
        dest: { x: 84, y: -42 },
        path: [
          { x: -2, y: -28 },
          { x: -2, y: 6 },
          { x: 84, y: 6 },
          { x: 84, y: -26 }
        ]
      };
    }

    if (floor === 'L2' && (destId === 'poli-gigi' || destId === 'mushola-l2')) {
      const dx = destId === 'poli-gigi' ? -72 : 84;
      return {
        user: { x: 2, y: -22 },
        dest: { x: dx, y: -44 },
        path: [
          { x: 2, y: -28 },
          { x: 2, y: 6 },
          { x: dx, y: 6 },
          { x: dx, y: -24 }
        ]
      };
    }

    if (floor === 'L3' && destId === 'r-305') {
      return {
        user: { x: 4, y: -22 },
        dest: { x: -72, y: -44 },
        path: [
          { x: 4, y: -28 },
          { x: 4, y: 6 },
          { x: -72, y: 6 },
          { x: -72, y: -24 }
        ]
      };
    }

    // Transit floor shaft indicator
    return {
      user: null,
      transit: { x: 2, y: -58 },
      path: [
        { x: 2, y: -30 },
        { x: 2, y: -64 }
      ]
    };
  }

  function buildRoomWallSegments(room) {
    // Returns wall segments [x1, y1, x2, y2, faceKey] split around doorway gap
    const x0 = room.x;
    const y0 = room.y;
    const x1 = room.x + room.w;
    const y1 = room.y + room.h;
    const d = room.door;
    const segs = [];

    // North wall (y = y0, x0 -> x1)
    if (d && d.side === 'N') {
      const g0 = clamp(x0 + d.offset, x0, x1);
      const g1 = clamp(g0 + d.width, x0, x1);
      if (g0 > x0) segs.push({ x1: x0, y1: y0, x2: g0, y2: y0, axis: 'H' });
      if (x1 > g1) segs.push({ x1: g1, y1: y0, x2: x1, y2: y0, axis: 'H' });
      segs.push({ door: true, x1: g0, y1: y0, x2: g1, y2: y0 });
    } else {
      segs.push({ x1: x0, y1: y0, x2: x1, y2: y0, axis: 'H' });
    }

    // South wall (y = y1, x0 -> x1)
    if (d && d.side === 'S') {
      const g0 = clamp(x0 + d.offset, x0, x1);
      const g1 = clamp(g0 + d.width, x0, x1);
      if (g0 > x0) segs.push({ x1: x0, y1: y1, x2: g0, y2: y1, axis: 'H' });
      if (x1 > g1) segs.push({ x1: g1, y1: y1, x2: x1, y2: y1, axis: 'H' });
      segs.push({ door: true, x1: g0, y1: y1, x2: g1, y2: y1 });
    } else {
      segs.push({ x1: x0, y1: y1, x2: x1, y2: y1, axis: 'H' });
    }

    // West wall (x = x0, y0 -> y1)
    segs.push({ x1: x0, y1: y0, x2: x0, y2: y1, axis: 'V' });
    // East wall (x = x1, y0 -> y1)
    segs.push({ x1: x1, y1: y0, x2: x1, y2: y1, axis: 'V' });

    return segs;
  }

  function formatCompassLabel(bearingDeg) {
    const norm = ((Math.round(bearingDeg) % 360) + 360) % 360;
    const dirs = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
    const idx = Math.round(norm / 45) % 8;
    return `${norm}° ${dirs[idx]}`;
  }

  function drawGSMSymbolPlate(ctx, cx, cy, size, type) {
    const half = size / 2;
    ctx.save();
    ctx.translate(cx, cy);

    let plateColor = PALETTE.biruLorong;
    if (type === 'tujuan') plateColor = PALETTE.bata;

    // Slightly irregular 0px-radius GSM plate
    ctx.fillStyle = plateColor;
    ctx.beginPath();
    ctx.moveTo(-half + 0.8, -half + 1.1);
    ctx.lineTo(half - 0.5, -half + 0.2);
    ctx.lineTo(half - 0.9, half - 0.4);
    ctx.lineTo(-half + 0.4, half - 1.0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = PALETTE.biru900;
    ctx.stroke();

    if (type === 'anda-di-sini') {
      ctx.fillStyle = PALETTE.kunyit;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.biruLorong;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.kertas;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.06, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'tujuan') {
      const r = size * 0.2;
      ctx.fillStyle = PALETTE.kertas;
      ctx.beginPath();
      ctx.arc(0, -size * 0.04, r, Math.PI, 0);
      ctx.lineTo(r, size * 0.28);
      ctx.lineTo(-r, size * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.bata;
      ctx.beginPath();
      ctx.arc(0, size * 0.05, size * 0.075, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'lift') {
      ctx.fillStyle = PALETTE.kertas;
      ctx.fillRect(-size * 0.25, -size * 0.3, size * 0.5, size * 0.6);
      ctx.fillStyle = PALETTE.biruLorong;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.22);
      ctx.lineTo(size * 0.13, -size * 0.05);
      ctx.lineTo(-size * 0.13, -size * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, size * 0.22);
      ctx.lineTo(size * 0.13, size * 0.05);
      ctx.lineTo(-size * 0.13, size * 0.05);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = PALETTE.kunyit;
      ctx.beginPath();
      ctx.arc(0, -size * 0.16, size * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.kertas;
      ctx.fillRect(-size * 0.08, -size * 0.02, size * 0.16, size * 0.28);
    }

    ctx.restore();
  }

  let activeInstance = null;

  function createInstance(container, initialOpts) {
    const opts = Object.assign({
      floor: 'L1',
      is3D: false,
      stepMode: 'preview',
      liftFriendly: true,
      startPointId: 'pintu-utama',
      destId: 'r-402',
      compact: false,
      userHeadingDeg: 0,
      walkProgressM: 0,
      savedCam: null,
      onCameraChange: null
    }, initialOpts || {});

    const defaultPitch = opts.is3D ? 54 : 0;
    const defaultBearing = opts.is3D ? -24 : 0;
    const defaultZoom = opts.compact ? 0.92 : (opts.is3D ? 0.98 : 0.96);

    const cam = {
      bearing: opts.savedCam && typeof opts.savedCam.bearing === 'number' ? opts.savedCam.bearing : defaultBearing,
      targetBearing: opts.savedCam && typeof opts.savedCam.bearing === 'number' ? opts.savedCam.bearing : defaultBearing,
      pitch: opts.savedCam && typeof opts.savedCam.pitch === 'number' ? opts.savedCam.pitch : defaultPitch,
      targetPitch: opts.is3D ? (opts.savedCam && opts.savedCam.pitch > 8 ? opts.savedCam.pitch : 54) : 0,
      zoom: opts.savedCam && typeof opts.savedCam.zoom === 'number' ? opts.savedCam.zoom : defaultZoom,
      targetZoom: opts.savedCam && typeof opts.savedCam.zoom === 'number' ? opts.savedCam.zoom : defaultZoom,
      panX: opts.savedCam && typeof opts.savedCam.panX === 'number' ? opts.savedCam.panX : 0,
      panY: opts.savedCam && typeof opts.savedCam.panY === 'number' ? opts.savedCam.panY : 0,
      userHeadingDeg: Number(opts.userHeadingDeg) || 0,
      walkProgressM: Number(opts.walkProgressM) || 0
    };

    container.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'spatial-canvas-root';
    const canvas = document.createElement('canvas');
    canvas.className = 'spatial-3d-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `Peta spasial interaktif lantai ${opts.floor}`);
    wrapper.appendChild(canvas);

    let badgeEl = null;
    let compassNeedleEl = null;

    if (!opts.compact) {
      const hud = document.createElement('div');
      hud.className = 'map3d-hud';
      hud.innerHTML = `
        <div class="map3d-telemetry" id="map3dTelemetry">
          ${opts.is3D ? '3D PUTAR 360°' : '2D ATAS'} · ${formatCompassLabel(cam.bearing)}
        </div>
        <div class="map3d-controls" role="group" aria-label="Kontrol kamera peta 3D">
          <button type="button" class="map3d-ctrl-btn" data-map-ctrl="zoom-in" aria-label="Perbesar peta" title="Perbesar (+)">+</button>
          <button type="button" class="map3d-ctrl-btn" data-map-ctrl="zoom-out" aria-label="Perkecil peta" title="Perkecil (-)">−</button>
          <button type="button" class="map3d-ctrl-btn" data-map-ctrl="reset-north" aria-label="Reset arah utara dan kamera" title="Reset Utara">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" class="map3d-compass-svg">
              <polygon points="12,2 16,12 12,10 8,12" fill="#D2532B"/>
              <polygon points="12,22 16,12 12,14 8,12" fill="#121F3D"/>
            </svg>
          </button>
        </div>
        <div class="map3d-gesture-hint">
          ${opts.is3D ? 'Geser: putar 360° & miring · Roda/cubit: zoom' : 'Geser: pindah peta · Ketuk 3D untuk dinding ruang'}
        </div>
      `;
      wrapper.appendChild(hud);
      badgeEl = hud.querySelector('#map3dTelemetry');
      compassNeedleEl = hud.querySelector('.map3d-compass-svg');

      hud.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-map-ctrl]');
        if (!btn) return;
        ev.stopPropagation();
        const act = btn.getAttribute('data-map-ctrl');
        if (act === 'zoom-in') {
          cam.targetZoom = clamp(cam.targetZoom * 1.24, 0.65, 2.8);
        } else if (act === 'zoom-out') {
          cam.targetZoom = clamp(cam.targetZoom / 1.24, 0.65, 2.8);
        } else if (act === 'reset-north') {
          cam.targetBearing = opts.is3D ? -24 : 0;
          cam.targetPitch = opts.is3D ? 54 : 0;
          cam.targetZoom = defaultZoom;
          cam.panX = 0;
          cam.panY = 0;
        }
        emitCam();
      });
    } else {
      const miniBadge = document.createElement('div');
      miniBadge.className = 'map3d-telemetry compact';
      miniBadge.textContent = '3D SINKRON KOMPAS';
      wrapper.appendChild(miniBadge);
      badgeEl = miniBadge;
    }

    container.appendChild(wrapper);

    function emitCam() {
      if (typeof opts.onCameraChange === 'function') {
        opts.onCameraChange({
          bearing: cam.targetBearing,
          pitch: cam.targetPitch,
          zoom: cam.targetZoom,
          panX: cam.panX,
          panY: cam.panY
        });
      }
    }

    // Pointer & Multi-Touch Gesture State
    const pointers = new Map();
    let prevPinchDist = 0;
    let prevMid = null;

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        prevMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const curr = { x: e.clientX, y: e.clientY };
      pointers.set(e.pointerId, curr);

      if (pointers.size === 1) {
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        if (opts.is3D && !e.shiftKey) {
          cam.targetBearing += dx * 0.62;
          cam.bearing = cam.targetBearing;
          cam.targetPitch = clamp(cam.targetPitch - dy * 0.36, 14, 62);
          cam.pitch = cam.targetPitch;
        } else {
          const rad = (-cam.bearing * Math.PI) / 180;
          const scale = 1 / Math.max(0.65, cam.zoom);
          const wx = (dx * Math.cos(rad) - dy * Math.sin(rad)) * scale;
          const wy = (dx * Math.sin(rad) + dy * Math.cos(rad)) * scale;
          cam.panX = clamp(cam.panX - wx, -110, 110);
          cam.panY = clamp(cam.panY - wy, -80, 80);
        }
        emitCam();
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        if (prevPinchDist > 12) {
          const ratio = dist / prevPinchDist;
          cam.targetZoom = clamp(cam.targetZoom * ratio, 0.65, 2.8);
          cam.zoom = cam.targetZoom;
        }
        if (prevMid) {
          const mdx = mid.x - prevMid.x;
          const mdy = mid.y - prevMid.y;
          cam.panX = clamp(cam.panX - mdx / cam.zoom, -110, 110);
          cam.panY = clamp(cam.panY - mdy / cam.zoom, -80, 80);
        }
        prevPinchDist = dist;
        prevMid = mid;
        emitCam();
      }
    });

    function releasePointer(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) {
        prevPinchDist = 0;
        prevMid = null;
      }
    }
    canvas.addEventListener('pointerup', releasePointer);
    canvas.addEventListener('pointercancel', releasePointer);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      cam.targetZoom = clamp(cam.targetZoom * factor, 0.65, 2.8);
      emitCam();
    }, { passive: false });

    const ctx = canvas.getContext('2d');
    let rafId = null;
    let destroyed = false;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function projectPoint(wx, wy, wz, width, height, sinB, cosB, sinP, cosP) {
      const tx = wx - cam.panX;
      const ty = wy - cam.panY;
      const rx = tx * cosB - ty * sinB;
      const ry = tx * sinB + ty * cosB;
      const depth = Math.max(140, CAM_DIST - ry * sinP - wz * cosP);
      const persp = (CAM_DIST / depth) * cam.zoom;
      return {
        x: width * 0.5 + rx * persp,
        y: height * 0.52 + (ry * cosP - wz * sinP) * persp,
        depth,
        scale: persp
      };
    }

    function drawPoly(pts, fill, stroke, lineW) {
      if (!pts.length) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.lineWidth = lineW || 1.5;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
    }

    function renderFrame(now) {
      if (destroyed) return;

      const rect = wrapper.getBoundingClientRect();
      const cssW = Math.max(200, Math.floor(rect.width || 356));
      const cssH = Math.max(120, Math.floor(rect.height || 260));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
      }

      // Smooth camera interpolation
      const lerp = reducedMotion ? 1 : 0.18;
      cam.bearing += (cam.targetBearing - cam.bearing) * lerp;
      cam.pitch += (cam.targetPitch - cam.pitch) * lerp;
      cam.zoom += (cam.targetZoom - cam.zoom) * lerp;

      if (badgeEl && !opts.compact) {
        const zoomTxt = `${cam.zoom.toFixed(1)}x`;
        badgeEl.textContent = `${opts.is3D ? '3D PUTAR 360°' : '2D DATAR'} · ${formatCompassLabel(cam.bearing)} · ${zoomTxt}`;
      }
      if (compassNeedleEl) {
        compassNeedleEl.style.transform = `rotate(${cam.bearing.toFixed(1)}deg)`;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Flat Biru 100 backdrop (strictly zero gradients)
      ctx.fillStyle = PALETTE.biru100;
      ctx.fillRect(0, 0, cssW, cssH);

      const bRad = (cam.bearing * Math.PI) / 180;
      const pRad = (cam.pitch * Math.PI) / 180;
      const sinB = Math.sin(bRad);
      const cosB = Math.cos(bRad);
      const sinP = Math.sin(pRad);
      const cosP = Math.cos(pRad);
      const wallH = WALL_HEIGHT * clamp(cam.pitch / 38, 0, 1);

      const proj = (x, y, z = 0) => projectPoint(x, y, z, cssW, cssH, sinB, cosB, sinP, cosP);

      // 1. Extruded Floor Slab Base Thickness + Kertas Floor Top
      const slabCorners0 = [
        proj(-SLAB_HALF_W, -SLAB_HALF_H, 0),
        proj(SLAB_HALF_W, -SLAB_HALF_H, 0),
        proj(SLAB_HALF_W, SLAB_HALF_H, 0),
        proj(-SLAB_HALF_W, SLAB_HALF_H, 0)
      ];
      if (cam.pitch > 3) {
        const slabThick = -7 * clamp(cam.pitch / 45, 0, 1);
        const slabCornersB = [
          proj(-SLAB_HALF_W, -SLAB_HALF_H, slabThick),
          proj(SLAB_HALF_W, -SLAB_HALF_H, slabThick),
          proj(SLAB_HALF_W, SLAB_HALF_H, slabThick),
          proj(-SLAB_HALF_W, SLAB_HALF_H, slabThick)
        ];
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          drawPoly([slabCorners0[i], slabCorners0[j], slabCornersB[j], slabCornersB[i]], PALETTE.biru900, PALETTE.biru900, 1);
        }
      }
      drawPoly(slabCorners0, PALETTE.kertas, PALETTE.biru900, 2.5);

      // 2. Subtle Corridor Spatial Grid Lines on Kertas Slab
      ctx.strokeStyle = PALETTE.kertas200;
      ctx.lineWidth = 1.2;
      for (let gx = -120; gx <= 120; gx += 40) {
        const a = proj(gx, -SLAB_HALF_H + 3, 0);
        const b = proj(gx, SLAB_HALF_H - 3, 0);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (let gy = -60; gy <= 60; gy += 40) {
        const a = proj(-SLAB_HALF_W + 3, gy, 0);
        const b = proj(SLAB_HALF_W - 3, gy, 0);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      const floorData = FLOOR_GEOMETRY[opts.floor] || FLOOR_GEOMETRY.L1;
      const routeData = computeRoutePoints({
        floor: opts.floor,
        liftFriendly: opts.liftFriendly,
        stepMode: opts.stepMode,
        startPointId: opts.startPointId,
        destId: opts.destId,
        walkProgressM: cam.walkProgressM
      });

      // 3. Room Floor Footprints & Kunyit Doorway Thresholds (z = 0)
      const wallQuads = [];
      const roomLabels = [];

      floorData.rooms.forEach((room) => {
        const isDest = room.isDestCandidate && room.id === opts.destId;
        const floorFill = isDest ? PALETTE.bata100 : room.fill;
        const borderCol = isDest ? PALETTE.bata : PALETTE.biruLorong;

        const rc = [
          proj(room.x, room.y, 0),
          proj(room.x + room.w, room.y, 0),
          proj(room.x + room.w, room.y + room.h, 0),
          proj(room.x, room.y + room.h, 0)
        ];
        drawPoly(rc, floorFill, borderCol, isDest ? 2.6 : 1.8);

        const segs = buildRoomWallSegments(room);
        segs.forEach((seg) => {
          if (seg.door) {
            // Crisp Kunyit doorway threshold strip on floor
            const dA = proj(seg.x1, seg.y1, 0.3);
            const dB = proj(seg.x2, seg.y2, 0.3);
            ctx.strokeStyle = PALETTE.kunyit;
            ctx.lineWidth = 4.5 * clamp(cam.zoom, 0.8, 1.6);
            ctx.lineCap = 'butt';
            ctx.beginPath();
            ctx.moveTo(dA.x, dA.y);
            ctx.lineTo(dB.x, dB.y);
            ctx.stroke();
            return;
          }
          if (wallH > 0.6) {
            const p1 = proj(seg.x1, seg.y1, 0);
            const p2 = proj(seg.x2, seg.y2, 0);
            const p3 = proj(seg.x2, seg.y2, wallH);
            const p4 = proj(seg.x1, seg.y1, wallH);
            const avgDepth = (p1.depth + p2.depth + p3.depth + p4.depth) * 0.25;
            const faceFill = isDest
              ? (seg.axis === 'H' ? PALETTE.bata : PALETTE.bata700)
              : (seg.axis === 'H' ? PALETTE.biruLorong : PALETTE.biru700);
            wallQuads.push({
              pts: [p1, p2, p3, p4],
              topA: p4,
              topB: p3,
              fill: faceFill,
              stroke: PALETTE.biru900,
              depth: avgDepth
            });
          }
        });

        roomLabels.push({
          cx: room.x + room.w * 0.5,
          cy: room.y + room.h * 0.5,
          code: room.code,
          name: room.name,
          isDest,
          symbol: isDest ? 'tujuan' : room.symbol
        });
      });

      // Entrance Badge on South Edge (L1)
      floorData.entrances.forEach((ent) => {
        const ex = ent.x - ent.w * 0.5;
        const ey = ent.y - ent.h * 0.5;
        drawPoly([
          proj(ex, ey, 0.2),
          proj(ex + ent.w, ey, 0.2),
          proj(ex + ent.w, ey + ent.h, 0.2),
          proj(ex, ey + ent.h, 0.2)
        ], PALETTE.biruLorong, PALETTE.biru900, 1.5);
        const ep = proj(ent.x, ent.y, 1);
        ctx.font = '700 9.5px "Atkinson Hyperlegible Mono", monospace';
        ctx.fillStyle = PALETTE.putih;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ent.label, ep.x, ep.y);
      });

      // 4. Camera View Cone on Synchronized AR Mini-Map (Screen 4)
      if (opts.stepMode === 'ar-minimap' && routeData.user) {
        const headingRad = ((cam.userHeadingDeg - 90) * Math.PI) / 180;
        const spread = 0.46;
        const coneLen = 48;
        const u0 = proj(routeData.user.x, routeData.user.y, 0.5);
        const cL = proj(
          routeData.user.x + Math.cos(headingRad - spread) * coneLen,
          routeData.user.y + Math.sin(headingRad - spread) * coneLen,
          0.5
        );
        const cR = proj(
          routeData.user.x + Math.cos(headingRad + spread) * coneLen,
          routeData.user.y + Math.sin(headingRad + spread) * coneLen,
          0.5
        );
        drawPoly([u0, cL, cR], PALETTE.langit, PALETTE.biruLorong, 1.2);
      }

      // 5. Elevated A* Route Line & Animated Chevrons in Bata (#D2532B)
      if (routeData.path && routeData.path.length >= 2) {
        const routeZ = wallH > 1 ? 2.2 : 0.5;
        const pts2d = routeData.path.map((pt) => proj(pt.x, pt.y, routeZ));

        // Crisp white casing for contrast
        ctx.lineCap = 'square';
        ctx.lineJoin = 'miter';
        ctx.strokeStyle = PALETTE.kertas;
        ctx.lineWidth = 7.5 * clamp(cam.zoom, 0.8, 1.45);
        ctx.beginPath();
        ctx.moveTo(pts2d[0].x, pts2d[0].y);
        for (let i = 1; i < pts2d.length; i++) ctx.lineTo(pts2d[i].x, pts2d[i].y);
        ctx.stroke();

        // Bata A* line
        ctx.strokeStyle = PALETTE.bata;
        ctx.lineWidth = 4.6 * clamp(cam.zoom, 0.8, 1.45);
        const phase = reducedMotion ? 0 : -((now || 0) * 0.028) % 24;
        ctx.setLineDash([11, 6]);
        ctx.lineDashOffset = phase;
        ctx.beginPath();
        ctx.moveTo(pts2d[0].x, pts2d[0].y);
        for (let i = 1; i < pts2d.length; i++) ctx.lineTo(pts2d[i].x, pts2d[i].y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 6. Painter's Algorithm Depth-Sorted 3D Extruded Walls
      if (wallQuads.length > 0) {
        wallQuads.sort((a, b) => b.depth - a.depth);
        wallQuads.forEach((wq) => {
          drawPoly(wq.pts, wq.fill, wq.stroke, 1.15);
          // Crisp Kunyit/Kertas top wall cap line so wall geometry reads clearly
          ctx.strokeStyle = PALETTE.kertas;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(wq.topA.x, wq.topA.y);
          ctx.lineTo(wq.topB.x, wq.topB.y);
          ctx.stroke();
        });
      }

      // 7. Upright Billboarded Room Labels & GSM Wayfinding Symbols
      const labelZ = wallH + 4;
      roomLabels
        .map((lbl) => ({ lbl, p: proj(lbl.cx, lbl.cy, labelZ) }))
        .sort((a, b) => b.p.depth - a.p.depth)
        .forEach(({ lbl, p }) => {
          if (opts.compact && !lbl.isDest && lbl.code !== 'LIFT L1' && lbl.code !== 'R-102' && lbl.code !== 'R-101') {
            return;
          }
          const titleFont = lbl.isDest
            ? '700 10px "Atkinson Hyperlegible Mono", monospace'
            : '700 9px "Atkinson Hyperlegible Mono", monospace';
          ctx.font = titleFont;
          const textW = ctx.measureText(lbl.code).width;
          const padX = 5;
          const boxH = opts.compact ? 15 : 17;
          const boxW = textW + padX * 2;

          ctx.fillStyle = lbl.isDest ? PALETTE.bata700 : PALETTE.putih;
          ctx.fillRect(p.x - boxW * 0.5, p.y - boxH * 0.5, boxW, boxH);
          ctx.strokeStyle = PALETTE.biru900;
          ctx.lineWidth = 1.3;
          ctx.strokeRect(p.x - boxW * 0.5, p.y - boxH * 0.5, boxW, boxH);

          ctx.fillStyle = lbl.isDest ? PALETTE.putih : PALETTE.biru900;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl.code, p.x, p.y + 0.5);

          if (!opts.compact && cam.zoom >= 0.85) {
            ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
            ctx.fillStyle = PALETTE.biru900;
            ctx.fillText(lbl.name, p.x, p.y + boxH * 0.5 + 8);
          }
        });

      // 8. Upright GSM Active Wayfinding Plates (Anda di Sini & Tujuan / Lift)
      if (routeData.dest) {
        const dp = proj(routeData.dest.x, routeData.dest.y, wallH + 12);
        drawGSMSymbolPlate(ctx, dp.x, dp.y - 14, 24, 'tujuan');
      }
      if (routeData.transit) {
        const tp = proj(routeData.transit.x, routeData.transit.y, wallH + 10);
        const msg = `LEWATI ${opts.floor} ↑`;
        ctx.font = '700 10px "Atkinson Hyperlegible Mono", monospace';
        const tw = ctx.measureText(msg).width + 12;
        ctx.fillStyle = PALETTE.kunyit;
        ctx.fillRect(tp.x - tw * 0.5, tp.y - 10, tw, 20);
        ctx.strokeStyle = PALETTE.biru900;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tp.x - tw * 0.5, tp.y - 10, tw, 20);
        ctx.fillStyle = PALETTE.biru900;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(msg, tp.x, tp.y + 0.5);
      }
      if (routeData.user) {
        const up = proj(routeData.user.x, routeData.user.y, Math.min(wallH, 6) + 4);
        drawGSMSymbolPlate(ctx, up.x, up.y, opts.compact ? 22 : 25, 'anda-di-sini');
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    }

    rafId = requestAnimationFrame(renderFrame);

    return {
      updateLivePose(pose) {
        if (!pose) return;
        if (typeof pose.headingDeg === 'number') {
          cam.userHeadingDeg = pose.headingDeg;
          if (opts.compact && opts.is3D) {
            cam.targetBearing = -pose.headingDeg;
          }
        }
        if (typeof pose.walkProgressM === 'number') {
          cam.walkProgressM = pose.walkProgressM;
        }
      },
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  window.ArahinSpatialMap3D = {
    mount(containerEl, options) {
      if (activeInstance) {
        activeInstance.destroy();
        activeInstance = null;
      }
      if (!containerEl) return null;
      activeInstance = createInstance(containerEl, options);
      return activeInstance;
    },
    updateLivePose(pose) {
      if (activeInstance) activeInstance.updateLivePose(pose);
    },
    unmount() {
      if (activeInstance) {
        activeInstance.destroy();
        activeInstance = null;
      }
    }
  };
})();
