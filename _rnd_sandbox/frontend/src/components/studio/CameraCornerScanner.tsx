"use client";

import {
  Camera,
  Check,
  Compass,
  DoorOpen,
  Layers,
  Plus,
  RotateCcw,
  ScanLine,
  SlidersHorizontal,
  Tag,
  Undo2,
  VideoOff,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DoorSignOcrResult,
  FloorDraft,
  NodeKind,
  Point2D,
  RoomCategory,
  apiRequest,
} from "../../lib/api-client";
import {
  computePolygonAreaM2,
  previewOrthogonalSnap,
  raycastFloorPoint,
  smoothHeadingDeg,
  smoothScalar,
} from "../../lib/camera-geometry";

interface CameraCornerScannerProps {
  apiBase: string;
  buildingName: string;
  buildingId: string;
  activeFloor: FloorDraft | null;
  floorNumberFallback: number;
  onFloorUpdated: (floor: FloorDraft, switchToEditor?: boolean) => void;
  onStatusLog: (msg: string) => void;
}

interface MarkedOpening {
  tempId: string;
  kind: NodeKind;
  label: string;
  pointLocalM: Point2D;
}

interface OrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export function CameraCornerScanner({
  apiBase,
  buildingName,
  buildingId,
  activeFloor,
  floorNumberFallback,
  onFloorUpdated,
  onStatusLog,
}: CameraCornerScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const xrOverlayRef = useRef<HTMLDivElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [webXrSupported, setWebXrSupported] = useState(false);
  const [webXrActive, setWebXrActive] = useState(false);
  const [xrHitPointM, setXrHitPointM] = useState<Point2D | null>(null);
  const [xrDistanceM, setXrDistanceM] = useState<number | null>(null);

  const [betaDeg, setBetaDeg] = useState<number | null>(null);
  const [gammaDeg, setGammaDeg] = useState<number | null>(null);
  const [headingDeg, setHeadingDeg] = useState<number | null>(null);
  const [refHeadingDeg, setRefHeadingDeg] = useState<number>(0);
  const [cameraHeightM, setCameraHeightM] = useState<string>("1.40");

  const [roomCode, setRoomCode] = useState<string>("");
  const [roomName, setRoomName] = useState<string>("");
  const [roomCategory, setRoomCategory] = useState<RoomCategory>("classroom");
  const [orthogonalSnap, setOrthogonalSnap] = useState<boolean>(true);
  const [cornersM, setCornersM] = useState<Point2D[]>([]);
  const [openings, setOpenings] = useState<MarkedOpening[]>([]);
  const [openingKind, setOpeningKind] = useState<NodeKind>("room_door");
  const [anchorDoorNodeId, setAnchorDoorNodeId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ocrBusy, setOcrBusy] = useState(false);

  const existingDoorNodes = useMemo(
    () =>
      (activeFloor?.navigation_graph.nodes ?? []).filter(
        (n) => n.kind === "room_door" || n.kind === "main_entrance",
      ),
    [activeFloor],
  );

  useEffect(() => {
    const nav = navigator as Navigator & {
      xr?: { isSessionSupported?: (mode: string) => Promise<boolean> };
    };
    if (nav.xr?.isSessionSupported) {
      nav.xr
        .isSessionSupported("immersive-ar")
        .then((ok) => setWebXrSupported(Boolean(ok)))
        .catch(() => setWebXrSupported(false));
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const handleOrientation = useCallback((ev: DeviceOrientationEvent) => {
    const wEv = ev as OrientationEventWithWebkit;
    if (typeof ev.beta === "number") {
      setBetaDeg((prev) => smoothScalar(prev, ev.beta!));
    }
    if (typeof ev.gamma === "number") {
      setGammaDeg((prev) => smoothScalar(prev, ev.gamma!));
    }
    let rawHeading: number | null = null;
    if (typeof wEv.webkitCompassHeading === "number" && !Number.isNaN(wEv.webkitCompassHeading)) {
      rawHeading = wEv.webkitCompassHeading;
    } else if (typeof ev.alpha === "number") {
      rawHeading = (360 - ev.alpha) % 360;
    }
    if (rawHeading !== null) {
      setHeadingDeg((prev) => smoothHeadingDeg(prev, rawHeading!));
    }
  }, []);

  const startSensors = useCallback(async () => {
    try {
      const DeviceOri = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof DeviceOri?.requestPermission === "function") {
        const perm = await DeviceOri.requestPermission();
        if (perm !== "granted") {
          setCameraError("Izin sensor orientasi iOS ditolak. Aktifkan akses gerak pada Pengaturan Safari.");
          return false;
        }
      }
      window.addEventListener("deviceorientationabsolute", handleOrientation as EventListener, true);
      window.addEventListener("deviceorientation", handleOrientation, true);
      return true;
    } catch {
      setCameraError("Sensor orientasi tidak tersedia pada peramban ini.");
      return false;
    }
  }, [handleOrientation]);

  useEffect(() => {
    return () => {
      window.removeEventListener("deviceorientationabsolute", handleOrientation as EventListener, true);
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [handleOrientation]);

  const startFallbackCamera = async () => {
    setCameraError(null);
    if (!window.isSecureContext) {
      setCameraError(
        "Kamera dan sensor memerlukan koneksi HTTPS aman. Jalankan npm run dev:https atau gunakan adb reverse tcp:3000 tcp:3000.",
      );
      return;
    }
    try {
      await startSensors();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      if (headingDeg !== null) setRefHeadingDeg(headingDeg);
      onStatusLog("Kamera belakang & kompas web aktif. Arahkan reticle ke pertemuan lantai dan dinding.");
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? `Gagal mengakses kamera belakang: ${err.message}`
          : "Gagal mengakses kamera perangkat.",
      );
    }
  };

  const startWebXrSession = async () => {
    setCameraError(null);
    try {
      const nav = navigator as Navigator & {
        xr?: {
          requestSession: (mode: string, init: Record<string, unknown>) => Promise<unknown>;
        };
      };
      if (!nav.xr) throw new Error("WebXR tidak tersedia.");

      const session = (await nav.xr.requestSession("immersive-ar", {
        requiredFeatures: ["hit-test", "local"],
        optionalFeatures: ["dom-overlay"],
        domOverlay: xrOverlayRef.current ? { root: xrOverlayRef.current } : undefined,
      })) as {
        addEventListener: (ev: string, fn: () => void) => void;
        requestReferenceSpace: (kind: string) => Promise<unknown>;
        requestHitTestSource: (opts: { space: unknown }) => Promise<{ cancel?: () => void }>;
        requestAnimationFrame: (cb: (t: number, frame: unknown) => void) => void;
        updateRenderState: (state: Record<string, unknown>) => void;
      };

      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl", {
        xrCompatible: true,
      }) as WebGLRenderingContext | null;
      if (!gl) throw new Error("Konteks WebGL XR gagal dibuat.");
      const XRWebGLLayerCtor = (
        window as unknown as { XRWebGLLayer: new (s: unknown, g: WebGLRenderingContext) => unknown }
      ).XRWebGLLayer;
      session.updateRenderState({ baseLayer: new XRWebGLLayerCtor(session, gl) });

      const viewerSpace = await session.requestReferenceSpace("viewer");
      const localSpace = await session.requestReferenceSpace("local");
      const hitTestSource = await session.requestHitTestSource({ space: viewerSpace });

      setWebXrActive(true);
      onStatusLog("Sesi WebXR AR Hit-Test aktif. Arahkan bidikan tengah ke sudut lantai.");

      session.addEventListener("end", () => {
        hitTestSource.cancel?.();
        setWebXrActive(false);
        setXrHitPointM(null);
        setXrDistanceM(null);
      });

      const onXrFrame = (_time: number, frame: unknown) => {
        const xrFrame = frame as {
          getHitTestResults: (src: unknown) => Array<{
            getPose: (space: unknown) => {
              transform: { position: { x: number; y: number; z: number } };
            } | null;
          }>;
        };
        const hits = xrFrame.getHitTestResults(hitTestSource);
        if (hits.length > 0) {
          const pose = hits[0].getPose(localSpace);
          if (pose) {
            const { x, z } = pose.transform.position;
            const localX = Number(x.toFixed(3));
            const localY = Number((-z).toFixed(3));
            setXrHitPointM([localX, localY]);
            setXrDistanceM(Number(Math.hypot(localX, localY).toFixed(2)));
          }
        }
        session.requestAnimationFrame(onXrFrame);
      };
      session.requestAnimationFrame(onXrFrame);
    } catch (err) {
      setCameraError(
        `WebXR tidak dapat dimulai (${err instanceof Error ? err.message : "error"}). Beralih ke mode kamera sensor standar.`,
      );
      await startFallbackCamera();
    }
  };

  const parsedHeightM = Math.max(0.5, Math.min(2.6, Number(cameraHeightM) || 1.4));
  const raycast = useMemo(
    () => raycastFloorPoint(betaDeg, headingDeg, refHeadingDeg, parsedHeightM),
    [betaDeg, headingDeg, refHeadingDeg, parsedHeightM],
  );

  const activePointM = webXrActive ? xrHitPointM : raycast.localPointM;
  const activeDistM = webXrActive ? xrDistanceM : raycast.distanceM;

  const displayedCorners = useMemo(
    () => (orthogonalSnap ? previewOrthogonalSnap(cornersM) : cornersM),
    [cornersM, orthogonalSnap],
  );
  const estimatedAreaM2 = useMemo(() => computePolygonAreaM2(displayedCorners), [displayedCorners]);

  const markCorner = () => {
    if (!activePointM) {
      onStatusLog(raycast.hint);
      return;
    }
    if (cornersM.length === 0 && headingDeg !== null) {
      setRefHeadingDeg(headingDeg);
    }
    setCornersM((prev) => [...prev, activePointM]);
    onStatusLog(`Sudut #${cornersM.length + 1} ditandai pada ${activePointM[0]} m, ${activePointM[1]} m.`);
  };

  const markOpening = () => {
    if (!activePointM) {
      onStatusLog(raycast.hint);
      return;
    }
    const labelMap: Record<NodeKind, string> = {
      room_door: `Pintu ${roomName || roomCode || "Ruang"}`,
      main_entrance: "Pintu Utama",
      elevator: "Lift",
      stairs_regular: "Tangga Reguler",
      stairs_emergency: "Tangga Darurat",
      emergency_exit: "Pintu Keluar Darurat",
      corridor_junction: "Koridor",
    };
    setOpenings((prev) => [
      ...prev,
      {
        tempId: `op_${Date.now().toString(36).slice(-4)}`,
        kind: openingKind,
        label: labelMap[openingKind],
        pointLocalM: activePointM,
      },
    ]);
    onStatusLog(`Fasilitas ${labelMap[openingKind]} ditandai pada jarak ${activeDistM ?? "-"} m.`);
  };

  const handleScanDoorSign = async () => {
    if (!videoRef.current || !cameraActive) {
      onStatusLog("Nyalakan kamera terlebih dahulu untuk memotret plang nama ruangan.");
      return;
    }
    setOcrBusy(true);
    try {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 768;
      canvas.height = video.videoHeight || 576;
      canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
      if (!blob) throw new Error("Gagal mengambil bingkai foto kamera.");

      const form = new FormData();
      form.append("file", blob, "door-sign.jpg");
      const data = await apiRequest<{ sign: DoorSignOcrResult }>(
        apiBase,
        "/api/v1/vision/door-sign-ocr",
        { method: "POST", body: form },
      );
      if (data.sign.code) setRoomCode(data.sign.code);
      if (data.sign.name) setRoomName(data.sign.name);
      if (data.sign.category !== "unknown") setRoomCategory(data.sign.category);
      onStatusLog(
        data.sign.name || data.sign.code
          ? `Plang terbaca: ${data.sign.code ?? ""} ${data.sign.name ?? ""}`.trim()
          : "Tidak ada teks plang terbaca jelas; isi nama ruangan secara manual.",
      );
    } catch (err) {
      onStatusLog(err instanceof Error ? err.message : String(err));
    } finally {
      setOcrBusy(false);
    }
  };

  const handleSaveScannedRoom = async (continueNextFromDoor: boolean) => {
    if (!buildingId) {
      onStatusLog("Pilih atau buat gedung terlebih dahulu.");
      return;
    }
    if (cornersM.length < 3) {
      onStatusLog("Tandai minimal 3 sudut dinding lantai sebelum menyimpan ruangan.");
      return;
    }
    setBusy(true);
    try {
      const targetFloorId = activeFloor ? activeFloor.id : "new";
      const isAppend = Boolean(anchorDoorNodeId && activeFloor);
      const sharedDoorPoint = openings.find((o) => o.kind === "room_door")?.pointLocalM ?? cornersM[0];

      const payload = {
        mode: isAppend ? "append_via_door" : "replace",
        floor_number: activeFloor?.floor_number ?? floorNumberFallback,
        floor_label: activeFloor?.floor_label ?? `Lantai ${floorNumberFallback}`,
        compass_north_deg: headingDeg ?? 0,
        capture_source: webXrActive ? "webxr_hit_test" : "orientation_raycast",
        rooms: [
          {
            temp_id: "cam_r_1",
            code: roomCode.trim() || null,
            name: roomName.trim() || `Ruang Pindai ${(activeFloor?.rooms.length ?? 0) + 1}`,
            category: roomCategory,
            polygon_local_m: cornersM,
            orthogonal_snap: orthogonalSnap,
            anchor_shared_door: isAppend
              ? {
                existing_door_node_id: anchorDoorNodeId!,
                local_door_point_m: sharedDoorPoint,
                local_outward_heading_deg: 180,
              }
              : null,
          },
        ],
        openings_and_facilities: openings.map((o) => ({
          temp_id: o.tempId,
          kind: o.kind,
          attached_room_temp_id: o.kind === "room_door" ? "cam_r_1" : null,
          label: o.label,
          point_local_m: o.pointLocalM,
          door_width_m: o.kind === "room_door" || o.kind === "elevator" ? 1.0 : null,
        })),
      };

      const data = await apiRequest<{ floor: FloorDraft }>(
        apiBase,
        `/api/v1/buildings/${buildingId}/floors/${targetFloorId}/camera-scan`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      onFloorUpdated(data.floor, !continueNextFromDoor);

      if (continueNextFromDoor) {
        const latestDoor = [...data.floor.navigation_graph.nodes]
          .reverse()
          .find((n) => n.kind === "room_door");
        setAnchorDoorNodeId(latestDoor?.id ?? null);
        setCornersM([]);
        setOpenings([]);
        setRoomCode("");
        setRoomName("");
        onStatusLog(
          "Ruang tersimpan. Berdiri di pintu penghubung lalu pindai sudut ruang berikutnya.",
        );
      } else {
        setCornersM([]);
        setOpenings([]);
        setAnchorDoorNodeId(null);
        onStatusLog("Denah kamera tersimpan & terkalibrasi otomatis pada Editor Denah.");
      }
    } catch (err) {
      onStatusLog(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const addSimulatedDesktopRoom = () => {
    setCornersM([
      [-3, -2.5],
      [3.1, -2.45],
      [3.05, 2.5],
      [-3, 2.55],
    ]);
    setOpenings([
      { tempId: "sim_d1", kind: "room_door", label: "Pintu Ruang Simulasi", pointLocalM: [0, -2.5] },
      { tempId: "sim_em", kind: "stairs_emergency", label: "Tangga Darurat", pointLocalM: [0, -4.0] },
    ]);
    setRoomCode("R-405");
    setRoomName("Ruang Diskusi 405");
    onStatusLog("Titik sudut simulasi 6x5 m dimuat. Tekan Selesai & Buka Editor Denah untuk memverifikasi.");
  };

  const miniMapData = useMemo(() => {
    const pts: Point2D[] = [
      [0, 0],
      ...displayedCorners,
      ...openings.map((o) => o.pointLocalM),
      ...(activePointM ? [activePointM] : []),
    ];
    let minX = -3.5;
    let maxX = 3.5;
    let minY = -3.5;
    let maxY = 3.5;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const pad = 1.1;
    const span = Math.max(4, maxX - minX + pad * 2, maxY - minY + pad * 2);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const toSvg = (p: Point2D): [number, number] => [
      50 + ((p[0] - cx) / span) * 80,
      50 - ((p[1] - cy) / span) * 80,
    ];
    return { toSvg };
  }, [displayedCorners, openings, activePointM]);

  return (
    <div ref={xrOverlayRef} className="flex flex-col gap-3.5 min-w-0">
      {/* Camera Viewport inspired directly by docs/assets/ui-hifi/04-panduan-arah-kamera.png */}
      <div className="arahin-card overflow-hidden">
        <div
          className={`relative w-full bg-[#EEF4FA] overflow-hidden ${
            cameraActive || webXrActive
              ? "aspect-[4/3] sm:aspect-[16/10]"
              : "min-h-[330px] sm:aspect-[16/10] flex flex-col justify-between p-3.5 gap-3"
          }`}
        >
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`}
          />

          {/* Bright Architectural Perspective Preview when Camera is Idle (matching 04-panduan-arah-kamera.png) */}
          {!cameraActive && !webXrActive && (
            <>
              <svg
                viewBox="0 0 640 420"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <rect width="640" height="420" fill="#F1F5F9" />
                <polygon points="0,0 185,105 185,265 0,420" fill="#E6EEF7" stroke="#CBD5E1" strokeWidth="1.5" />
                <polygon points="640,0 455,105 455,265 640,420" fill="#E6EEF7" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="185" y="105" width="270" height="160" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
                <polygon points="0,420 185,265 455,265 640,420" fill="#E2ECF6" stroke="#CBD5E1" strokeWidth="1.5" />
                <line x1="320" y1="265" x2="320" y2="420" stroke="#CBD5E1" strokeWidth="1" />
                <polygon points="495,120 555,90 555,340 495,295" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
                <rect x="512" y="148" width="26" height="8" rx="3" fill="#0369A1" />
                <circle cx="185" cy="265" r="7" fill="#0369A1" stroke="#FFFFFF" strokeWidth="2.5" />
                <circle cx="455" cy="265" r="7" fill="#0369A1" stroke="#FFFFFF" strokeWidth="2.5" />
                <line x1="185" y1="265" x2="455" y2="265" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="7 5" />
              </svg>

              {/* Top Pills in normal flex flow so they never collide with center card at 360px */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="px-2.5 py-1.5 rounded-xl bg-[#0F172A] text-white text-[11px] font-semibold truncate max-w-[58%]">
                  {buildingName} · {activeFloor ? `L${activeFloor.floor_number}` : `L${floorNumberFallback}`}
                </span>
                <span className="px-2.5 py-1.5 rounded-xl bg-white border border-[#BAE6FD] text-[#0369A1] text-[11px] font-semibold shrink-0">
                  {webXrSupported ? "WebXR AR Siap" : "Kompas Web Siap"}
                </span>
              </div>

              {/* Center Interactive Callout */}
              <div className="relative z-10 flex-1 flex items-center justify-center py-1">
                <div className="bg-white/95 border border-[#E2E8F0] rounded-2xl px-4 py-3.5 w-full max-w-sm shadow-xs text-center space-y-2.5">
                  <div className="w-10 h-10 mx-auto rounded-full bg-[#0369A1] text-white flex items-center justify-center">
                    <ScanLine className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#0F172A]">Pindai Sudut Lantai Real-Time</p>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      Nyalakan kamera belakang lalu bidik sudut dinding ruangan. Mendukung WebXR
                      ARCore serta sensor kompas lintas Android dan iOS.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 pt-0.5">
                    {webXrSupported && (
                      <button
                        type="button"
                        onClick={startWebXrSession}
                        className="min-h-[44px] px-4 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <ScanLine className="w-4 h-4" />
                        WebXR AR
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={startFallbackCamera}
                      className="min-h-[44px] px-4 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      Nyalakan Kamera HP
                    </button>
                    <button
                      type="button"
                      onClick={addSimulatedDesktopRoom}
                      className="min-h-[44px] px-3.5 rounded-[14px] bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-xs font-semibold"
                    >
                      Simulasi Ruang 6x5 m
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Live Camera HUD matching 04-panduan-arah-kamera.png */}
          {(cameraActive || webXrActive) && (
            <>
              <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
                <div className="px-3 py-1.5 rounded-xl bg-[#0F172A]/90 text-white text-xs font-semibold space-y-0.5 backdrop-blur-sm">
                  <div className="flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>{webXrActive ? "WebXR Hit-Test" : "Kompas Web Aktif"}</span>
                  </div>
                  <div className="font-mono tabular-nums text-[11px] text-slate-200">
                    {activeDistM !== null ? `${activeDistM.toFixed(2)} m` : "--"} ·{" "}
                    {headingDeg !== null ? `${Math.round(headingDeg)}°` : "--"} · Pitch{" "}
                    {betaDeg !== null ? `${Math.round(betaDeg)}°` : "--"}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={stopCamera}
                  className="pointer-events-auto min-h-[44px] px-3 rounded-xl bg-white/95 hover:bg-white text-[#0F172A] border border-[#E2E8F0] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <VideoOff className="w-4 h-4 text-[#B91C1C]" />
                  Tutup
                </button>
              </div>

              {/* Center Target Reticle */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`w-12 h-12 rounded-full border-[3px] flex items-center justify-center bg-[#0F172A]/25 ${
                      activePointM ? "border-[#22C55E]" : "border-[#F59E0B]"
                    }`}
                  >
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        activePointM ? "bg-[#22C55E]" : "bg-[#F59E0B]"
                      }`}
                    />
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-[#0F172A]/90 text-white text-xs font-semibold font-mono tabular-nums">
                    {activePointM
                      ? `Sudut Lantai · ${activeDistM?.toFixed(2)} m · (${activePointM[0].toFixed(1)}, ${activePointM[1].toFixed(1)})`
                      : raycast.hint}
                  </span>
                </div>
              </div>

              {/* Bottom HUD Bar matching 04-panduan-arah-kamera.png */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-white/95 border border-[#E2E8F0] text-[#0F172A] text-xs font-semibold">
                  {cornersM.length} Sudut · {estimatedAreaM2.toFixed(1)} m²
                </span>
                <button
                  type="button"
                  onClick={handleScanDoorSign}
                  disabled={ocrBusy}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white/95 hover:bg-white border border-[#BAE6FD] text-[#0369A1] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Tag className="w-4 h-4" />
                  {ocrBusy ? "Membaca..." : "Pindai Papan Ruang"}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Split-Screen Live Mini-Map Strip directly underneath camera (mirroring 04-panduan-arah-kamera.png) */}
        <div className="p-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center gap-3.5">
          <div className="w-20 h-20 rounded-xl bg-white border border-[#CBD5E1] p-1 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {displayedCorners.length >= 2 && (
                <polygon
                  points={displayedCorners.map((p) => miniMapData.toSvg(p).join(",")).join(" ")}
                  fill="#E0F2FE"
                  stroke="#0284C7"
                  strokeWidth="3"
                />
              )}
              {openings.map((o) => {
                const [sx, sy] = miniMapData.toSvg(o.pointLocalM);
                return (
                  <circle
                    key={o.tempId}
                    cx={sx}
                    cy={sy}
                    r="4.5"
                    fill={o.kind === "elevator" ? "#D97706" : "#15803D"}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                );
              })}
              {(() => {
                const [ux, uy] = miniMapData.toSvg([0, 0]);
                return <circle cx={ux} cy={uy} r="4" fill="#0369A1" />;
              })()}
            </svg>
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#0F172A] truncate">
                {roomName || roomCode || "Draf Ruang Aktif"}
              </p>
              <span className="text-xs font-mono font-semibold text-[#0369A1] tabular-nums shrink-0">
                {estimatedAreaM2.toFixed(1)} m²
              </span>
            </div>
            <p className="text-xs text-[#475569] leading-snug">
              {cornersM.length === 0
                ? "Belum ada titik sudut. Nyalakan kamera atau muat simulasi 6x5 m untuk menguji."
                : `${cornersM.length} titik sudut dan ${openings.length} fasilitas terekam siap diubah ke GeoJSON 2D/3D.`}
            </p>
            <div className="flex items-center gap-3 text-[11px] font-mono text-[#475569]">
              <span>Tinggi: {parsedHeightM.toFixed(2)} m</span>
              <span>Siku 90°: {orthogonalSnap ? "Aktif" : "Mati"}</span>
              {gammaDeg !== null && <span>Roll: {Math.round(gammaDeg)}°</span>}
            </div>
          </div>
        </div>
      </div>

      {cameraError && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FEF2F2] border border-[#FCA5A5] text-[#B91C1C] px-4 py-3 text-xs leading-relaxed"
        >
          {cameraError}
        </div>
      )}

      {/* Action Control Card */}
      <div className="arahin-card p-4 space-y-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={markCorner}
            className="min-h-[48px] px-3 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Tandai Sudut ({cornersM.length})</span>
          </button>

          <button
            type="button"
            onClick={markOpening}
            className="min-h-[48px] px-3 rounded-[14px] bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <DoorOpen className="w-4 h-4 shrink-0 text-[#0369A1]" />
            <span>Tandai Pintu/Lift</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2">
            <label htmlFor="opening-kind" className="text-xs font-semibold text-[#475569] shrink-0">
              Fasilitas:
            </label>
            <select
              id="opening-kind"
              value={openingKind}
              onChange={(e) => setOpeningKind(e.target.value as NodeKind)}
              className="min-h-[44px] w-full rounded-[14px] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A]"
            >
              <option value="room_door">Pintu Ruang</option>
              <option value="main_entrance">Pintu Utama</option>
              <option value="elevator">Lift</option>
              <option value="stairs_regular">Tangga Reguler</option>
              <option value="stairs_emergency">Tangga Darurat</option>
              <option value="emergency_exit">Pintu Keluar Darurat</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleScanDoorSign}
              disabled={ocrBusy || !cameraActive}
              className="min-h-[44px] flex-1 px-3 rounded-[14px] border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-slate-100 disabled:opacity-50 text-xs font-semibold text-[#0F172A] inline-flex items-center justify-center gap-1.5"
            >
              <Tag className="w-4 h-4 text-[#0369A1]" />
              {ocrBusy ? "Membaca..." : "OCR Plang Pintu"}
            </button>
            <button
              type="button"
              onClick={() => setCornersM((prev) => prev.slice(0, -1))}
              disabled={cornersM.length === 0}
              aria-label="Batalkan sudut terakhir"
              className="min-h-[44px] min-w-[44px] rounded-[14px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] disabled:opacity-40 text-[#0F172A] inline-flex items-center justify-center"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCornersM([]);
                setOpenings([]);
              }}
              aria-label="Reset titik ruang"
              className="min-h-[44px] min-w-[44px] rounded-[14px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] inline-flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Room Identity & Height Calibration */}
        <div className="pt-3 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#475569] shrink-0" />
            <label htmlFor="cam-height" className="text-xs font-medium text-[#475569] shrink-0">
              Tinggi HP (m):
            </label>
            <input
              id="cam-height"
              type="number"
              step="0.05"
              min="0.6"
              max="2.2"
              value={cameraHeightM}
              onChange={(e) => setCameraHeightM(e.target.value)}
              className="min-h-[44px] w-20 rounded-[14px] border border-[#CBD5E1] px-2.5 text-sm font-mono tabular-nums"
            />
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] cursor-pointer ml-auto">
              <input
                type="checkbox"
                checked={orthogonalSnap}
                onChange={(e) => setOrthogonalSnap(e.target.checked)}
                className="w-4 h-4 accent-[#0369A1]"
              />
              Siku 90°
            </label>
          </div>

          <div className="flex gap-2">
            <input
              placeholder="Kode (R-402)"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              className="min-h-[44px] w-24 rounded-[14px] border border-[#CBD5E1] px-3 text-sm"
            />
            <input
              placeholder="Nama Ruangan"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="min-h-[44px] flex-1 min-w-0 rounded-[14px] border border-[#CBD5E1] px-3 text-sm"
            />
          </div>
        </div>

        {/* Multi-Room Stitching Bar (Warm highlight card echoing 05-mode-peta-pindah-lantai.png) */}
        {existingDoorNodes.length > 0 && (
          <div className="rounded-2xl bg-[#FEFCE8] border border-[#FDE68A] p-3 flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
              <Layers className="w-4 h-4 shrink-0" />
              <span>Sambung multi-ruang:</span>
            </div>
            <select
              value={anchorDoorNodeId ?? ""}
              onChange={(e) => setAnchorDoorNodeId(e.target.value || null)}
              className="min-h-[44px] flex-1 rounded-xl border border-[#FCD34D] bg-white px-3 text-xs font-medium text-[#0F172A]"
            >
              <option value="">Buat Lantai Baru (Ganti Isi)</option>
              {existingDoorNodes.map((dn) => (
                <option key={dn.id} value={dn.id}>
                  Sambung via {dn.label ?? dn.id}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Primary & Secondary Submit */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            disabled={busy || cornersM.length < 3}
            onClick={() => void handleSaveScannedRoom(false)}
            className="min-h-[48px] flex-1 px-4 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            {busy ? "Menyusun GeoJSON 2D/3D..." : "Selesai & Buka Editor Denah"}
          </button>
          <button
            type="button"
            disabled={busy || cornersM.length < 3}
            onClick={() => void handleSaveScannedRoom(true)}
            className="min-h-[48px] px-4 rounded-[14px] bg-[#F0F9FF] hover:bg-[#E0F2FE] disabled:opacity-45 text-[#0369A1] border border-[#BAE6FD] text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Layers className="w-4 h-4" />
            Tambah Ruang dari Pintu Ini
          </button>
        </div>
      </div>
    </div>
  );
}
