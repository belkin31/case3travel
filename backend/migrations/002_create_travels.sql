CREATE TABLE IF NOT EXISTS travels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  location_name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  cost REAL NOT NULL DEFAULT 0,
  mobility_rating INTEGER NOT NULL CHECK (mobility_rating BETWEEN 1 AND 5),
  safety_rating INTEGER NOT NULL CHECK (safety_rating BETWEEN 1 AND 5),
  population_rating INTEGER NOT NULL CHECK (population_rating BETWEEN 1 AND 5),
  vegetation_rating INTEGER NOT NULL CHECK (vegetation_rating BETWEEN 1 AND 5),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS travel_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  travel_id INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (travel_id) REFERENCES travels(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cultural_heritage_sites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  travel_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (travel_id) REFERENCES travels(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS places_to_visit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  travel_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  visited INTEGER NOT NULL DEFAULT 0 CHECK (visited IN (0, 1)),
  FOREIGN KEY (travel_id) REFERENCES travels(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_travels_user_id ON travels(user_id);
CREATE INDEX IF NOT EXISTS idx_travel_images_travel_id ON travel_images(travel_id);
CREATE INDEX IF NOT EXISTS idx_cultural_heritage_travel_id ON cultural_heritage_sites(travel_id);
CREATE INDEX IF NOT EXISTS idx_places_to_visit_travel_id ON places_to_visit(travel_id);
