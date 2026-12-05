"use client";

import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Crop,
  Lock,
  Map as MapIcon,
  PenTool,
  Plus,
  RotateCw,
  ScanLine,
  Server,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building,
  FloorDraft,
  FloorSummary,
  GraphEdge,
  GraphNode,
  RoomDraft,
  apiRequest,
} from "../../lib/api-client";
import { BoardPerspectiveCapture } from "./BoardPerspectiveCapture";
import { CameraCornerScanner } from "./CameraCornerScanner";
import { CameraSweep360 } from "./CameraSweep360";
import { MapLibreStudioPreview } from "./MapLibreStudioPreview";
import { SpatialDraftEditor } from "./SpatialDraftEditor";

type PrimaryTab = "camera" | "editor" | "map";
type CameraSubMode = "corners" | "sweep360" | "board";

export function FloorplanStudioApp() {
  const [apiBase, setApiBase] = useState<string>(process.env.NEXT_PUBLIC_API_BASE_URL ?? "");
  const [backendOk, setBackendOk] = useState<boolean>(false);
  const [backendLabel, setBackendLabel] = useState<string>("Memeriksa backend...");
  const [statusNotice, setStatusNotice] = useState<string>(
    "Pindai sudut ruangan via Kamera HP atau verifikasi titik pintu pada Editor Denah.",
  );

  const [buildings, setBuildings] = useState<Building[]>([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>("");
  const [floorSummaries, setFloorSummaries] = useState<FloorSummary[]>([]);
  const [selectedFloorId, setSelectedFloorId] = useState<string>("");

  const [floor, setFloor] = useState<FloorDraft | null>(null);
  const [rooms, setRooms] = useState<RoomDraft[]>([]);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);

  const [activeTab, setActiveTab] = useState<PrimaryTab>("camera");
  const [cameraMode, setCameraMode] = useState<CameraSubMode>("corners");
  const [buildingModalOpen, setBuildingModalOpen] = useState<boolean>(false);
  const [newBldName, setNewBldName] = useState<string>("");
  const [newBldBearing, setNewBldBearing] = useState<string>("0");
  const [creatingBld, setCreatingBld] = useState<boolean>(false);

  const activeBuilding = useMemo(
    () => buildings.find((b) => b.id === selectedBuildingId) ?? null,
    [buildings, selectedBuildingId],
  );

  const syncFloorState = useCallback((f: FloorDraft) => {
    setFloor(f);
    setRooms(f.rooms);
    setNodes(f.navigation_graph.nodes);
    setEdges(f.navigation_graph.edges);
  }, []);

  const refreshBuildings = useCallback(async () => {
    try {
      const [h, data] = await Promise.all([
        apiRequest<{ status: string; vision_providers: string[] }>(apiBase, "/api/v1/health"),
        apiRequest<{ buildings: Building[] }>(apiBase, "/api/v1/buildings"),
      ]);
      setBackendOk(h.status === "ok");
      setBackendLabel(`API Aktif · ${h.vision_providers.join(", ") || "offline AI"}`);
      setBuildings(data.buildings);
      setSelectedBuildingId((prev) => {
        if (prev && data.buildings.some((b) => b.id === prev)) return prev;
        if (data.buildings.length === 0) return "";
        const preferred =
          data.buildings.find((b) => b.slug === "tower-sains-itb") ?? data.buildings[0];
        return preferred.id;
      });
    } catch {
      setBackendOk(false);
      setBackendLabel("Backend belum terhubung");
    }
  }, [apiBase]);

  useEffect(() => {
    void refreshBuildings();
  }, [refreshBuildings]);

  const refreshFloors = useCallback(
    async (bldId: string) => {
      if (!bldId) return;
      try {
        const data = await apiRequest<{ building: Building; floors: FloorSummary[] }>(
          apiBase,
          `/api/v1/buildings/${bldId}`,
        );
        setFloorSummaries(data.floors);
        if (data.floors.length > 0) {
          setSelectedFloorId((prev) => {
            const exists = data.floors.find((x) => x.id === prev);
            return exists ? exists.id : data.floors[0].id;
          });
        } else {
          setSelectedFloorId("");
          setFloor(null);
          setRooms([]);
          setNodes([]);
          setEdges([]);
        }
      } catch (err) {
        setStatusNotice(err instanceof Error ? err.message : String(err));
      }
    },
    [apiBase],
  );

  useEffect(() => {
    if (selectedBuildingId) void refreshFloors(selectedBuildingId);
  }, [selectedBuildingId, refreshFloors]);

  const loadFloor = useCallback(
    async (bldId: string, flId: string) => {
      if (!bldId || !flId) return;
      try {
        const data = await apiRequest<{ floor: FloorDraft }>(
          apiBase,
          `/api/v1/buildings/${bldId}/floors/${flId}`,
        );
        syncFloorState(data.floor);
      } catch (err) {
        setStatusNotice(err instanceof Error ? err.message : String(err));
      }
    },
    [apiBase, syncFloorState],
  );

  useEffect(() => {
    if (selectedBuildingId && selectedFloorId) {
      void loadFloor(selectedBuildingId, selectedFloorId);
    }
  }, [selectedBuildingId, selectedFloorId, loadFloor]);

  useEffect(() => {
    if (!buildingModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuildingModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [buildingModalOpen]);

  const handleCreateBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBldName.trim()) return;
    setCreatingBld(true);
    try {
      const data = await apiRequest<{ building: Building }>(apiBase, "/api/v1/buildings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newBldName.trim(),
          north_bearing_deg: Number(newBldBearing) || 0,
        }),
      });
      await refreshBuildings();
      setSelectedBuildingId(data.building.id);
      setNewBldName("");
      setBuildingModalOpen(false);
      setStatusNotice(`Gedung ${data.building.name} berhasil dibuat.`);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : String(err));
    } finally {
      setCreatingBld(false);
    }
  };

  const handleCameraFloorUpdated = async (updated: FloorDraft, switchToEditor = false) => {
    syncFloorState(updated);
    setSelectedFloorId(updated.id);
    if (selectedBuildingId) await refreshFloors(selectedBuildingId);
    if (switchToEditor) setActiveTab("editor");
  };

  const nextFloorNumber = useMemo(() => {
    if (floorSummaries.length === 0) return 1;
    return Math.max(...floorSummaries.map((f) => f.floor_number)) + 1;
  }, [floorSummaries]);

  const portalAddress = activeBuilding
    ? `arahin.app/kelola/${activeBuilding.slug}`
    : "arahin.app/kelola";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F1F5F9] text-[#0F172A]">
      {/* Official ARAHIN Top Header matching docs/assets/ui-hifi/07-portal-denah-dan-analitik.png */}
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E2E8F0] px-3 sm:px-6 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="text-[15px] font-extrabold tracking-tight text-[#0369A1] shrink-0">
            ARAHIN
          </span>

          {/* Contextual Address Pill Button (opens Building/Floor/API modal) */}
          <button
            type="button"
            onClick={() => setBuildingModalOpen(true)}
            className="min-h-[44px] flex-1 max-w-[320px] px-3 rounded-xl bg-[#F1F5F9] hover:bg-slate-200/80 border border-[#E2E8F0] flex items-center justify-between gap-2 min-w-0 transition-colors"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Lock className="w-3.5 h-3.5 text-[#475569] shrink-0" />
              <span className="text-xs font-medium text-[#334155] truncate">{portalAddress}</span>
            </span>
            <ChevronDown className="w-4 h-4 text-[#475569] shrink-0" />
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop Studio Tool Switcher */}
          <div className="hidden md:inline-flex rounded-xl bg-[#F1F5F9] p-1 border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setActiveTab("camera")}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                activeTab === "camera"
                  ? "bg-[#0369A1] text-white"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <Camera className="w-4 h-4" />
              Kamera Pemindai
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("editor")}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                activeTab !== "camera"
                  ? "bg-[#0369A1] text-white"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <PenTool className="w-4 h-4" />
              Editor Denah
            </button>
          </div>

          <button
            type="button"
            onClick={() => setBuildingModalOpen(true)}
            aria-label="Status koneksi server backend"
            className={`min-h-[44px] min-w-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border ${
              backendOk
                ? "bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]"
                : "bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5]"
            }`}
          >
            <Server className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{backendOk ? "API Aktif" : "Offline"}</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-3 sm:px-6 py-4 pb-24 md:pb-8 space-y-4">
        {/* Contextual Portal Header matching 07-portal-denah-dan-analitik.png */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider uppercase text-[#0369A1]">
              PORTAL PENGELOLA · FLOORPLAN &amp; CAMERA STUDIO
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight truncate">
              {activeBuilding ? activeBuilding.name : "Pilih Gedung"}{" "}
              <span className="text-[#475569] font-semibold text-base sm:text-lg">
                · {floorSummaries.length} Lantai
              </span>
            </h1>
            <p className="text-xs text-[#475569] mt-0.5 truncate max-w-2xl">{statusNotice}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                floor?.status === "published"
                  ? "bg-[#DCFCE7] text-[#15803D]"
                  : "bg-[#FEF3C7] text-[#92400E]"
              }`}
            >
              {floor?.status === "published" ? "Peta Aktif" : "Verifikasi Admin"}
            </span>
            <button
              type="button"
              onClick={() => setBuildingModalOpen(true)}
              className="min-h-[44px] px-3.5 rounded-[14px] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-[#0369A1]" />
              Gedung
            </button>
          </div>
        </div>

        {/* Responsive Studio Grid: Single View on Mobile, 2-Column Split Studio on >=768px */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] gap-4 items-start">
          {/* Left Column: Camera Studio OR Spatial Draft Editor */}
          <section
            className={`min-w-0 flex flex-col gap-3.5 ${
              activeTab === "map" ? "hidden md:flex" : "flex"
            }`}
          >
            {activeTab === "camera" ? (
              <>
                {/* 3 Camera Modes Selector Pill */}
                <div className="arahin-card p-1.5 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ["corners", "Sudut AR", ScanLine],
                      ["sweep360", "Sapuan 360°", RotateCw],
                      ["board", "Papan Denah", Crop],
                    ] as const
                  ).map(([mode, label, Icon]) => {
                    const selected = cameraMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setCameraMode(mode)}
                        className={`min-h-[44px] px-2 rounded-[14px] text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-colors ${
                          selected
                            ? "bg-[#0369A1] text-white"
                            : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>

                {cameraMode === "corners" && (
                  <CameraCornerScanner
                    apiBase={apiBase}
                    buildingName={activeBuilding?.name ?? "Gedung Baru"}
                    buildingId={selectedBuildingId}
                    activeFloor={floor}
                    floorNumberFallback={nextFloorNumber}
                    onFloorUpdated={handleCameraFloorUpdated}
                    onStatusLog={setStatusNotice}
                  />
                )}
                {cameraMode === "sweep360" && (
                  <CameraSweep360
                    apiBase={apiBase}
                    buildingId={selectedBuildingId}
                    activeFloor={floor}
                    floorNumberFallback={nextFloorNumber}
                    onFloorUpdated={handleCameraFloorUpdated}
                    onStatusLog={setStatusNotice}
                  />
                )}
                {cameraMode === "board" && (
                  <BoardPerspectiveCapture
                    apiBase={apiBase}
                    buildingId={selectedBuildingId}
                    activeFloor={floor}
                    floorNumberFallback={nextFloorNumber}
                    onFloorUpdated={handleCameraFloorUpdated}
                    onStatusLog={setStatusNotice}
                  />
                )}
              </>
            ) : (
              <SpatialDraftEditor
                apiBase={apiBase}
                buildingId={selectedBuildingId}
                floor={floor}
                rooms={rooms}
                nodes={nodes}
                edges={edges}
                setRooms={setRooms}
                setNodes={setNodes}
                setEdges={setEdges}
                onFloorSynced={syncFloorState}
                onRefreshFloors={() => refreshFloors(selectedBuildingId)}
                onStatusLog={setStatusNotice}
              />
            )}
          </section>

          {/* Right Column: Live MapLibre 2D/3D Proof & Shareable Link Card */}
          <section
            className={`min-w-0 md:sticky md:top-[72px] ${
              activeTab === "map" ? "block" : "hidden md:block"
            }`}
          >
            <MapLibreStudioPreview
              building={activeBuilding}
              floor={floor}
              floorSummaries={floorSummaries}
              onSelectFloor={(fid) => setSelectedFloorId(fid)}
            />
          </section>
        </div>
      </main>

      {/* Mobile-Only Thumb-Friendly Bottom Navigation Bar (>=48px tap targets + safe area) */}
      <nav
        aria-label="Navigasi utama studio"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-[#E2E8F0] px-2.5 pt-2 pb-safe grid grid-cols-3 gap-1.5"
      >
        {(
          [
            ["camera", "Kamera", Camera],
            ["editor", "Editor Denah", PenTool],
            ["map", "Peta 2D/3D", MapIcon],
          ] as const
        ).map(([tab, label, Icon]) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              aria-current={active ? "page" : undefined}
              className={`min-h-[48px] rounded-[14px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                active ? "bg-[#E0F2FE] text-[#0369A1]" : "text-[#475569] hover:bg-[#F8FAFC]"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Building, Floor & Server Config Modal (Escape-closable) */}
      {buildingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bld-dialog-title"
          className="fixed inset-0 z-50 bg-[#0F172A]/60 flex items-end sm:items-center justify-center p-3"
          onClick={() => setBuildingModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-[22px] border border-[#E2E8F0] p-5 space-y-4 max-h-[85dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="bld-dialog-title" className="text-base font-bold text-[#0F172A]">
                Kelola Gedung, Lantai &amp; Server API
              </h2>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setBuildingModalOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E2E8F0] inline-flex items-center justify-center text-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="select-bld" className="block text-xs font-semibold text-[#475569]">
                Gedung Aktif
              </label>
              <select
                id="select-bld"
                value={selectedBuildingId}
                onChange={(e) => setSelectedBuildingId(e.target.value)}
                className="min-h-[44px] w-full rounded-[14px] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value="">-- Pilih Gedung --</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.north_bearing_deg}°)
                  </option>
                ))}
              </select>
            </div>

            {floorSummaries.length > 0 && (
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#475569]">Daftar Lantai</span>
                <div className="flex flex-wrap gap-2">
                  {floorSummaries.map((fs) => (
                    <button
                      key={fs.id}
                      type="button"
                      onClick={() => {
                        setSelectedFloorId(fs.id);
                        setBuildingModalOpen(false);
                      }}
                      className={`min-h-[44px] px-3.5 rounded-[14px] text-xs font-semibold border inline-flex items-center gap-1.5 ${
                        selectedFloorId === fs.id
                          ? "bg-[#0369A1] text-white border-[#0369A1]"
                          : "bg-white text-[#0F172A] border-[#CBD5E1]"
                      }`}
                    >
                      <span>{fs.floor_label}</span>
                      {fs.status === "published" && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleCreateBuilding} className="space-y-2.5 pt-3 border-t border-[#E2E8F0]">
              <span className="block text-xs font-semibold text-[#475569]">Tambah Gedung Baru</span>
              <div className="flex gap-2">
                <input
                  placeholder="Nama Gedung (mis. Gedung Labtek)"
                  value={newBldName}
                  onChange={(e) => setNewBldName(e.target.value)}
                  required
                  className="min-h-[44px] flex-1 min-w-0 rounded-[14px] border border-[#CBD5E1] px-3 text-sm"
                />
                <input
                  type="number"
                  placeholder="Utara°"
                  value={newBldBearing}
                  onChange={(e) => setNewBldBearing(e.target.value)}
                  className="min-h-[44px] w-20 rounded-[14px] border border-[#CBD5E1] px-2.5 text-sm font-mono tabular-nums"
                />
              </div>
              <button
                type="submit"
                disabled={creatingBld}
                className="min-h-[44px] w-full rounded-[14px] bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                {creatingBld ? "Menyimpan..." : "Buat Gedung Baru"}
              </button>
            </form>

            <div className="space-y-1.5 pt-3 border-t border-[#E2E8F0]">
              <label htmlFor="api-base-input" className="block text-xs font-semibold text-[#475569]">
                Alamat Server Backend (Kosongkan untuk Rewrite Lokal HTTPS)
              </label>
              <div className="flex gap-2">
                <input
                  id="api-base-input"
                  placeholder="Kosong = same-origin /api/v1/*"
                  value={apiBase}
                  onChange={(e) => setApiBase(e.target.value)}
                  className="min-h-[44px] flex-1 min-w-0 rounded-[14px] border border-[#CBD5E1] px-3 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => void refreshBuildings()}
                  className="min-h-[44px] px-3.5 rounded-[14px] border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A]"
                >
                  Cek
                </button>
              </div>
              <p className="text-[11px] text-[#475569]">{backendLabel}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
