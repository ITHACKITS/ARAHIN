CREATE TABLE IF NOT EXISTS buildings (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  origin_lng DOUBLE PRECISION NOT NULL DEFAULT 107.6107,
  origin_lat DOUBLE PRECISION NOT NULL DEFAULT -6.8915,
  north_bearing_deg DOUBLE PRECISION NOT NULL DEFAULT 0,
  geofence_radius_m DOUBLE PRECISION NOT NULL DEFAULT 75,
  default_wall_height_m DOUBLE PRECISION NOT NULL DEFAULT 2.8,
  default_door_width_m DOUBLE PRECISION NOT NULL DEFAULT 1.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS floors (
  id TEXT PRIMARY KEY,
  building_id TEXT NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  floor_number INTEGER NOT NULL,
  floor_label TEXT NOT NULL,
  elevation_m DOUBLE PRECISION NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  image_filename TEXT NOT NULL,
  draft_json JSONB NOT NULL,
  published_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (building_id, floor_number)
);

CREATE INDEX IF NOT EXISTS idx_floors_building_id ON floors(building_id);
CREATE INDEX IF NOT EXISTS idx_floors_status ON floors(status);
