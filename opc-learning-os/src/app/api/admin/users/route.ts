import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { hashPassword, requireAdmin } from '@/lib/auth';
import { ok, fail } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const url = new URL(req.url);
  const role = url.searchParams.get('role');
  const q = url.searchParams.get('q');
  const db = getDb();
  let sql = 'SELECT id, username, email, full_name, role, member_level, department, position, phone, status, streak_days, created_at FROM users WHERE 1=1';
  const args: any[] = [];
  if (role && role !== 'all') { sql += ' AND role=?'; args.push(role); }
  if (q) { sql += ' AND (username LIKE ? OR full_name LIKE ? OR email LIKE ?)'; const p=`%${q}%`; args.push(p,p,p); }
  sql += ' ORDER BY id DESC';
  const rows = db.prepare(sql).all(...args);
  return ok({ users: rows });
}

export async function POST(req: NextRequest) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const { username, password, email, full_name, role, member_level, department, position, phone } = await req.json();
  if (!username || !password) return fail('用户名/密码必填');
  const db = getDb();
  if (db.prepare('SELECT 1 FROM users WHERE username=?').get(username)) return fail('用户名已存在', 409);
  const r = db.prepare(
    `INSERT INTO users (username, email, password_hash, full_name, role, member_level, department, position, phone, status)
     VALUES (?,?,?,?,?,?,?,?,?, 'active')`
  ).run(username, email || null, hashPassword(password), full_name || username, role || 'member', member_level || 'trial', department || null, position || null, phone || null);
  return ok({ id: r.lastInsertRowid });
}
