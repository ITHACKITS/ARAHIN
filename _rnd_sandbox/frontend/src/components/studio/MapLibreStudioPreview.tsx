"use client";

import { Check, Compass, Copy, Layers, Route } from "lucide-react";
import maplibregl from "maplibre-gl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Building, FloorDraft, FloorSummary, NodeKind } from "../../lib/api-client";

const NODE_COLORS: Record<NodeKind, string> = {
  main_entrance: "#0369A1",
  room_door: "#15803D",
  corridor_junction: "#0284C7",
  elevator: "#D97706",
  stairs_regular: "#7C3AED",
  stairs_emergency: "#15803D",
  emergency_exit: "#B91C1C",
};

interface MapLibreStudioPreviewProps {
  building: Building | null;
  floor: FloorDraft | null;
  floorSummaries: FloorSummary[];
  onSelectFloor: (floorId: string) => void;
}

export function MapLibreStudioPreview({
  building,
  floor,
  floorSummaries,
  onSelectFloor,
}: MapLibreStudioPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [viewMode, setViewMode] = useState<"2d" | "3d">("3d");
  const [showGraph, setShowGraph] = useState<boolean>(true);
  const [webglFallback, setWebglFallback] = useState<boolean>(false);
  const [selectedRoomIdForLink, setSelectedRoomIdForLink] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const navigableRooms = useMemo(
    () => (floor?.rooms ?? []).filter((r) => r.is_navigable),
    [floor],
  );

  const activeShareRoom = useMemo(() => {
    if (navigableRooms.length === 0) return null;
    return navigableRooms.find((r) => r.id === selectedRoomIdForLink) ?? navigableRooms[0];
  }, [navigableRooms, selectedRoomIdForLink]);

  const roomSlug = activeShareRoom
    ? (activeShareRoom.code ?? activeShareRoom.id).toLowerCase().replace(/[^a-z0-9-]+/g, "-")
    : "";
  const shareableUrl =
    building && activeShareRoom ? `arahin.app/${building.slug}/${roomSlug}` : null;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    try {
      const map = new maplibregl.Map({
        container: containerRef.current,
        style: {
          version: 8,
          sources: {},
          layers: [
            {
              id: "arahin-bg",
              type: "background",
              paint: { "background-color": "#F8FAFC" },
            },
          ],
        },
        center: [building?.origin_lng ?? 107.6107, building?.origin_lat ?? -6.8915],
        zoom: 19.3,
        pitch: 50,
        bearing: -22,
        attributionControl: false,
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
      mapRef.current = map;

      return () => {
        map.remove();
        mapRef.current = null;
      };
    } catch {
      setWebglFallback(true);
    }
  }, [building?.origin_lat, building?.origin_lng]);

  const syncMapSources = useCallback(() => {
    const map = mapRef.current;
    if (!map || !floor || !building) return;
    if (!map.isStyleLoaded()) {
      map.once("load", () => syncMapSources());
      return;
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const polyData = floor.geojson;
    const nodeMap = new Map(floor.navigation_graph.nodes.map((n) => [n.id, n]));
    const isoSet = new Set(floor.validation.isolated_node_ids);

    const graphFeatures: Array<Record<string, unknown>> = [];
    if (showGraph) {
      for (const e of floor.navigation_graph.edges) {
        const u = nodeMap.get(e.from_node_id);
        const v = nodeMap.get(e.to_node_id);
        if (u && v && (u.lng !== 0 || u.lat !== 0)) {
          graphFeatures.push({
            type: "Feature",
            properties: { usable_in_emergency: e.usable_in_emergency },
            geometry: {
              type: "LineString",
              coordinates: [
                [u.lng, u.lat],
                [v.lng, v.lat],
              ],
            },
          });
        }
      }
      for (const n of floor.navigation_graph.nodes) {
        if (n.lng !== 0 || n.lat !== 0) {
          graphFeatures.push({
            type: "Feature",
            properties: { color: isoSet.has(n.id) ? "#B91C1C" : NODE_COLORS[n.kind] },
            geometry: { type: "Point", coordinates: [n.lng, n.lat] },
          });
        }
      }
    }

    const graphFc = { type: "FeatureCollection" as const, features: graphFeatures };
    const srcFloor = map.getSource("arahin-floor") as maplibregl.GeoJSONSource | undefined;

    if (srcFloor) {
      srcFloor.setData(polyData as never);
    } else {
      map.addSource("arahin-floor", { type: "geojson", data: polyData as never });
      // Semantic room floor tint matching docs/assets/ui-hifi/03-peta-rute-spasial.png
      map.addLayer({
        id: "arahin-room-floors",
        type: "fill",
        source: "arahin-floor",
        filter: ["==", ["get", "feature_kind"], "room_floor"],
        paint: {
          "fill-color": [
            "match",
            ["get", "category"],
            "classroom",
            "#E0F2FE",
            "lobby",
            "#E0F2FE",
            "prayer_room",
            "#DCFCE7",
            "medical",
            "#FEF2F2",
            "retail",
            "#FEF3C7",
            "#F1F5F9",
          ],
          "fill-opacity": 0.9,
        },
      });
      // Door openings marked in crisp green matching 03-peta-rute-spasial.png
      map.addLayer({
        id: "arahin-door-openings",
        type: "fill-extrusion",
        source: "arahin-floor",
        filter: ["==", ["get", "feature_kind"], "door_opening"],
        paint: {
          "fill-extrusion-color": "#15803D",
          "fill-extrusion-base": ["get", "base_height"],
          "fill-extrusion-height": ["get", "height"],
          "fill-extrusion-opacity": 0.96,
        },
      });
      // 3D simple walls styled in clean slate-blue matching 03-peta-rute-spasial.png
      map.addLayer({
        id: "arahin-walls-3d",
        type: "fill-extrusion",
        source: "arahin-floor",
        filter: ["==", ["get", "feature_kind"], "wall_segment"],
        paint: {
          "fill-extrusion-color": [
            "match",
            ["get", "room_id"],
            activeShareRoom?.id ?? "__none__",
            "#0284C7",
            "#94A3B8",
          ],
          "fill-extrusion-base": ["get", "base_height"],
          "fill-extrusion-height": ["get", "height"],
          "fill-extrusion-opacity": 0.88,
        },
      });
    }

    const srcGraph = map.getSource("arahin-graph") as maplibregl.GeoJSONSource | undefined;
    if (srcGraph) {
      srcGraph.setData(graphFc as never);
    } else {
      map.addSource("arahin-graph", { type: "geojson", data: graphFc as never });
      map.addLayer({
        id: "arahin-edges",
        type: "line",
        source: "arahin-graph",
        filter: ["==", ["geometry-type"], "LineString"],
        paint: {
          "line-color": [
            "case",
            ["==", ["get", "usable_in_emergency"], false],
            "#D97706",
            "#0369A1",
          ],
          "line-width": 4.5,
          "line-dasharray": [2.2, 1.4],
        },
      });
      map.addLayer({
        id: "arahin-nodes",
        type: "circle",
        source: "arahin-graph",
        filter: ["==", ["geometry-type"], "Point"],
        paint: {
          "circle-radius": 6,
          "circle-color": ["get", "color"],
          "circle-stroke-color": "#FFFFFF",
          "circle-stroke-width": 2.5,
        },
      });
    }

    for (const feat of polyData.features) {
      if (feat.properties.feature_kind !== "room_floor") continue;
      const ring = feat.geometry.coordinates[0];
      if (!ring || ring.length < 4) continue;
      let sumLng = 0;
      let sumLat = 0;
      const count = ring.length - 1;
      for (let i = 0; i < count; i++) {
        sumLng += ring[i][0];
        sumLat += ring[i][1];
      }
      const isHighlighted = feat.properties.room_id === activeShareRoom?.id;
      const el = document.createElement("div");
      el.className = isHighlighted
        ? "px-2.5 py-0.5 rounded-lg bg-[#0369A1] text-white text-[11px] font-bold shadow-xs pointer-events-none whitespace-nowrap"
        : "px-2 py-0.5 rounded-lg bg-white/95 border border-[#CBD5E1] text-[11px] font-semibold text-[#0F172A] pointer-events-none whitespace-nowrap";
      el.textContent = String(feat.properties.label ?? feat.id);
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([sumLng / count, sumLat / count])
        .addTo(map);
      markersRef.current.push(marker);
    }

    const defaultZoom = typeof window !== "undefined" && window.innerWidth < 500 ? 18.25 : 19.2;
    map.jumpTo({
      center: [building.origin_lng, building.origin_lat],
      zoom: defaultZoom,
    });
  }, [floor, building, showGraph, activeShareRoom?.id]);

  useEffect(() => {
    syncMapSources();
  }, [syncMapSources]);

  // Update highlighted wall color smoothly when user picks another room in the quick link selector
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded() || !map.getLayer("arahin-walls-3d")) return;
    map.setPaintProperty("arahin-walls-3d", "fill-extrusion-color", [
      "match",
      ["get", "room_id"],
      activeShareRoom?.id ?? "__none__",
      "#0284C7",
      "#94A3B8",
    ]);
  }, [activeShareRoom?.id]);

  useEffect(() => {
    const id = setTimeout(() => mapRef.current?.resize(), 120);
    return () => clearTimeout(id);
  }, [floor?.id]);

  const setPitchMode = (mode: "2d" | "3d") => {
    setViewMode(mode);
    if (!mapRef.current) return;
    if (mode === "2d") {
      mapRef.current.easeTo({ pitch: 0, bearing: building?.north_bearing_deg ?? 0, duration: 350 });
    } else {
      mapRef.current.easeTo({ pitch: 50, bearing: -22, duration: 450 });
    }
  };

  const handleCopyShareLink = async () => {
    if (!shareableUrl) return;
    try {
      await navigator.clipboard.writeText(`https://${shareableUrl}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5 min-w-0">
      {/* Main 2D/3D Map Card inspired directly by docs/assets/ui-hifi/03-peta-rute-spasial.png */}
      <div className="arahin-card p-4 flex flex-col gap-3.5 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-[#0F172A] truncate">
              {floor ? `${floor.floor_label} · Dinding & Pintu 3D` : "Pratinjau Peta Spasial 2D/3D"}
            </h2>
            <p className="text-xs text-[#475569] truncate">
              {building
                ? `${building.name} · Dinding dan Pintu Sederhana`
                : "Pilih gedung untuk merender peta"}
            </p>
          </div>

          {/* 2D / 3D Pill matching 03-peta-rute-spasial.png */}
          <div
            role="group"
            aria-label="Mode tampilan peta"
            className="inline-flex rounded-xl bg-[#F1F5F9] p-1 border border-[#E2E8F0] shrink-0"
          >
            <button
              type="button"
              onClick={() => setPitchMode("2d")}
              className={`min-h-[40px] min-w-[44px] px-3 rounded-lg text-xs font-bold transition-colors ${
                viewMode === "2d" ? "bg-white text-[#0369A1] shadow-xs" : "text-[#475569]"
              }`}
            >
              2D
            </button>
            <button
              type="button"
              onClick={() => setPitchMode("3d")}
              className={`min-h-[40px] min-w-[44px] px-3 rounded-lg text-xs font-bold transition-colors ${
                viewMode === "3d" ? "bg-white text-[#0369A1] shadow-xs" : "text-[#475569]"
              }`}
            >
              3D
            </button>
          </div>
        </div>

        {/* Floor Pills matching 03-peta-rute-spasial.png (L1, L2, L4...) */}
        {floorSummaries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {floorSummaries.map((fs) => {
              const active = floor?.id === fs.id;
              return (
                <button
                  key={fs.id}
                  type="button"
                  onClick={() => onSelectFloor(fs.id)}
                  className={`min-h-[44px] min-w-[52px] px-3.5 rounded-[14px] text-xs font-bold border transition-colors ${
                    active
                      ? "bg-[#0369A1] text-white border-[#0369A1]"
                      : "bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F8FAFC]"
                  }`}
                >
                  L{fs.floor_number}
                </button>
              );
            })}
          </div>
        )}

        {/* MapLibre WebGL Canvas */}
        <div className="relative w-full h-[360px] sm:h-[400px] rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
          {webglFallback ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-2">
              <Layers className="w-8 h-8 text-[#475569]" />
              <p className="text-sm font-semibold text-[#0F172A]">WebGL tidak tersedia</p>
              <p className="text-xs text-[#475569]">
                Data GeoJSON tetap valid dan dapat diedit melalui tab Editor Denah.
              </p>
            </div>
          ) : (
            <div ref={containerRef} className="w-full h-full" />
          )}

          {/* Legend Pill matching 03-peta-rute-spasial.png */}
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
            <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 bg-white/95 border border-[#E2E8F0] rounded-xl px-3 py-1.5 text-[11px] font-semibold text-[#0F172A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
                Hijau: Bukaan Pintu
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0369A1]" />
                Biru: Jalur Rute A*
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
                Kuning: Lift
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Map Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowGraph((v) => !v)}
            className={`min-h-[44px] px-3.5 rounded-[14px] text-xs font-semibold border inline-flex items-center gap-1.5 ${
              showGraph
                ? "bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]"
                : "bg-white text-[#475569] border-[#CBD5E1]"
            }`}
          >
            <Route className="w-4 h-4" />
            {showGraph ? "Graf A* Aktif" : "Graf A* Tersembunyi"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!mapRef.current || !building) return;
              const targetZoom = window.innerWidth < 500 ? 18.25 : 19.2;
              mapRef.current.easeTo({
                center: [building.origin_lng, building.origin_lat],
                zoom: targetZoom,
                pitch: viewMode === "3d" ? 50 : 0,
                bearing: viewMode === "3d" ? -22 : building.north_bearing_deg,
                duration: 400,
              });
            }}
            className="min-h-[44px] px-3.5 rounded-[14px] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5"
          >
            <Compass className="w-4 h-4 text-[#0369A1]" />
            Pusatkan Peta
          </button>
        </div>
      </div>

      {/* Instant Room Link Card styled directly from card #2 of docs/assets/ui-hifi/07-portal-denah-dan-analitik.png */}
      {shareableUrl && activeShareRoom && (
        <div className="arahin-card-tint p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0F172A]">Tautan Instan Ruang Spesifik</h3>
            <select
              aria-label="Pilih ruang untuk disorot dan disalin tautannya"
              value={activeShareRoom.id}
              onChange={(e) => setSelectedRoomIdForLink(e.target.value)}
              className="min-h-[40px] max-w-[175px] rounded-xl border border-[#BAE6FD] bg-white px-2.5 text-xs font-semibold text-[#0369A1]"
            >
              {navigableRooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code ? `${r.code} · ` : ""}
                  {r.name ?? r.id}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-[14px] bg-white border border-[#BAE6FD] px-3.5 py-2.5 font-mono text-xs font-semibold text-[#0369A1] truncate">
            {shareableUrl}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="min-h-[44px] px-3.5 rounded-[14px] bg-[#0369A1] hover:bg-[#075985] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedLink ? "Tautan Tersalin" : "Salin Tautan"}
            </button>
            <div className="min-h-[44px] px-3 rounded-[14px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#475569] inline-flex items-center justify-center">
              {floor?.status === "published" ? "Siap Dibagikan" : "Terbitkan Dulu"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
