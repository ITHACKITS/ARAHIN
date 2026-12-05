"use client";

import { Camera, Crop, ImageUp, RotateCcw, ScanSearch, Upload } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FloorDraft, Point2D, apiRequest } from "../../lib/api-client";
import { warpFloorplanPerspective } from "../../lib/homography-warp";

interface BoardPerspectiveCaptureProps {
  apiBase: string;
  buildingId: string;
  activeFloor: FloorDraft | null;
  floorNumberFallback: number;
  onFloorUpdated: (floor: FloorDraft, switchToEditor?: boolean) => void;
  onStatusLog: (msg: string) => void;
}

const DEFAULT_CORNERS: [Point2D, Point2D, Point2D, Point2D] = [
  [0.12, 0.14],
  [0.88, 0.14],
  [0.88, 0.86],
  [0.12, 0.86],
];

export function BoardPerspectiveCapture({
  apiBase,
  buildingId,
  activeFloor,
  floorNumberFallback,
  onFloorUpdated,
  onStatusLog,
}: BoardPerspectiveCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [corners, setCorners] = useState<[Point2D, Point2D, Point2D, Point2D]>(DEFAULT_CORNERS);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [floorNumber, setFloorNumber] = useState<string>(
    String(activeFloor?.floor_number ?? floorNumberFallback),
  );
  const [floorLabel, setFloorLabel] = useState<string>(
    activeFloor?.floor_label ?? `Lantai ${floorNumberFallback}`,
  );
  const [autoRunVision, setAutoRunVision] = useState<boolean>(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [stopCamera, photoUrl]);

  const openRearCamera = async () => {
    setErrorMsg(null);
    if (!window.isSecureContext) {
      setErrorMsg("Kamera langsung membutuhkan HTTPS lokal (npm run dev:https). Gunakan Pilih Galeri atau nyalakan HTTPS.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1600 }, height: { ideal: 1200 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuka kamera belakang.");
    }
  };

  const snapPhotoFromCamera = () => {
    const v = videoRef.current;
    if (!v || v.videoWidth === 0) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    c.toBlob((blob) => {
      if (!blob) return;
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      setPhotoUrl(URL.createObjectURL(blob));
      setCorners(DEFAULT_CORNERS);
      stopCamera();
      onStatusLog("Foto papan denah diambil. Tarik 4 titik sudut untuk meluruskan perspektif.");
    }, "image/png");
  };

  const handleGalleryFile = (file: File | null) => {
    if (!file) return;
    setErrorMsg(null);
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
    setCorners(DEFAULT_CORNERS);
    stopCamera();
    onStatusLog("Gambar papan denah dimuat. Sesuaikan 4 pojok sudut lalu tekan Luruskan & Unggah.");
  };

  const updateCornerFromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingIdx === null || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const nx = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height));
    setCorners((prev) => {
      const next = [...prev] as [Point2D, Point2D, Point2D, Point2D];
      next[draggingIdx] = [nx, ny];
      return next;
    });
  };

  const handleWarpAndUpload = async () => {
    if (!buildingId) {
      setErrorMsg("Pilih atau buat gedung terlebih dahulu.");
      return;
    }
    if (!imgRef.current) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      onStatusLog("Meluruskan perspektif 4 titik di peramban...");
      const rectifiedPng = await warpFloorplanPerspective(imgRef.current, corners, 1000);

      const form = new FormData();
      form.append("file", rectifiedPng, "board-rectified.png");
      form.append("floor_number", floorNumber);
      form.append("floor_label", floorLabel);

      const upData = await apiRequest<{ floor: FloorDraft }>(
        apiBase,
        `/api/v1/buildings/${buildingId}/floors/upload`,
        { method: "POST", body: form },
      );

      let finalFloor = upData.floor;
      if (autoRunVision) {
        onStatusLog("Mengunggah berhasil. Menjalankan ekstraksi Vision AI...");
        try {
          const extData = await apiRequest<{ floor: FloorDraft; provider_used: string }>(
            apiBase,
            `/api/v1/buildings/${buildingId}/floors/${upData.floor.id}/extract`,
            { method: "POST" },
          );
          finalFloor = extData.floor;
          onStatusLog(`Papan denah lurus & diekstrak oleh ${extData.provider_used}.`);
        } catch (aiErr) {
          onStatusLog(
            `Papan denah lurus tersimpan di Editor, namun Vision AI gagal: ${
              aiErr instanceof Error ? aiErr.message : String(aiErr)
            }`,
          );
        }
      } else {
        onStatusLog("Papan denah hasil pelurusan perspektif berhasil diunggah ke Editor Denah.");
      }

      onFloorUpdated(finalFloor, true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(msg);
      onStatusLog(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5 min-w-0">
      <div className="arahin-card overflow-hidden">
        <div className="relative w-full aspect-[4/3] bg-[#F0F9FF] overflow-hidden">
          {cameraOpen && (
            <>
              <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
              <div className="absolute bottom-3 inset-x-3 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={snapPhotoFromCamera}
                  className="min-h-[48px] px-5 rounded-[14px] bg-[#0369A1] text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  Potret Papan Denah
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="min-h-[48px] px-4 rounded-[14px] bg-white/95 text-[#0F172A] text-sm font-semibold border border-[#E2E8F0]"
                >
                  Batal
                </button>
              </div>
            </>
          )}

          {!cameraOpen && photoUrl && (
            <div className="relative w-full h-full flex items-center justify-center bg-[#0F172A]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src={photoUrl}
                alt="Foto Papan Denah"
                className="w-full h-full object-contain select-none"
              />
              <svg
                ref={svgRef}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                onPointerMove={updateCornerFromPointer}
                onPointerUp={() => setDraggingIdx(null)}
                onPointerCancel={() => setDraggingIdx(null)}
                className="absolute inset-0 w-full h-full touch-none"
              >
                <polygon
                  points={corners.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")}
                  fill="rgba(2,132,199,0.22)"
                  stroke="#38BDF8"
                  strokeWidth="0.9"
                />
                {corners.map(([x, y], idx) => (
                  <g key={idx}>
                    <circle
                      cx={x * 100}
                      cy={y * 100}
                      r="5.5"
                      fill="rgba(3,105,161,0.38)"
                      stroke="#FFFFFF"
                      strokeWidth="0.9"
                      onPointerDown={(ev) => {
                        ev.currentTarget.setPointerCapture(ev.pointerId);
                        setDraggingIdx(idx);
                      }}
                      className="cursor-grab active:cursor-grabbing"
                    />
                    <circle cx={x * 100} cy={y * 100} r="2" fill="#FFFFFF" className="pointer-events-none" />
                  </g>
                ))}
              </svg>
              <div className="absolute top-2.5 left-2.5 bg-[#0F172A]/90 text-white text-xs font-semibold px-3 py-1 rounded-xl pointer-events-none">
                Tarik 4 lingkaran ke pojok papan denah
              </div>
            </div>
          )}

          {!cameraOpen && !photoUrl && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center gap-3">
              {/* Isometric board rectification diagram echoing docs/assets/arahin-alur-dua-sisi.png */}
              <div className="w-14 h-14 rounded-2xl bg-white border border-[#BAE6FD] flex items-center justify-center text-[#0369A1]">
                <Crop className="w-7 h-7" />
              </div>
              <div className="max-w-xs space-y-1">
                <p className="text-sm font-bold text-[#0F172A]">
                  Potret Papan Denah + Pelurus 4 Titik
                </p>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Foto papan denah evakuasi dari sudut miring, tarik 4 titik sudut untuk meluruskan
                  perspektif di peramban, lalu unggah ke pipeline Vision AI.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={openRearCamera}
                  className="min-h-[44px] px-4 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  Buka Kamera
                </button>
                <label className="min-h-[44px] px-4 rounded-[14px] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold inline-flex items-center gap-2 border border-[#CBD5E1] cursor-pointer">
                  <ImageUp className="w-4 h-4 text-[#0369A1]" />
                  Pilih Foto Galeri
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => handleGalleryFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
            </div>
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
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label htmlFor="board-fl-num" className="block text-xs font-semibold text-[#475569] mb-1">
              No. Lantai
            </label>
            <input
              id="board-fl-num"
              type="number"
              value={floorNumber}
              onChange={(e) => setFloorNumber(e.target.value)}
              className="min-h-[44px] w-full rounded-[14px] border border-[#CBD5E1] px-3 text-sm font-mono tabular-nums"
            />
          </div>
          <div className="col-span-2">
            <label htmlFor="board-fl-label" className="block text-xs font-semibold text-[#475569] mb-1">
              Label Lantai
            </label>
            <input
              id="board-fl-label"
              value={floorLabel}
              onChange={(e) => setFloorLabel(e.target.value)}
              className="min-h-[44px] w-full rounded-[14px] border border-[#CBD5E1] px-3 text-sm"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] cursor-pointer min-h-[44px]">
          <input
            type="checkbox"
            checked={autoRunVision}
            onChange={(e) => setAutoRunVision(e.target.checked)}
            className="w-4 h-4 accent-[#0369A1]"
          />
          <ScanSearch className="w-4 h-4 text-[#0284C7]" />
          Otomatis jalankan ekstraksi Gemini Vision AI setelah diluruskan
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy || !photoUrl}
            onClick={handleWarpAndUpload}
            className="min-h-[48px] flex-1 px-4 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            {busy ? "Meluruskan & Mengunggah..." : "Luruskan Perspektif & Unggah"}
          </button>

          {photoUrl && (
            <button
              type="button"
              onClick={() => setCorners(DEFAULT_CORNERS)}
              className="min-h-[48px] px-3.5 rounded-[14px] border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Sudut
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
