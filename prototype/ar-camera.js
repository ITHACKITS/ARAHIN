/* ==========================================================================
   ARAHIN Live Rear Camera & 3D Perspective AR Floor Ribbon Engine
   - Uses navigator.mediaDevices.getUserMedia (facingMode: environment, audio: false)
   - Projects a flat GSM v0.1 3D Bata (#D2532B) + Kertas (#F4EDE0) floor ribbon,
     animated Kunyit (#F0B232) chevrons, and 3D turn signpost onto <canvas>
   - Integrates DeviceOrientationEvent (compass yaw + 600ms debounced tilt handoff)
   - Strict MediaStreamTrack.stop() teardown whenever leaving Screen 4
   ========================================================================== */

(function () {
  const PALETTE = {
    kertas: '#F4EDE0',
    kertas200: '#E6DEC8',
    putih: '#FFFFFF',
    biruLorong: '#22468C',
    biru900: '#121F3D',
    biru100: '#DCE4F2',
    bata: '#D2532B',
    bata700: '#A63A17',
    bata100: '#F8DED6',
    kunyit: '#F0B232',
    langit: '#A9C9E8'
  };

  const EYE_HEIGHT_M = 1.42;
  const TILT_DOWN_DEG = 32;
  const TILT_UP_DEG = 64;
  const TILT_DEBOUNCE_MS = 600;

  let activeStream = null;
  let activeSession = null;
  let passiveTiltCleanup = null;
  let orientationGranted = false;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function normalizeAngleDelta(deg) {
    let d = ((deg + 180) % 360 + 360) % 360 - 180;
    return d;
  }

  function stopAllCameraTracks() {
    if (activeStream) {
      const tracks = activeStream.getTracks ? activeStream.getTracks() : [];
      tracks.forEach((track) => {
        try {
          track.stop();
        } catch (_) {}
      });
      activeStream = null;
    }
  }

  function getActiveTrackCount() {
    if (!activeStream || !activeStream.getTracks) return 0;
    return activeStream.getTracks().filter((t) => t.readyState === 'live').length;
  }

  async function requestOrientationPermissionFromGesture() {
    if (
      typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        const res = await window.DeviceOrientationEvent.requestPermission();
        orientationGranted = res === 'granted';
        return orientationGranted;
      } catch (_) {
        return false;
      }
    }
    orientationGranted = true;
    return true;
  }

  function buildCorridorSpine(remDistM) {
    // 3D floor polyline in meters: straight ahead z = 1.0 -> remDistM, then 90-deg left turn to x = -4.2
    const pts = [];
    const step = 0.55;
    const zTurn = Math.max(2.0, remDistM);
    for (let z = 1.0; z < zTurn; z += step) {
      pts.push({ x: 0, z, dirX: 0, dirZ: 1 });
    }
    pts.push({ x: 0, z: zTurn, dirX: -0.707, dirZ: 0.707 });
    for (let x = -0.55; x >= -4.2; x -= 0.55) {
      pts.push({ x, z: zTurn, dirX: -1, dirZ: 0 });
    }
    return { pts, zTurn };
  }

  function mount(elements, options) {
    unmount();

    const opts = Object.assign({
      preferLiveCamera: true,
      walkProgressM: 0,
      manualSteerDeg: 0,
      scanningSign: false,
      signConfirmed: false,
      onPoseChange: null,
      onCameraStatusChange: null,
      onAutoTiltDown: null
    }, options || {});

    const videoEl = elements.videoEl;
    const canvasEl = elements.canvasEl;
    const fallbackEl = elements.fallbackEl;
    const distBadgeEl = elements.distBadgeEl;
    const instructionEl = elements.instructionEl;
    const sensorPillEl = elements.sensorPillEl;
    const statusNoteEl = elements.statusNoteEl;

    if (!canvasEl) return null;
    const ctx = canvasEl.getContext('2d');

    const runtime = {
      liveActive: false,
      preferLive: !!opts.preferLiveCamera,
      walkM: clamp(Number(opts.walkProgressM) || 0, 0, 17),
      manualSteerDeg: clamp(Number(opts.manualSteerDeg) || 0, -45, 45),
      sensorYawDeg: 0,
      sensorPitchDeg: 76,
      hasSensor: false,
      baseAlpha: null,
      scanningSign: !!opts.scanningSign,
      signConfirmed: !!opts.signConfirmed,
      lowPitchSince: null,
      destroyed: false,
      rafId: null
    };

    function updateFallbackVisibility() {
      if (videoEl) {
        videoEl.style.display = runtime.liveActive ? 'block' : 'none';
      }
      if (fallbackEl) {
        fallbackEl.style.display = runtime.liveActive ? 'none' : 'block';
      }
    }

    async function startLiveVideo() {
      stopAllCameraTracks();
      if (!runtime.preferLive) {
        runtime.liveActive = false;
        updateFallbackVisibility();
        if (statusNoteEl) statusNoteEl.textContent = 'MODUL SIMULASI KORIDOR';
        if (typeof opts.onCameraStatusChange === 'function') {
          opts.onCameraStatusChange({ live: false, reason: 'simulation' });
        }
        return false;
      }

      if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        runtime.liveActive = false;
        updateFallbackVisibility();
        if (statusNoteEl) statusNoteEl.textContent = 'SIMULASI · BUKA HTTPS UNTUK KAMERA LIVE';
        if (typeof opts.onCameraStatusChange === 'function') {
          opts.onCameraStatusChange({ live: false, reason: 'insecure-context' });
        }
        return false;
      }

      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        runtime.liveActive = false;
        updateFallbackVisibility();
        if (statusNoteEl) statusNoteEl.textContent = 'SIMULASI · PERAMBAN TANPA KAMERA';
        if (typeof opts.onCameraStatusChange === 'function') {
          opts.onCameraStatusChange({ live: false, reason: 'unsupported' });
        }
        return false;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        if (runtime.destroyed) {
          stream.getTracks().forEach((t) => t.stop());
          return false;
        }
        activeStream = stream;
        if (videoEl) {
          videoEl.srcObject = stream;
          videoEl.muted = true;
          videoEl.setAttribute('playsinline', '');
          await videoEl.play().catch(() => {});
        }
        runtime.liveActive = true;
        updateFallbackVisibility();
        if (statusNoteEl) statusNoteEl.textContent = 'KAMERA LIVE AKTIF · LOKAL DI PERANGKAT';
        if (typeof opts.onCameraStatusChange === 'function') {
          opts.onCameraStatusChange({ live: true, reason: 'ok' });
        }
        return true;
      } catch (_) {
        runtime.liveActive = false;
        updateFallbackVisibility();
        if (statusNoteEl) statusNoteEl.textContent = 'SIMULASI AKTIF · IZINKAN KAMERA UNTUK LIVE';
        if (typeof opts.onCameraStatusChange === 'function') {
          opts.onCameraStatusChange({ live: false, reason: 'denied-or-unavailable' });
        }
        return false;
      }
    }

    function onOrientation(ev) {
      if (runtime.destroyed) return;
      if (typeof ev.alpha === 'number') {
        if (runtime.baseAlpha === null) {
          runtime.baseAlpha = ev.alpha;
        }
        // Device alpha increases counter-clockwise; invert for intuitive clockwise compass delta
        const rawDelta = -normalizeAngleDelta(ev.alpha - runtime.baseAlpha);
        runtime.sensorYawDeg = clamp(rawDelta, -65, 65);
        runtime.hasSensor = true;
      }
      if (typeof ev.beta === 'number') {
        runtime.sensorPitchDeg = ev.beta;
        runtime.hasSensor = true;

        // Ergonomic Angkat-Tunduk Hysteresis: < 32 deg continuously for 600ms pauses camera -> Screen 5
        const now = performance.now();
        if (ev.beta >= 0 && ev.beta < TILT_DOWN_DEG) {
          if (runtime.lowPitchSince === null) {
            runtime.lowPitchSince = now;
          } else if (now - runtime.lowPitchSince >= TILT_DEBOUNCE_MS) {
            runtime.lowPitchSince = null;
            if (typeof opts.onAutoTiltDown === 'function') {
              opts.onAutoTiltDown();
            }
          }
        } else {
          runtime.lowPitchSince = null;
        }
      }
    }

    const orientEventName = 'ondeviceorientationabsolute' in window
      ? 'deviceorientationabsolute'
      : 'deviceorientation';
    window.addEventListener(orientEventName, onOrientation, true);

    function project3D(wx, wy, wz, width, height, sinYaw, cosYaw, sinLook, cosLook, focal) {
      // Camera at (0, 0, 0), floor is at wy = -EYE_HEIGHT_M
      const cx = wx * cosYaw - wz * sinYaw;
      const cz0 = wx * sinYaw + wz * cosYaw;
      const cy = wy * cosLook + cz0 * sinLook;
      const cz = -wy * sinLook + cz0 * cosLook;
      if (cz < 0.35) return null;
      return {
        x: width * 0.5 + (cx / cz) * focal,
        y: height * 0.44 - (cy / cz) * focal,
        cz
      };
    }

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function renderLoop(now) {
      if (runtime.destroyed) return;

      const rect = canvasEl.parentElement
        ? canvasEl.parentElement.getBoundingClientRect()
        : { width: 390, height: 365 };
      const cssW = Math.max(240, Math.floor(rect.width || 390));
      const cssH = Math.max(200, Math.floor(rect.height || 365));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvasEl.width !== cssW * dpr || canvasEl.height !== cssH * dpr) {
        canvasEl.width = cssW * dpr;
        canvasEl.height = cssH * dpr;
      }

      const remM = Math.max(1, Math.round(18 - runtime.walkM));
      const totalYawDeg = clamp(runtime.sensorYawDeg + runtime.manualSteerDeg, -65, 65);
      // Convert upright phone beta (~78 deg -> lookDown ~14 deg)
      const lookDownDeg = runtime.hasSensor
        ? clamp(90 - clamp(runtime.sensorPitchDeg, 35, 88), 8, 28)
        : 15;

      if (distBadgeEl) {
        distBadgeEl.textContent = `${remM}m`;
      }
      if (instructionEl) {
        instructionEl.textContent = remM <= 3
          ? 'Belok Kiri Sekarang ke Pintu Lift Utama'
          : `Lurus ${remM}m lalu Belok Kiri ke Lift`;
      }
      if (sensorPillEl) {
        if (runtime.signConfirmed) {
          sensorPillEl.textContent = 'PATOKAN R-102 AKURAT ✓';
        } else {
          const hdg = ((Math.round(12 + totalYawDeg) % 360) + 360) % 360;
          sensorPillEl.textContent = runtime.hasSensor
            ? `SENSOR ${hdg}° U · ${Math.round(runtime.sensorPitchDeg)}°`
            : `KOMPAS WEB ${hdg}° U`;
        }
      }

      if (typeof opts.onPoseChange === 'function') {
        opts.onPoseChange({
          headingDeg: totalYawDeg,
          walkProgressM: runtime.walkM
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const yawRad = (totalYawDeg * Math.PI) / 180;
      const lookRad = (lookDownDeg * Math.PI) / 180;
      const sinYaw = Math.sin(yawRad);
      const cosYaw = Math.cos(yawRad);
      const sinLook = Math.sin(lookRad);
      const cosLook = Math.cos(lookRad);
      const focal = cssW * 0.86;

      const proj = (wx, wy, wz) => project3D(wx, wy, wz, cssW, cssH, sinYaw, cosYaw, sinLook, cosLook, focal);

      const spine = buildCorridorSpine(18 - runtime.walkM + 1.2);
      const outerHalfW = 0.50;
      const innerHalfW = 0.37;

      // Build projected quads along 3D floor ribbon (back-to-front painter order)
      for (let i = spine.pts.length - 2; i >= 0; i--) {
        const a = spine.pts[i];
        const b = spine.pts[i + 1];
        // Normal perpendicular on XZ floor plane: (-dirZ, dirX)
        const naX = -a.dirZ;
        const naZ = a.dirX;
        const nbX = -b.dirZ;
        const nbZ = b.dirX;

        const aoL = proj(a.x - naX * outerHalfW, -EYE_HEIGHT_M, a.z - naZ * outerHalfW);
        const aoR = proj(a.x + naX * outerHalfW, -EYE_HEIGHT_M, a.z + naZ * outerHalfW);
        const boR = proj(b.x + nbX * outerHalfW, -EYE_HEIGHT_M, b.z + nbZ * outerHalfW);
        const boL = proj(b.x - nbX * outerHalfW, -EYE_HEIGHT_M, b.z - nbZ * outerHalfW);

        if (aoL && aoR && boR && boL) {
          // Flat Kertas (#F4EDE0) high-contrast outer border + Biru 900 hairline
          ctx.fillStyle = PALETTE.kertas;
          ctx.beginPath();
          ctx.moveTo(aoL.x, aoL.y);
          ctx.lineTo(aoR.x, aoR.y);
          ctx.lineTo(boR.x, boR.y);
          ctx.lineTo(boL.x, boL.y);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = PALETTE.biru900;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(aoL.x, aoL.y);
          ctx.lineTo(boL.x, boL.y);
          ctx.moveTo(aoR.x, aoR.y);
          ctx.lineTo(boR.x, boR.y);
          ctx.stroke();
        }

        const aiL = proj(a.x - naX * innerHalfW, -EYE_HEIGHT_M, a.z - naZ * innerHalfW);
        const aiR = proj(a.x + naX * innerHalfW, -EYE_HEIGHT_M, a.z + naZ * innerHalfW);
        const biR = proj(b.x + nbX * innerHalfW, -EYE_HEIGHT_M, b.z + nbZ * innerHalfW);
        const biL = proj(b.x - nbX * innerHalfW, -EYE_HEIGHT_M, b.z - nbZ * innerHalfW);

        if (aiL && aiR && biR && biL) {
          // Strictly flat Bata (#D2532B) 3D route ribbon
          ctx.fillStyle = PALETTE.bata;
          ctx.beginPath();
          ctx.moveTo(aiL.x, aiL.y);
          ctx.lineTo(aiR.x, aiR.y);
          ctx.lineTo(biR.x, biR.y);
          ctx.lineTo(biL.x, biL.y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Animated 3D Perspective Chevrons marching forward along the floor ribbon
      const animOffset = reducedMotion ? 0.6 : (((now || 0) * 0.0024) % 1.8);
      for (let d = 1.6 + animOffset; d < spine.zTurn - 0.5; d += 1.8) {
        const tip = proj(0, -EYE_HEIGHT_M + 0.02, d + 0.42);
        const backC = proj(0, -EYE_HEIGHT_M + 0.02, d + 0.14);
        const wingL = proj(-0.26, -EYE_HEIGHT_M + 0.02, d - 0.12);
        const wingR = proj(0.26, -EYE_HEIGHT_M + 0.02, d - 0.12);
        const inL = proj(-0.14, -EYE_HEIGHT_M + 0.02, d - 0.12);
        const inR = proj(0.14, -EYE_HEIGHT_M + 0.02, d - 0.12);
        if (tip && backC && wingL && wingR && inL && inR) {
          ctx.fillStyle = PALETTE.kunyit;
          ctx.beginPath();
          ctx.moveTo(tip.x, tip.y);
          ctx.lineTo(wingR.x, wingR.y);
          ctx.lineTo(inR.x, inR.y);
          ctx.lineTo(backC.x, backC.y);
          ctx.lineTo(inL.x, inL.y);
          ctx.lineTo(wingL.x, wingL.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = PALETTE.biru900;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Left-turn chevron inside the 90-degree Lift junction
      const turnTip = proj(-2.4, -EYE_HEIGHT_M + 0.03, spine.zTurn);
      const turnWL = proj(-1.8, -EYE_HEIGHT_M + 0.03, spine.zTurn - 0.28);
      const turnWR = proj(-1.8, -EYE_HEIGHT_M + 0.03, spine.zTurn + 0.28);
      if (turnTip && turnWL && turnWR) {
        ctx.fillStyle = PALETTE.kunyit;
        ctx.beginPath();
        ctx.moveTo(turnTip.x, turnTip.y);
        ctx.lineTo(turnWL.x, turnWL.y);
        ctx.lineTo(turnWR.x, turnWR.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = PALETTE.biru900;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // 3D Anchored Floating Turn Signpost at Lift Junction
      const anchorFloor = proj(-0.85, -EYE_HEIGHT_M, spine.zTurn);
      const anchorPin = proj(-0.85, -0.35, spine.zTurn);
      if (anchorFloor && anchorPin && anchorPin.x > -80 && anchorPin.x < cssW + 80) {
        // Vertical 3D anchor pole
        ctx.strokeStyle = PALETTE.kunyit;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(anchorFloor.x, anchorFloor.y);
        ctx.lineTo(anchorPin.x, anchorPin.y);
        ctx.stroke();

        ctx.fillStyle = PALETTE.kunyit;
        ctx.beginPath();
        ctx.arc(anchorFloor.x, anchorFloor.y, 4.5, 0, Math.PI * 2);
        ctx.fill();

        const signLabel = `← ${remM}m · LIFT UTAMA L1`;
        ctx.font = '700 10.5px "Atkinson Hyperlegible Mono", monospace';
        const tw = ctx.measureText(signLabel).width;
        const boxW = tw + 16;
        const boxH = 24;
        const bx = clamp(anchorPin.x - boxW * 0.5, 8, cssW - boxW - 8);
        const by = clamp(anchorPin.y - boxH - 2, 108, cssH - 84);

        ctx.fillStyle = PALETTE.biru900;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = PALETTE.kunyit;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);

        ctx.fillStyle = PALETTE.kunyit;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(signLabel, bx + boxW * 0.5, by + boxH * 0.5 + 0.5);
      }

      // Off-axis guidance indicator if camera rotated far away from corridor
      if (Math.abs(totalYawDeg) > 28) {
        const msg = totalYawDeg > 0 ? '← ARAHKAN KE KIRI KE JALUR' : 'ARAHKAN KE KANAN KE JALUR →';
        ctx.font = '700 10.5px "Atkinson Hyperlegible Mono", monospace';
        const mw = ctx.measureText(msg).width + 18;
        const mx = (cssW - mw) * 0.5;
        const my = cssH * 0.52;
        ctx.fillStyle = PALETTE.kunyit;
        ctx.fillRect(mx, my, mw, 26);
        ctx.strokeStyle = PALETTE.biru900;
        ctx.lineWidth = 2;
        ctx.strokeRect(mx, my, mw, 26);
        ctx.fillStyle = PALETTE.biru900;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(msg, cssW * 0.5, my + 13);
      }

      // Active Vision Signboard Scan Reticle Overlay
      if (runtime.scanningSign) {
        const rw = 128;
        const rh = 76;
        const rx = cssW * 0.54;
        const ry = cssH * 0.34;
        ctx.strokeStyle = PALETTE.kunyit;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 4]);
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.setLineDash([]);

        ctx.fillStyle = PALETTE.biru900;
        ctx.fillRect(rx - 6, ry + rh + 6, rw + 12, 22);
        ctx.font = '700 9.5px "Atkinson Hyperlegible Mono", monospace';
        ctx.fillStyle = PALETTE.kunyit;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('MEMINDAI PAPAN R-102...', rx + rw * 0.5, ry + rh + 17);
      }

      ctx.restore();
      runtime.rafId = requestAnimationFrame(renderLoop);
    }

    updateFallbackVisibility();
    startLiveVideo();
    runtime.rafId = requestAnimationFrame(renderLoop);

    activeSession = {
      setPreferLive(prefer) {
        runtime.preferLive = !!prefer;
        return startLiveVideo();
      },
      setManualWalk(meters) {
        runtime.walkM = clamp(Number(meters) || 0, 0, 17);
      },
      setManualSteer(deg) {
        runtime.manualSteerDeg = clamp(Number(deg) || 0, -45, 45);
      },
      setSignState(scanning, confirmed) {
        runtime.scanningSign = !!scanning;
        runtime.signConfirmed = !!confirmed;
      },
      recenterCompass() {
        runtime.baseAlpha = null;
        runtime.sensorYawDeg = 0;
        runtime.manualSteerDeg = 0;
      },
      isLiveActive() {
        return runtime.liveActive;
      },
      destroy() {
        runtime.destroyed = true;
        if (runtime.rafId) cancelAnimationFrame(runtime.rafId);
        window.removeEventListener(orientEventName, onOrientation, true);
        stopAllCameraTracks();
        if (videoEl) {
          try {
            videoEl.pause();
            videoEl.srcObject = null;
          } catch (_) {}
        }
      }
    };

    return activeSession;
  }

  function unmount() {
    if (activeSession) {
      activeSession.destroy();
      activeSession = null;
    } else {
      stopAllCameraTracks();
    }
  }

  // Optional zero-camera pitch watcher on Screen 5: lifting phone upright (>64 deg) resumes AR
  function watchLiftToResume(onLiftUp) {
    stopLiftWatcher();
    let highPitchSince = null;
    const evtName = 'ondeviceorientationabsolute' in window
      ? 'deviceorientationabsolute'
      : 'deviceorientation';

    function handler(ev) {
      if (typeof ev.beta !== 'number') return;
      const now = performance.now();
      if (ev.beta > TILT_UP_DEG && ev.beta <= 115) {
        if (highPitchSince === null) {
          highPitchSince = now;
        } else if (now - highPitchSince >= TILT_DEBOUNCE_MS) {
          highPitchSince = null;
          if (typeof onLiftUp === 'function') onLiftUp();
        }
      } else {
        highPitchSince = null;
      }
    }

    window.addEventListener(evtName, handler, true);
    passiveTiltCleanup = () => window.removeEventListener(evtName, handler, true);
  }

  function stopLiftWatcher() {
    if (passiveTiltCleanup) {
      passiveTiltCleanup();
      passiveTiltCleanup = null;
    }
  }

  window.ArahinARCamera = {
    mount,
    unmount,
    stop: unmount,
    requestOrientationPermissionFromGesture,
    watchLiftToResume,
    stopLiftWatcher,
    getActiveTrackCount
  };
})();
