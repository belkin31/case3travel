import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/travel_journal.db');
const MIGRATIONS_DIR = path.join(__dirname, '../../migrations');

export function getDatabase(): Database.Database {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

function ensureMigrationsTable(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

function getAppliedMigrations(db: Database.Database): Set<string> {
  const rows = db.prepare('SELECT name FROM schema_migrations').all() as Array<{ name: string }>;
  return new Set(rows.map((r) => r.name));
}

function applySeedPasswords(db: Database.Database): void {
  const hash = bcrypt.hashSync('password123', 10);
  db.prepare('UPDATE users SET password_hash = ?').run(hash);
}

export function runMigrations(): void {
  const db = getDatabase();
  ensureMigrationsTable(db);

  const applied = getAppliedMigrations(db);
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const applyMigration = db.transaction((filename: string) => {
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, filename), 'utf-8');
    db.exec(sql);
    db.prepare('INSERT INTO schema_migrations (name) VALUES (?)').run(filename);

    if (filename === '003_seed_data.sql') {
      applySeedPasswords(db);
    }
  });

  for (const file of files) {
    if (!applied.has(file)) {
      console.log(`Applying migration: ${file}`);
      applyMigration(file);
    }
  }

  console.log('Migrations complete.');
  db.close();
}

if (process.argv[1]?.endsWith('migrate.ts') || process.argv[1]?.endsWith('migrate.js')) {
  runMigrations();
}
