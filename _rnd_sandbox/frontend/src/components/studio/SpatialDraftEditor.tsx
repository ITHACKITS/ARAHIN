"use client";

import {
  AlertTriangle,
  Box,
  CheckCircle2,
  GitCommitHorizontal,
  Move,
  PlusCircle,
  Ruler,
  Save,
  ScanSearch,
  Send,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import React, { useRef, useState } from "react";
import {
  FloorDraft,
  GraphEdge,
  GraphNode,
  NodeKind,
  Point2D,
  RoomCategory,
  RoomDraft,
  apiRequest,
  resolveApiUrl,
} from "../../lib/api-client";

type EditorToolMode = "select_drag" | "calibrate" | "add_node" | "toggle_edge" | "draw_room_box";

const NODE_COLORS: Record<NodeKind, string> = {
  main_entrance: "#0369A1",
  room_door: "#15803D",
  corridor_junction: "#475569",
  elevator: "#D97706",
  stairs_regular: "#7C3AED",
  stairs_emergency: "#15803D",
  emergency_exit: "#B91C1C",
};

interface SpatialDraftEditorProps {
  apiBase: string;
  buildingId: string;
  floor: FloorDraft | null;
  rooms: RoomDraft[];
  nodes: GraphNode[];
  edges: GraphEdge[];
  setRooms: React.Dispatch<React.SetStateAction<RoomDraft[]>>;
  setNodes: React.Dispatch<React.SetStateAction<GraphNode[]>>;
  setEdges: React.Dispatch<React.SetStateAction<GraphEdge[]>>;
  onFloorSynced: (f: FloorDraft) => void;
  onRefreshFloors: () => Promise<void>;
  onStatusLog: (msg: string) => void;
}

export function SpatialDraftEditor({
  apiBase,
  buildingId,
  floor,
  rooms,
  nodes,
  edges,
  setRooms,
  setNodes,
  setEdges,
  onFloorSynced,
  onRefreshFloors,
  onStatusLog,
}: SpatialDraftEditorProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [toolMode, setToolMode] = useState<EditorToolMode>("select_drag");
  const [newNodeKind, setNewNodeKind] = useState<NodeKind>("corridor_junction");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [edgeStartNodeId, setEdgeStartNodeId] = useState<string | null>(null);
  const [boxFirstCorner, setBoxFirstCorner] = useState<Point2D | null>(null);
  const [draggingTarget, setDraggingTarget] = useState<
    | { type: "node"; nodeId: string }
    | { type: "vertex"; roomId: string; vertexIdx: number }
    | null
  >(null);

  const [calPtA, setCalPtA] = useState<Point2D | null>(floor?.calibration?.point_a_px ?? null);
  const [calPtB, setCalPtB] = useState<Point2D | null>(floor?.calibration?.point_b_px ?? null);
  const [calRealDistM, setCalRealDistM] = useState<string>(
    String(floor?.calibration?.real_distance_m ?? 40),
  );
  const [aiProvider, setAiProvider] = useState<string>("gemini");
  const [busy, setBusy] = useState(false);

  const getSvgCoords = (
    e: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>,
  ): Point2D => {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000);
    return [Math.max(0, Math.min(1000, x)), Math.max(0, Math.min(1000, y))];
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!floor) return;
    const pt = getSvgCoords(e);

    if (toolMode === "calibrate") {
      if (!calPtA || (calPtA && calPtB)) {
        setCalPtA(pt);
        setCalPtB(null);
      } else {
        setCalPtB(pt);
      }
      return;
    }

    if (toolMode === "add_node") {
      const id = `${floor.id}_${newNodeKind}_${Date.now().toString(36).slice(-4)}`;
      const added: GraphNode = {
        id,
        floor_id: floor.id,
        kind: newNodeKind,
        room_id: newNodeKind === "room_door" ? selectedRoomId : null,
        label: newNodeKind === "corridor_junction" ? null : newNodeKind,
        px: pt,
        x_m: 0,
        y_m: 0,
        lng: 0,
        lat: 0,
        door_width_m: newNodeKind === "room_door" ? 1.0 : null,
        accessible_wheelchair: !newNodeKind.startsWith("stairs"),
        usable_in_emergency: newNodeKind !== "elevator",
        connected_floor_node_id: null,
        connected_floor_node_ids: [],
        confidence: 1,
      };
      setNodes((prev) => [...prev, added]);
      setSelectedNodeId(id);
      return;
    }

    if (toolMode === "draw_room_box") {
      if (!boxFirstCorner) {
        setBoxFirstCorner(pt);
      } else {
        const [x1, y1] = boxFirstCorner;
        const [x2, y2] = pt;
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);
        if (maxX - minX >= 20 && maxY - minY >= 20) {
          const rid = `rm_${Date.now().toString(36).slice(-4)}`;
          setRooms((prev) => [
            ...prev,
            {
              id: rid,
              code: rid.toUpperCase(),
              name: `Ruang ${prev.length + 1}`,
              category: "classroom",
              aliases: [],
              is_navigable: true,
              polygon_px: [
                [minX, minY],
                [maxX, minY],
                [maxX, maxY],
                [minX, maxY],
              ],
              polygon_local_m: [],
              height_m: 2.8,
              base_height_m: 0,
              confidence: 1,
              needs_human_review: false,
            },
          ]);
          setSelectedRoomId(rid);
        }
        setBoxFirstCorner(null);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingTarget) return;
    const pt = getSvgCoords(e);
    if (draggingTarget.type === "node") {
      setNodes((prev) => prev.map((n) => (n.id === draggingTarget.nodeId ? { ...n, px: pt } : n)));
    } else {
      setRooms((prev) =>
        prev.map((r) => {
          if (r.id !== draggingTarget.roomId) return r;
          return {
            ...r,
            polygon_px: r.polygon_px.map((v, idx) => (idx === draggingTarget.vertexIdx ? pt : v)),
          };
        }),
      );
    }
  };

  const handleNodeTap = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    setSelectedRoomId(null);

    if (toolMode === "toggle_edge") {
      if (!edgeStartNodeId) {
        setEdgeStartNodeId(nodeId);
        onStatusLog(`Pilih simpul kedua untuk menyambung atau memutus koridor dari ${nodeId}.`);
      } else if (edgeStartNodeId !== nodeId) {
        const existing = edges.find(
          (ed) =>
            (ed.from_node_id === edgeStartNodeId && ed.to_node_id === nodeId) ||
            (ed.from_node_id === nodeId && ed.to_node_id === edgeStartNodeId),
        );
        if (existing) {
          setEdges((prev) => prev.filter((ed) => ed.id !== existing.id));
          onStatusLog(`Sisi koridor ${existing.id} diputus.`);
        } else {
          setEdges((prev) => [
            ...prev,
            {
              id: `edg_${Date.now().toString(36).slice(-5)}`,
              from_node_id: edgeStartNodeId,
              to_node_id: nodeId,
              distance_m: 0,
              bidirectional: true,
              is_vertical: false,
              accessible_wheelchair: true,
              usable_in_emergency: true,
            },
          ]);
          onStatusLog(`Simpul ${edgeStartNodeId} tersambung ke ${nodeId}.`);
        }
        setEdgeStartNodeId(null);
      }
    }
  };

  const saveCalibration = async () => {
    if (!floor || !calPtA || !calPtB) {
      onStatusLog("Ketuk 2 titik ujung lorong pada kanvas dalam mode Skala 2 Titik lebih dahulu.");
      return;
    }
    setBusy(true);
    try {
      const data = await apiRequest<{ floor: FloorDraft }>(
        apiBase,
        `/api/v1/buildings/${buildingId}/floors/${floor.id}/calibration`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            point_a_px: calPtA,
            point_b_px: calPtB,
            real_distance_m: Number(calRealDistM),
          }),
        },
      );
      onFloorSynced(data.floor);
      onStatusLog(`Skala tersimpan: ${data.floor.calibration?.meters_per_pixel.toFixed(4)} m/px.`);
    } catch (err) {
      onStatusLog(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const runVisionExtract = async () => {
    if (!floor) return;
    setBusy(true);
    onStatusLog(`Menjalankan ekstraksi Vision AI (${aiProvider})...`);
    try {
      const data = await apiRequest<{
        provider_used: string;
        latency_ms: number;
        floor: FloorDraft;
      }>(apiBase, `/api/v1/buildings/${buildingId}/floors/${floor.id}/extract`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aiProvider === "auto" ? {} : { provider: aiProvider }),
      });
      onFloorSynced(data.floor);
      onStatusLog(
        `Vision AI (${data.provider_used}) mengekstrak ${data.floor.rooms.length} ruang (${data.latency_ms} ms).`,
      );
    } catch (err) {
      onStatusLog(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const saveDraft = async () => {
    if (!floor) return;
    setBusy(true);
    try {
      const data = await apiRequest<{ floor: FloorDraft }>(
        apiBase,
        `/api/v1/buildings/${buildingId}/floors/${floor.id}/draft`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rooms, navigation_graph: { nodes, edges } }),
        },
      );
      onFloorSynced(data.floor);
      await onRefreshFloors();
      onStatusLog(
        data.floor.validation.is_publishable
          ? "Draf tersimpan dan lolos 100 persen validator topologi BFS."
          : `Draf tersimpan dengan ${data.floor.validation.blocking_errors.length} galat topologi yang perlu diperbaiki.`,
      );
    } catch (err) {
      onStatusLog(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const publishFloor = async () => {
    if (!floor) return;
    setBusy(true);
    try {
      await apiRequest(apiBase, `/api/v1/buildings/${buildingId}/floors/${floor.id}/draft`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rooms, navigation_graph: { nodes, edges } }),
      });
      const data = await apiRequest<{ floor: FloorDraft }>(
        apiBase,
        `/api/v1/buildings/${buildingId}/floors/${floor.id}/publish`,
        { method: "POST" },
      );
      onFloorSynced(data.floor);
      await onRefreshFloors();
      onStatusLog(`${data.floor.floor_label} resmi diterbitkan ke bundel peta publik.`);
    } catch (err) {
      onStatusLog(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const quickUploadFile = async (file: File | null) => {
    if (!file || !buildingId) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("floor_number", String(floor?.floor_number ?? 1));
      form.append("floor_label", floor?.floor_label ?? "Lantai 1");
      const data = await apiRequest<{ floor: FloorDraft }>(
        apiBase,
        `/api/v1/buildings/${buildingId}/floors/upload`,
        { method: "POST", body: form },
      );
      onFloorSynced(data.floor);
      await onRefreshFloors();
      setToolMode("calibrate");
      onStatusLog("Denah terunggah ke kanvas 1000x1000. Lakukan kalibrasi 2 titik atau jalankan Vision AI.");
    } catch (err) {
      onStatusLog(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  if (!floor) {
    return (
      <div className="arahin-card p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#0F172A]">Belum ada draf lantai yang dimuat</p>
        <p className="text-xs text-[#475569] max-w-sm mx-auto leading-relaxed">
          Pindai ruangan langsung dari tab Kamera atau unggah berkas gambar denah PNG, JPEG, maupun
          WebP untuk memulai digitasi spasial.
        </p>
        <label className="min-h-[48px] px-5 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
          <Upload className="w-4 h-4" />
          Unggah Denah Lantai
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => void quickUploadFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>
    );
  }

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) ?? null;
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const liftCount = nodes.filter((n) => n.kind === "elevator").length;
  const emergencyStairsCount = nodes.filter(
    (n) => n.kind === "stairs_emergency" || n.kind === "emergency_exit",
  ).length;

  return (
    <div className="flex flex-col gap-3.5 min-w-0">
      {/* Card 1: Digitasi Denah via Vision AI matching docs/assets/ui-hifi/07-portal-denah-dan-analitik.png */}
      <div className="arahin-card p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-[#0F172A]">1. Digitasi Denah &amp; Titik Pintu</h2>
            <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
              Draf {floor.floor_label}: {rooms.length} ruang, {liftCount} lift, dan{" "}
              {emergencyStairsCount} jalur darurat terpetakan.
            </p>
          </div>
          <span
            className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-bold ${
              floor.status === "published"
                ? "bg-[#DCFCE7] text-[#15803D]"
                : "bg-[#FEF3C7] text-[#92400E]"
            }`}
          >
            {floor.status === "published" ? "Terverifikasi" : "Verifikasi Admin"}
          </span>
        </div>

        {/* Upload & Extract Row matching 07-portal-denah-dan-analitik.png */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="min-h-[46px] px-3.5 rounded-[14px] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4 text-[#0369A1]" />
            Unggah Denah Baru
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => void quickUploadFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <div className="flex gap-2">
            <select
              aria-label="Penyedia Vision AI"
              value={aiProvider}
              onChange={(e) => setAiProvider(e.target.value)}
              className="min-h-[46px] rounded-[14px] border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#0F172A]"
            >
              <option value="gemini">Gemini</option>
              <option value="qwen">Qwen-VL</option>
              <option value="auto">Auto</option>
            </select>
            <button
              type="button"
              disabled={busy}
              onClick={runVisionExtract}
              className="min-h-[46px] flex-1 px-3 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <ScanSearch className="w-4 h-4" />
              {busy ? "Memproses..." : "Ekstrak Vision AI"}
            </button>
          </div>
        </div>

        {/* Canvas Tools Segmented Chips */}
        <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap gap-1.5">
          {(
            [
              ["select_drag", "Geser Titik", Move],
              ["calibrate", "Skala 2 Titik", Ruler],
              ["add_node", "+ Simpul", PlusCircle],
              ["toggle_edge", "Koridor", GitCommitHorizontal],
              ["draw_room_box", "+ Ruang", Box],
            ] as const
          ).map(([mode, label, Icon]) => {
            const active = toolMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setToolMode(mode);
                  setEdgeStartNodeId(null);
                  setBoxFirstCorner(null);
                }}
                className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                  active
                    ? "bg-[#0369A1] text-white border-[#0369A1]"
                    : "bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {toolMode === "calibrate" && (
          <div className="rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] p-2.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-[#0369A1] tabular-nums">
              A:{calPtA ? `${calPtA[0]},${calPtA[1]}` : "-"} · B:
              {calPtB ? `${calPtB[0]},${calPtB[1]}` : "-"}
            </span>
            <input
              type="number"
              step="0.1"
              value={calRealDistM}
              onChange={(e) => setCalRealDistM(e.target.value)}
              aria-label="Jarak nyata dalam meter"
              className="min-h-[44px] w-20 rounded-xl border border-[#BAE6FD] bg-white px-2.5 text-sm font-mono tabular-nums"
            />
            <span className="text-xs font-medium text-[#475569]">meter</span>
            <button
              type="button"
              disabled={busy || !calPtA || !calPtB}
              onClick={saveCalibration}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#0369A1] text-white text-xs font-semibold disabled:opacity-45 ml-auto"
            >
              Simpan Skala
            </button>
          </div>
        )}

        {toolMode === "add_node" && (
          <div className="flex items-center gap-2">
            <label htmlFor="editor-node-kind" className="text-xs font-semibold text-[#475569]">
              Jenis Simpul:
            </label>
            <select
              id="editor-node-kind"
              value={newNodeKind}
              onChange={(e) => setNewNodeKind(e.target.value as NodeKind)}
              className="min-h-[44px] flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs text-[#0F172A]"
            >
              <option value="corridor_junction">Simpang Koridor</option>
              <option value="room_door">Pintu Ruangan</option>
              <option value="main_entrance">Pintu Utama</option>
              <option value="elevator">Lift</option>
              <option value="stairs_regular">Tangga Reguler</option>
              <option value="stairs_emergency">Tangga Darurat</option>
              <option value="emergency_exit">Pintu Keluar Darurat</option>
            </select>
          </div>
        )}
      </div>

      {/* Interactive 1000x1000 Canvas Card */}
      <div className="arahin-card p-2 overflow-hidden">
        <div className="relative w-full aspect-square bg-[#F8FAFC] rounded-[14px] overflow-hidden border border-[#E2E8F0]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveApiUrl(apiBase, floor.canvas.image_url)}
            alt={`Kanvas denah ${floor.floor_label}`}
            className="w-full h-full object-contain block select-none pointer-events-none"
          />
          <svg
            ref={svgRef}
            viewBox="0 0 1000 1000"
            onClick={handleCanvasClick}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingTarget(null)}
            onPointerCancel={() => setDraggingTarget(null)}
            className={`absolute inset-0 w-full h-full touch-none ${
              toolMode === "select_drag" ? "cursor-default" : "cursor-crosshair"
            }`}
          >
            {rooms.map((r) => {
              const pts = r.polygon_px.map((p) => `${p[0]},${p[1]}`).join(" ");
              const isUnreachable = floor.validation.unreachable_room_ids.includes(r.id);
              const isSel = selectedRoomId === r.id;
              return (
                <g key={r.id}>
                  <polygon
                    points={pts}
                    fill={
                      isUnreachable
                        ? "rgba(185,28,28,0.22)"
                        : r.needs_human_review
                          ? "rgba(217,119,6,0.20)"
                          : "rgba(2,132,199,0.16)"
                    }
                    stroke={isSel ? "#0369A1" : isUnreachable ? "#B91C1C" : "#334155"}
                    strokeWidth={isSel ? 5 : 2.5}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setSelectedRoomId(r.id);
                      setSelectedNodeId(null);
                    }}
                  />
                  {r.polygon_px.map((v, vIdx) => (
                    <rect
                      key={`${r.id}_${vIdx}`}
                      x={v[0] - 9}
                      y={v[1] - 9}
                      width={18}
                      height={18}
                      rx={4}
                      fill="#FFFFFF"
                      stroke={isSel ? "#0369A1" : "#334155"}
                      strokeWidth={3}
                      onPointerDown={(ev) => {
                        if (toolMode === "select_drag") {
                          ev.stopPropagation();
                          ev.currentTarget.setPointerCapture(ev.pointerId);
                          setSelectedRoomId(r.id);
                          setDraggingTarget({ type: "vertex", roomId: r.id, vertexIdx: vIdx });
                        }
                      }}
                    />
                  ))}
                </g>
              );
            })}

            {edges.map((ed) => {
              const u = nodes.find((n) => n.id === ed.from_node_id);
              const v = nodes.find((n) => n.id === ed.to_node_id);
              if (!u || !v) return null;
              return (
                <line
                  key={ed.id}
                  x1={u.px[0]}
                  y1={u.px[1]}
                  x2={v.px[0]}
                  y2={v.px[1]}
                  stroke={ed.usable_in_emergency ? "#0284C7" : "#D97706"}
                  strokeWidth={5}
                  strokeDasharray={ed.usable_in_emergency ? undefined : "10 6"}
                />
              );
            })}

            {nodes.map((n) => {
              const isIso = floor.validation.isolated_node_ids.includes(n.id);
              const isSel = selectedNodeId === n.id || edgeStartNodeId === n.id;
              return (
                <circle
                  key={n.id}
                  cx={n.px[0]}
                  cy={n.px[1]}
                  r={isSel ? 15 : 11}
                  fill={isIso ? "#B91C1C" : NODE_COLORS[n.kind]}
                  stroke="#FFFFFF"
                  strokeWidth={3}
                  onPointerDown={(ev) => {
                    if (toolMode === "select_drag") {
                      ev.stopPropagation();
                      ev.currentTarget.setPointerCapture(ev.pointerId);
                      setSelectedNodeId(n.id);
                      setSelectedRoomId(null);
                      setDraggingTarget({ type: "node", nodeId: n.id });
                    }
                  }}
                  onClick={(ev) => handleNodeTap(ev, n.id)}
                />
              );
            })}

            {calPtA && <circle cx={calPtA[0]} cy={calPtA[1]} r={11} fill="#DB2777" stroke="#FFF" strokeWidth={3} />}
            {calPtB && <circle cx={calPtB[0]} cy={calPtB[1]} r={11} fill="#DB2777" stroke="#FFF" strokeWidth={3} />}
            {calPtA && calPtB && (
              <line
                x1={calPtA[0]}
                y1={calPtA[1]}
                x2={calPtB[0]}
                y2={calPtB[1]}
                stroke="#DB2777"
                strokeWidth={4}
                strokeDasharray="10 6"
              />
            )}
          </svg>
        </div>
      </div>

      {/* Selected Room / Node Inspector */}
      {selectedRoom && (
        <div className="arahin-card-tint p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0369A1]">Sunting Ruangan: {selectedRoom.id}</span>
            <button
              type="button"
              onClick={() => {
                setRooms((prev) => prev.filter((r) => r.id !== selectedRoom.id));
                setSelectedRoomId(null);
              }}
              className="min-h-[44px] px-2.5 text-xs font-semibold text-[#B91C1C] inline-flex items-center gap-1"
            >
              <Trash2 className="w-4 h-4" />
              Hapus
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              placeholder="Kode (R-402)"
              value={selectedRoom.code ?? ""}
              onChange={(e) =>
                setRooms((prev) =>
                  prev.map((r) => (r.id === selectedRoom.id ? { ...r, code: e.target.value || null } : r)),
                )
              }
              className="min-h-[44px] rounded-[14px] border border-[#BAE6FD] bg-white px-3 text-sm"
            />
            <input
              placeholder="Nama Ruangan"
              value={selectedRoom.name ?? ""}
              onChange={(e) =>
                setRooms((prev) =>
                  prev.map((r) =>
                    r.id === selectedRoom.id
                      ? { ...r, name: e.target.value || null, needs_human_review: false }
                      : r,
                  ),
                )
              }
              className="min-h-[44px] rounded-[14px] border border-[#BAE6FD] bg-white px-3 text-sm"
            />
            <select
              value={selectedRoom.category}
              onChange={(e) =>
                setRooms((prev) =>
                  prev.map((r) =>
                    r.id === selectedRoom.id
                      ? { ...r, category: e.target.value as RoomCategory }
                      : r,
                  ),
                )
              }
              className="min-h-[44px] rounded-[14px] border border-[#BAE6FD] bg-white px-3 text-sm"
            >
              <option value="classroom">Ruang Kelas</option>
              <option value="office">Kantor / Dosen</option>
              <option value="retail">Gerai / Toko</option>
              <option value="medical">Poli / Medis</option>
              <option value="restroom">Toilet</option>
              <option value="prayer_room">Mushola</option>
              <option value="lobby">Lobi</option>
              <option value="utility">Utilitas</option>
              <option value="unknown">Lainnya</option>
            </select>
          </div>
        </div>
      )}

      {selectedNode && (
        <div className="arahin-card-tint p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0369A1]">Sunting Simpul: {selectedNode.id}</span>
            <button
              type="button"
              onClick={() => {
                setEdges((prev) =>
                  prev.filter(
                    (ed) => ed.from_node_id !== selectedNode.id && ed.to_node_id !== selectedNode.id,
                  ),
                );
                setNodes((prev) => prev.filter((n) => n.id !== selectedNode.id));
                setSelectedNodeId(null);
              }}
              className="min-h-[44px] px-2.5 text-xs font-semibold text-[#B91C1C] inline-flex items-center gap-1"
            >
              <Trash2 className="w-4 h-4" />
              Hapus
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={selectedNode.kind}
              onChange={(e) =>
                setNodes((prev) =>
                  prev.map((n) => (n.id === selectedNode.id ? { ...n, kind: e.target.value as NodeKind } : n)),
                )
              }
              className="min-h-[44px] rounded-[14px] border border-[#BAE6FD] bg-white px-3 text-sm"
            >
              <option value="room_door">Pintu Ruang</option>
              <option value="corridor_junction">Simpang Koridor</option>
              <option value="main_entrance">Pintu Utama</option>
              <option value="elevator">Lift</option>
              <option value="stairs_regular">Tangga Reguler</option>
              <option value="stairs_emergency">Tangga Darurat</option>
              <option value="emergency_exit">Pintu Keluar Darurat</option>
            </select>
            <input
              placeholder="Label Simpul"
              value={selectedNode.label ?? ""}
              onChange={(e) =>
                setNodes((prev) =>
                  prev.map((n) => (n.id === selectedNode.id ? { ...n, label: e.target.value || null } : n)),
                )
              }
              className="min-h-[44px] rounded-[14px] border border-[#BAE6FD] bg-white px-3 text-sm"
            />
            {selectedNode.kind === "room_door" && (
              <select
                value={selectedNode.room_id ?? ""}
                onChange={(e) =>
                  setNodes((prev) =>
                    prev.map((n) => (n.id === selectedNode.id ? { ...n, room_id: e.target.value || null } : n)),
                  )
                }
                className="min-h-[44px] rounded-[14px] border border-[#BAE6FD] bg-white px-3 text-sm"
              >
                <option value="">-- Ikat ke Ruangan --</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name ?? r.code ?? r.id}
                  </option>
                ))}
              </select>
            )}
            <input
              placeholder="Tautan Lantai Lain (connected_floor_node_id)"
              value={selectedNode.connected_floor_node_id ?? ""}
              onChange={(e) =>
                setNodes((prev) =>
                  prev.map((n) =>
                    n.id === selectedNode.id
                      ? {
                          ...n,
                          connected_floor_node_id: e.target.value || null,
                          connected_floor_node_ids: e.target.value ? [e.target.value] : [],
                        }
                      : n,
                  ),
                )
              }
              className="min-h-[44px] rounded-[14px] border border-[#BAE6FD] bg-white px-3 text-xs font-mono"
            />
          </div>
        </div>
      )}

      {/* BFS Topology Validation & Publish Card */}
      <div className="arahin-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {floor.validation.is_publishable ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold bg-[#DCFCE7] text-[#15803D]">
                <CheckCircle2 className="w-4 h-4" />
                Topologi BFS Valid
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold bg-[#FEF2F2] text-[#B91C1C]">
                <XCircle className="w-4 h-4" />
                {floor.validation.blocking_errors.length} Galat Pemblokir
              </span>
            )}
            {floor.validation.review_warnings.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold bg-[#FEF3C7] text-[#92400E]">
                <AlertTriangle className="w-3.5 h-3.5" />
                {floor.validation.review_warnings.length} Peringatan
              </span>
            )}
          </div>
          <span className="text-xs font-mono font-semibold text-[#475569] tabular-nums">
            {rooms.length} ruang · {nodes.length} simpul · {edges.length} sisi
          </span>
        </div>

        {floor.validation.blocking_errors.length > 0 && (
          <ul className="space-y-1 rounded-2xl bg-[#FEF2F2] border border-[#FCA5A5] p-3 text-xs text-[#B91C1C]">
            {floor.validation.blocking_errors.map((err, idx) => (
              <li key={idx}>
                <strong className="font-mono">{err.code}:</strong> {err.message}
              </li>
            ))}
          </ul>
        )}

        {floor.validation.review_warnings.length > 0 && (
          <ul className="space-y-1 rounded-2xl bg-[#FEFCE8] border border-[#FDE68A] p-3 text-xs text-[#92400E]">
            {floor.validation.review_warnings.map((w, idx) => (
              <li key={idx}>
                <strong className="font-mono">{w.code}:</strong> {w.message}
              </li>
            ))}
          </ul>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={saveDraft}
            className="min-h-[48px] px-3 rounded-[14px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4 text-[#0369A1]" />
            Simpan &amp; Validasi
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={publishFloor}
            className="min-h-[48px] px-3 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            Terbitkan Lantai
          </button>
        </div>
      </div>
    </div>
  );
}
