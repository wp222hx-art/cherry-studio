import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { getDb } from './db';

const SECRET = process.env.JWT_SECRET || 'opc_learning_os_super_secret_2026';
const COOKIE = 'opc_token';

export interface AuthPayload {
  uid: number;
  username: string;
  role: 'admin' | 'staff' | 'member';
}

export function hashPassword(pw: string): string {
  return bcrypt.hashSync(pw, 10);
}

export function verifyPassword(pw: string, hash: string): boolean {
  return bcrypt.compareSync(pw, hash);
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: '30d' });
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, SECRET) as AuthPayload;
  } catch {
    return null;
  }
}

export function setAuthCookie(token: string) {
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30
  });
}

export function clearAuthCookie() {
  cookies().delete(COOKIE);
}

export function getCurrentUser(): AuthPayload | null {
  const c = cookies().get(COOKIE);
  if (!c?.value) return null;
  return verifyToken(c.value);
}

export function requireUser(): AuthPayload {
  const u = getCurrentUser();
  if (!u) throw new Error('UNAUTHORIZED');
  return u;
}

export function requireAdmin(): AuthPayload {
  const u = requireUser();
  if (u.role !== 'admin' && u.role !== 'staff') throw new Error('FORBIDDEN');
  return u;
}

export function getUserById(id: number) {
  return getDb().prepare('SELECT * FROM users WHERE id = ?').get(id) as any;
}

export function getUserByUsername(username: string) {
  return getDb().prepare('SELECT * FROM users WHERE username = ?').get(username) as any;
}
