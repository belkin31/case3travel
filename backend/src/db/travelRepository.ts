import type Database from 'better-sqlite3';
import { getDatabase } from './migrate.js';
import type {
  Travel,
  TravelImage,
  CulturalHeritageSite,
  PlaceToVisit,
  TravelWithDetails,
  CreateTravelBody,
  UpdateTravelBody,
  UserPublic,
} from '../types/index.js';

export function toUserPublic(row: { id: number; username: string; email: string; created_at: string }): UserPublic {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    created_at: row.created_at,
  };
}

export function getTravelImages(travelId: number): TravelImage[] {
  const db = getDatabase();
  try {
    return db
      .prepare('SELECT * FROM travel_images WHERE travel_id = ? ORDER BY id')
      .all(travelId) as TravelImage[];
  } finally {
    db.close();
  }
}

export function getCulturalHeritageSites(travelId: number): CulturalHeritageSite[] {
  const db = getDatabase();
  try {
    return db
      .prepare('SELECT * FROM cultural_heritage_sites WHERE travel_id = ? ORDER BY id')
      .all(travelId) as CulturalHeritageSite[];
  } finally {
    db.close();
  }
}

export function getPlacesToVisit(travelId: number): PlaceToVisit[] {
  const db = getDatabase();
  try {
    return db
      .prepare('SELECT * FROM places_to_visit WHERE travel_id = ? ORDER BY id')
      .all(travelId) as PlaceToVisit[];
  } finally {
    db.close();
  }
}

export function enrichTravel(travel: Travel & { username: string }): TravelWithDetails {
  return {
    ...travel,
    images: getTravelImages(travel.id),
    cultural_heritage_sites: getCulturalHeritageSites(travel.id),
    places_to_visit: getPlacesToVisit(travel.id),
  };
}

export function listAllTravels(): TravelWithDetails[] {
  const db = getDatabase();
  try {
    const travels = db
      .prepare(
        `SELECT t.*, u.username
         FROM travels t
         JOIN users u ON u.id = t.user_id
         ORDER BY t.created_at DESC`
      )
      .all() as Array<Travel & { username: string }>;

    return travels.map(enrichTravel);
  } finally {
    db.close();
  }
}

export function listTravelsByUser(userId: number): TravelWithDetails[] {
  const db = getDatabase();
  try {
    const travels = db
      .prepare(
        `SELECT t.*, u.username
         FROM travels t
         JOIN users u ON u.id = t.user_id
         WHERE t.user_id = ?
         ORDER BY t.created_at DESC`
      )
      .all(userId) as Array<Travel & { username: string }>;

    return travels.map(enrichTravel);
  } finally {
    db.close();
  }
}

export function getTravelById(id: number): TravelWithDetails | null {
  const db = getDatabase();
  try {
    const travel = db
      .prepare(
        `SELECT t.*, u.username
         FROM travels t
         JOIN users u ON u.id = t.user_id
         WHERE t.id = ?`
      )
      .get(id) as (Travel & { username: string }) | undefined;

    if (!travel) return null;
    return enrichTravel(travel);
  } finally {
    db.close();
  }
}

function insertRelatedData(db: Database.Database, travelId: number, body: CreateTravelBody): void {
  if (body.images?.length) {
    const insertImage = db.prepare(
      'INSERT INTO travel_images (travel_id, image_url, caption) VALUES (?, ?, ?)'
    );
    for (const img of body.images) {
      insertImage.run(travelId, img.image_url, img.caption ?? '');
    }
  }

  if (body.cultural_heritage_sites?.length) {
    const insertSite = db.prepare(
      'INSERT INTO cultural_heritage_sites (travel_id, name, description) VALUES (?, ?, ?)'
    );
    for (const site of body.cultural_heritage_sites) {
      insertSite.run(travelId, site.name, site.description ?? '');
    }
  }

  if (body.places_to_visit?.length) {
    const insertPlace = db.prepare(
      'INSERT INTO places_to_visit (travel_id, name, description, visited) VALUES (?, ?, ?, ?)'
    );
    for (const place of body.places_to_visit) {
      insertPlace.run(travelId, place.name, place.description ?? '', place.visited ? 1 : 0);
    }
  }
}

export function createTravel(userId: number, body: CreateTravelBody): TravelWithDetails {
  const db = getDatabase();
  try {
    const result = db
      .prepare(
        `INSERT INTO travels (
          user_id, title, description, location_name, latitude, longitude, cost,
          mobility_rating, safety_rating, population_rating, vegetation_rating
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        userId,
        body.title,
        body.description ?? '',
        body.location_name,
        body.latitude,
        body.longitude,
        body.cost ?? 0,
        body.mobility_rating,
        body.safety_rating,
        body.population_rating,
        body.vegetation_rating
      );

    const travelId = Number(result.lastInsertRowid);
    insertRelatedData(db, travelId, body);

    const created = getTravelById(travelId);
    if (!created) throw new Error('Failed to create travel');
    return created;
  } finally {
    db.close();
  }
}

export function updateTravel(id: number, userId: number, body: UpdateTravelBody): TravelWithDetails | null {
  const db = getDatabase();
  try {
    const existing = db.prepare('SELECT * FROM travels WHERE id = ? AND user_id = ?').get(id, userId) as Travel | undefined;
    if (!existing) return null;

    db.prepare(
      `UPDATE travels SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        location_name = COALESCE(?, location_name),
        latitude = COALESCE(?, latitude),
        longitude = COALESCE(?, longitude),
        cost = COALESCE(?, cost),
        mobility_rating = COALESCE(?, mobility_rating),
        safety_rating = COALESCE(?, safety_rating),
        population_rating = COALESCE(?, population_rating),
        vegetation_rating = COALESCE(?, vegetation_rating),
        updated_at = datetime('now')
      WHERE id = ?`
    ).run(
      body.title ?? null,
      body.description ?? null,
      body.location_name ?? null,
      body.latitude ?? null,
      body.longitude ?? null,
      body.cost ?? null,
      body.mobility_rating ?? null,
      body.safety_rating ?? null,
      body.population_rating ?? null,
      body.vegetation_rating ?? null,
      id
    );

    if (body.images) {
      db.prepare('DELETE FROM travel_images WHERE travel_id = ?').run(id);
      insertRelatedData(db, id, { ...body, images: body.images } as CreateTravelBody);
    }

    if (body.cultural_heritage_sites) {
      db.prepare('DELETE FROM cultural_heritage_sites WHERE travel_id = ?').run(id);
      insertRelatedData(db, id, { ...body, cultural_heritage_sites: body.cultural_heritage_sites } as CreateTravelBody);
    }

    if (body.places_to_visit) {
      db.prepare('DELETE FROM places_to_visit WHERE travel_id = ?').run(id);
      insertRelatedData(db, id, { ...body, places_to_visit: body.places_to_visit } as CreateTravelBody);
    }

    return getTravelById(id);
  } finally {
    db.close();
  }
}

export function deleteTravel(id: number, userId: number): boolean {
  const db = getDatabase();
  try {
    const result = db.prepare('DELETE FROM travels WHERE id = ? AND user_id = ?').run(id, userId);
    return result.changes > 0;
  } finally {
    db.close();
  }
}
