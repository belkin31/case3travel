import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDatabase } from '../db/migrate.js';
import { toUserPublic } from '../db/travelRepository.js';
import type { User, UserPublic, RegisterBody, LoginBody, AuthResponse } from '../types/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'travel-journal-secret-key';
const JWT_EXPIRES_IN = '7d';

export function registerUser(body: RegisterBody): AuthResponse {
  const db = getDatabase();
  try {
    const existing = db
      .prepare('SELECT id FROM users WHERE email = ? OR username = ?')
      .get(body.email, body.username);

    if (existing) {
      throw new Error('USER_EXISTS');
    }

    const passwordHash = bcrypt.hashSync(body.password, 10);
    const result = db
      .prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)')
      .run(body.username, body.email, passwordHash);

    const user = db
      .prepare('SELECT id, username, email, created_at FROM users WHERE id = ?')
      .get(result.lastInsertRowid) as UserPublic;

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return { token, user };
  } finally {
    db.close();
  }
}

export function loginUser(body: LoginBody): AuthResponse {
  const db = getDatabase();
  try {
    const user = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(body.email) as User | undefined;

    if (!user || !bcrypt.compareSync(body.password, user.password_hash)) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return { token, user: toUserPublic(user) };
  } finally {
    db.close();
  }
}

export function getUserById(id: number): UserPublic | null {
  const db = getDatabase();
  try {
    const user = db
      .prepare('SELECT id, username, email, created_at FROM users WHERE id = ?')
      .get(id) as UserPublic | undefined;
    return user ?? null;
  } finally {
    db.close();
  }
}

export { JWT_SECRET };
