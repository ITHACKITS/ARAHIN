"use client";

import { Camera, Compass, RotateCw, Send, Trash2, VideoOff } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FloorDraft, apiRequest } from "../../lib/api-client";
import { smoothHeadingDeg, smoothScalar } from "../../lib/camera-geometry";

interface CameraSweep360Props {
  apiBase: string;
  buildingId: string;
  activeFloor: FloorDraft | null;
  floorNumberFallback: number;
  onFloorUpdated: (floor: FloorDraft, switchToEditor?: boolean) => void;
  onStatusLog: (msg: string) => void;
}

interface CapturedFrame {
  sectorIndex: number;
  blob: Blob;
  previewUrl: string;
  yawDeg: number;
  pitchDeg: number;
}

interface OrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export function CameraSweep360({
  apiBase,
  buildingId,
  activeFloor,
  floorNumberFallback,
  onFloorUpdated,
  onStatusLog,
}: CameraSweep360Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [autoSweepEnabled, setAutoSweepEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [yawDeg, setYawDeg] = useState<number | null>(null);
  const [pitchDeg, setPitchDeg] = useState<number>(0);
  const [cameraHeightM, setCameraHeightM] = useState<string>("1.40");
  const [frames, setFrames] = useState<CapturedFrame[]>([]);
  const [busy, setBusy] = useState(false);

  const sectorStayRef = useRef<{ sector: number; enteredAt: number } | null>(null);
  const framesRef = useRef<CapturedFrame[]>([]);
  framesRef.current = frames;

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      framesRef.current.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    };
  }, [stopCamera]);

  const captureCurrentFrame = useCallback(
    async (sectorIndex: number, currentYaw: number, currentPitch: number) => {
      const video = videoRef.current;
      if (!video || video.videoWidth === 0) return;
      const scale = Math.min(1, 1024 / Math.max(video.videoWidth, video.videoHeight));
      const w = Math.round(video.videoWidth * scale);
      const h = Math.round(video.videoHeight * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")!.drawImage(video, 0, 0, w, h);

      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.82));
      if (!blob) return;

      const previewUrl = URL.createObjectURL(blob);
      setFrames((prev) => {
        if (prev.length >= 8) {
          URL.revokeObjectURL(previewUrl);
          return prev;
        }
        return [
          ...prev,
          { sectorIndex, blob, previewUrl, yawDeg: currentYaw, pitchDeg: currentPitch },
        ];
      });
      onStatusLog(`Bingkai sektor ${sectorIndex + 1} (${Math.round(currentYaw)}°) tertangkap.`);
    },
    [onStatusLog],
  );

  const onDeviceOrientation = useCallback(
    (ev: DeviceOrientationEvent) => {
      const wEv = ev as OrientationEventWithWebkit;
      let rawYaw: number | null = null;
      if (typeof wEv.webkitCompassHeading === "number" && !Number.isNaN(wEv.webkitCompassHeading)) {
        rawYaw = wEv.webkitCompassHeading;
      } else if (typeof ev.alpha === "number") {
        rawYaw = (360 - ev.alpha) % 360;
      }
      if (typeof ev.beta === "number") {
        setPitchDeg((prev) => smoothScalar(prev, ev.beta! - 90));
      }
      if (rawYaw !== null) {
        setYawDeg((prev) => {
          const next = smoothHeadingDeg(prev, rawYaw!);
          const sector = Math.floor(((next + 22.5) % 360) / 45);
          if (autoSweepEnabled && cameraActive && framesRef.current.length < 8) {
            const alreadyCaptured = framesRef.current.some((f) => f.sectorIndex === sector);
            if (!alreadyCaptured) {
              const now = Date.now();
              if (!sectorStayRef.current || sectorStayRef.current.sector !== sector) {
                sectorStayRef.current = { sector, enteredAt: now };
              } else if (now - sectorStayRef.current.enteredAt >= 380) {
                sectorStayRef.current = null;
                void captureCurrentFrame(sector, next, pitchDeg);
              }
            }
          }
          return next;
        });
      }
    },
    [autoSweepEnabled, cameraActive, captureCurrentFrame, pitchDeg],
  );

  useEffect(() => {
    return () => {
      window.removeEventListener("deviceorientationabsolute", onDeviceOrientation as EventListener, true);
      window.removeEventListener("deviceorientation", onDeviceOrientation, true);
    };
  }, [onDeviceOrientation]);

  const startSweepCamera = async () => {
    setErrorMsg(null);
    if (!window.isSecureContext) {
      setErrorMsg("Sapuan kamera 360° membutuhkan koneksi HTTPS lokal (npm run dev:https atau adb reverse).");
      return;
    }
    try {
      const DeviceOri = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof DeviceOri?.requestPermission === "function") {
        await DeviceOri.requestPermission();
      }
      window.addEventListener("deviceorientationabsolute", onDeviceOrientation as EventListener, true);
      window.addEventListener("deviceorientation", onDeviceOrientation, true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      onStatusLog("Putar ponsel perlahan 360° di tengah ruangan untuk menangkap 4 hingga 8 foto.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuka kamera.");
    }
  };

  const handleManualSnap = () => {
    const nextSector = frames.length % 8;
    const manualYaw = yawDeg ?? nextSector * 45;
    void captureCurrentFrame(nextSector, manualYaw, pitchDeg);
  };

  const handleSubmit360 = async () => {
    if (!buildingId) {
      onStatusLog("Pilih atau buat gedung terlebih dahulu.");
      return;
    }
    if (frames.length < 4) {
      onStatusLog("Minimal 4 bingkai foto diperlukan untuk rekonstruksi 360 derajat.");
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const form = new FormData();
      const metas = frames.map((f, idx) => {
        form.append("frames", f.blob, `sweep_${idx}.jpg`);
        return {
          index: idx,
          yaw_deg: Number(f.yawDeg.toFixed(1)),
          pitch_deg: Number(f.pitchDeg.toFixed(1)),
          camera_height_m: Number(cameraHeightM) || 1.4,
        };
      });
      form.append("frames_meta", JSON.stringify(metas));
      form.append("floor_number", String(activeFloor?.floor_number ?? floorNumberFallback));
      form.append("floor_label", activeFloor?.floor_label ?? `Lantai ${floorNumberFallback}`);

      const targetFloorId = activeFloor ? activeFloor.id : "new";
      const data = await apiRequest<{
        provider_used: string;
        latency_ms: number;
        floor: FloorDraft;
      }>(
        apiBase,
        `/api/v1/buildings/${buildingId}/floors/${targetFloorId}/camera-reconstruct`,
        { method: "POST", body: form },
      );

      stopCamera();
      onFloorUpdated(data.floor, true);
      onStatusLog(
        `Rekonstruksi 360° selesai via ${data.provider_used} (${data.latency_ms} ms). Periksa estimasi skala di Editor Denah.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(msg);
      onStatusLog(msg);
    } finally {
      setBusy(false);
    }
  };

  const capturedSectors = new Set(frames.map((f) => f.sectorIndex));

  return (
    <div className="flex flex-col gap-3.5 min-w-0">
      <div className="arahin-card overflow-hidden">
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-[#F0F9FF] overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`}
          />

          {!cameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center gap-3">
              {/* Visual 8-sector compass ring preview matching ARAHIN blue accent */}
              <svg viewBox="0 0 88 88" className="w-20 h-20">
                {Array.from({ length: 8 }).map((_, idx) => {
                  const startRad = ((idx * 45 - 90) * Math.PI) / 180;
                  const endRad = (((idx + 1) * 45 - 9 - 90) * Math.PI) / 180;
                  const r = 34;
                  const x1 = 44 + r * Math.cos(startRad);
                  const y1 = 44 + r * Math.sin(startRad);
                  const x2 = 44 + r * Math.cos(endRad);
                  const y2 = 44 + r * Math.sin(endRad);
                  const done = capturedSectors.has(idx);
                  return (
                    <path
                      key={idx}
                      d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
                      fill="none"
                      stroke={done ? "#15803D" : "#0284C7"}
                      strokeOpacity={done ? 1 : 0.35}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  );
                })}
                <circle cx="44" cy="44" r="18" fill="#0369A1" />
                <RotateCw className="text-white" x="34" y="34" width="20" height="20" />
              </svg>
              <div className="max-w-xs space-y-1">
                <p className="text-sm font-bold text-[#0F172A]">Sapuan Kamera 360 Derajat Ruangan</p>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Berdiri di tengah ruangan dan berputar perlahan. Kamera menangkap 4 hingga 8 foto
                  otomatis tiap 45° untuk disusun menjadi draf ruangan oleh Gemini 3.5 Flash.
                </p>
              </div>
              <button
                type="button"
                onClick={startSweepCamera}
                className="min-h-[44px] px-5 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                Mulai Sapuan 360°
              </button>
            </div>
          )}

          {cameraActive && (
            <>
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <div className="bg-[#0F172A]/90 text-white rounded-xl px-3 py-2 text-xs font-semibold backdrop-blur-sm flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#38BDF8]" />
                  <span className="font-mono tabular-nums">
                    Yaw {yawDeg !== null ? `${Math.round(yawDeg)}°` : "Manual"} · {frames.length}/8 foto
                  </span>
                </div>

                <svg
                  viewBox="0 0 64 64"
                  className="w-14 h-14 bg-[#0F172A]/90 rounded-full p-1 border border-white/20"
                >
                  {Array.from({ length: 8 }).map((_, idx) => {
                    const startRad = ((idx * 45 - 90) * Math.PI) / 180;
                    const endRad = (((idx + 1) * 45 - 6 - 90) * Math.PI) / 180;
                    const r = 24;
                    const x1 = 32 + r * Math.cos(startRad);
                    const y1 = 32 + r * Math.sin(startRad);
                    const x2 = 32 + r * Math.cos(endRad);
                    const y2 = 32 + r * Math.sin(endRad);
                    const done = capturedSectors.has(idx);
                    return (
                      <path
                        key={idx}
                        d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
                        fill="none"
                        stroke={done ? "#22C55E" : "#64748B"}
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    );
                  })}
                  <text
                    x="32"
                    y="36"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontFamily="monospace"
                  >
                    {frames.length}/8
                  </text>
                </svg>
              </div>

              <button
                type="button"
                onClick={stopCamera}
                className="absolute bottom-3 right-3 min-h-[44px] px-3.5 rounded-xl bg-white/95 text-[#0F172A] border border-[#E2E8F0] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <VideoOff className="w-4 h-4 text-[#B91C1C]" />
                Tutup
              </button>
            </>
          )}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FEF2F2] border border-[#FCA5A5] text-[#B91C1C] px-4 py-3 text-xs"
        >
          {errorMsg}
        </div>
      )}

      <div className="arahin-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={autoSweepEnabled}
              onChange={(e) => setAutoSweepEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#0369A1]"
            />
            Tangkap otomatis tiap 45° kompas
          </label>
          <div className="flex items-center gap-2">
            <label htmlFor="sweep-height" className="text-xs font-medium text-[#475569]">
              Tinggi HP (m):
            </label>
            <input
              id="sweep-height"
              type="number"
              step="0.05"
              value={cameraHeightM}
              onChange={(e) => setCameraHeightM(e.target.value)}
              className="min-h-[44px] w-20 rounded-[14px] border border-[#CBD5E1] px-2.5 text-sm font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!cameraActive || frames.length >= 8}
            onClick={handleManualSnap}
            className="min-h-[48px] px-3 rounded-[14px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] disabled:opacity-45 text-sm font-semibold text-[#0F172A] inline-flex items-center justify-center gap-2"
          >
            <Camera className="w-4 h-4 text-[#0369A1]" />
            Ambil Manual
          </button>

          <button
            type="button"
            disabled={busy || frames.length < 4}
            onClick={handleSubmit360}
            className="min-h-[48px] px-3 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            {busy ? "Merekonstruksi..." : `Kirim AI (${frames.length}/4)`}
          </button>
        </div>

        {frames.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">
                Bingkai Terkumpul ({frames.length} dari 8)
              </span>
              <button
                type="button"
                onClick={() => {
                  frames.forEach((f) => URL.revokeObjectURL(f.previewUrl));
                  setFrames([]);
                }}
                className="min-h-[44px] px-2.5 text-xs font-semibold text-[#B91C1C] inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Semua
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {frames.map((f, idx) => (
                <div
                  key={idx}
                  className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.previewUrl} alt={`Bingkai ${idx + 1}`} className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 right-1 bg-[#0F172A]/85 text-white text-[10px] font-mono px-1.5 rounded">
                    {Math.round(f.yawDeg)}°
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
