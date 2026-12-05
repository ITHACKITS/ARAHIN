import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { Building, BuildingSchema, FloorDraft, FloorDraftSchema } from "../core/spatial/schemas.js";

const { Pool } = pg;

export interface FloorSummary {
  id: string;
  floor_number: number;
  floor_label: string;
  elevation_m: number;
  status: string;
  has_published_snapshot: boolean;
  updated_at: string;
}

export class SpatialRepository {
  readonly pool: pg.Pool;

  constructor(databaseUrl: string) {
    this.pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }

  async migrate(): Promise<void> {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const sqlPath = path.join(__dirname, "migrate.sql");
    const sql = await fs.readFile(sqlPath, "utf8");
    await this.pool.query(sql);
  }

  async ping(): Promise<boolean> {
    const res = await this.pool.query("SELECT 1 AS ok");
    return res.rowCount === 1;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  async createBuilding(b: Building): Promise<Building> {
    const res = await this.pool.query(
      `INSERT INTO buildings (
        id, slug, name, origin_lng, origin_lat, north_bearing_deg,
        geofence_radius_m, default_wall_height_m, default_door_width_m
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, slug, name, origin_lng, origin_lat, north_bearing_deg,
                geofence_radius_m, default_wall_height_m, default_door_width_m`,
      [
        b.id,
        b.slug,
        b.name,
        b.origin_lng,
        b.origin_lat,
        b.north_bearing_deg,
        b.geofence_radius_m,
        b.default_wall_height_m,
        b.default_door_width_m,
      ],
    );
    return BuildingSchema.parse(res.rows[0]);
  }

  async listBuildings(): Promise<Building[]> {
    const res = await this.pool.query(
      `SELECT id, slug, name, origin_lng, origin_lat, north_bearing_deg,
              geofence_radius_m, default_wall_height_m, default_door_width_m
       FROM buildings ORDER BY created_at DESC`,
    );
    return res.rows.map((r) => BuildingSchema.parse(r));
  }

  async getBuildingById(id: string): Promise<Building | null> {
    const res = await this.pool.query(
      `SELECT id, slug, name, origin_lng, origin_lat, north_bearing_deg,
              geofence_radius_m, default_wall_height_m, default_door_width_m
       FROM buildings WHERE id = $1`,
      [id],
    );
    if (res.rowCount === 0) return null;
    return BuildingSchema.parse(res.rows[0]);
  }

  async getBuildingBySlug(slug: string): Promise<Building | null> {
    const res = await this.pool.query(
      `SELECT id, slug, name, origin_lng, origin_lat, north_bearing_deg,
              geofence_radius_m, default_wall_height_m, default_door_width_m
       FROM buildings WHERE slug = $1`,
      [slug],
    );
    if (res.rowCount === 0) return null;
    return BuildingSchema.parse(res.rows[0]);
  }

  async listFloorSummaries(buildingId: string): Promise<FloorSummary[]> {
    const res = await this.pool.query(
      `SELECT id, floor_number, floor_label, elevation_m, status,
              (published_json IS NOT NULL) AS has_published_snapshot,
              updated_at
       FROM floors WHERE building_id = $1 ORDER BY floor_number ASC`,
      [buildingId],
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      floor_number: Number(r.floor_number),
      floor_label: String(r.floor_label),
      elevation_m: Number(r.elevation_m),
      status: String(r.status),
      has_published_snapshot: Boolean(r.has_published_snapshot),
      updated_at: new Date(r.updated_at).toISOString(),
    }));
  }

  async upsertFloorDraft(floor: FloorDraft, imageFilename: string): Promise<FloorDraft> {
    const res = await this.pool.query(
      `INSERT INTO floors (
        id, building_id, floor_number, floor_label, elevation_m, status, image_filename, draft_json, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, NOW())
      ON CONFLICT (building_id, floor_number) DO UPDATE SET
        floor_label = EXCLUDED.floor_label,
        elevation_m = EXCLUDED.elevation_m,
        status = EXCLUDED.status,
        image_filename = EXCLUDED.image_filename,
        draft_json = EXCLUDED.draft_json,
        updated_at = NOW()
      RETURNING draft_json`,
      [
        floor.id,
        floor.building_id,
        floor.floor_number,
        floor.floor_label,
        floor.elevation_m,
        floor.status,
        imageFilename,
        JSON.stringify(floor),
      ],
    );
    return FloorDraftSchema.parse(res.rows[0].draft_json);
  }

  async saveFloorDraft(floor: FloorDraft, publishSnapshot = false): Promise<FloorDraft> {
    const query = publishSnapshot
      ? `UPDATE floors
         SET floor_label = $2, elevation_m = $3, status = $4,
             draft_json = $5::jsonb, published_json = $5::jsonb, updated_at = NOW()
         WHERE id = $1 AND building_id = $6
         RETURNING draft_json`
      : `UPDATE floors
         SET floor_label = $2, elevation_m = $3, status = $4,
             draft_json = $5::jsonb, updated_at = NOW()
         WHERE id = $1 AND building_id = $6
         RETURNING draft_json`;
    const res = await this.pool.query(query, [
      floor.id,
      floor.floor_label,
      floor.elevation_m,
      floor.status,
      JSON.stringify(floor),
      floor.building_id,
    ]);
    if (res.rowCount === 0) {
      throw new Error(`Floor ${floor.id} not found.`);
    }
    return FloorDraftSchema.parse(res.rows[0].draft_json);
  }

  async getFloorRecord(
    buildingId: string,
    floorId: string,
  ): Promise<{ draft: FloorDraft; imageFilename: string } | null> {
    const res = await this.pool.query(
      `SELECT draft_json, image_filename FROM floors WHERE id = $1 AND building_id = $2`,
      [floorId, buildingId],
    );
    if (res.rowCount === 0) return null;
    return {
      draft: FloorDraftSchema.parse(res.rows[0].draft_json),
      imageFilename: String(res.rows[0].image_filename),
    };
  }

  async getFloorByNumber(buildingId: string, floorNumber: number): Promise<{ id: string } | null> {
    const res = await this.pool.query(
      `SELECT id FROM floors WHERE building_id = $1 AND floor_number = $2`,
      [buildingId, floorNumber],
    );
    if (res.rowCount === 0) return null;
    return { id: String(res.rows[0].id) };
  }

  async getBuildingNodeFloorLookup(buildingId: string): Promise<Map<string, string>> {
    const res = await this.pool.query(`SELECT id, draft_json FROM floors WHERE building_id = $1`, [
      buildingId,
    ]);
    const lookup = new Map<string, string>();
    for (const row of res.rows) {
      const parsed = FloorDraftSchema.safeParse(row.draft_json);
      if (parsed.success) {
        for (const node of parsed.data.navigation_graph.nodes) {
          lookup.set(node.id, parsed.data.id);
        }
      }
    }
    return lookup;
  }

  async listPublishedFloors(buildingId: string): Promise<FloorDraft[]> {
    const res = await this.pool.query(
      `SELECT published_json FROM floors
       WHERE building_id = $1 AND published_json IS NOT NULL
       ORDER BY floor_number ASC`,
      [buildingId],
    );
    return res.rows.map((r) => FloorDraftSchema.parse(r.published_json));
  }
}
