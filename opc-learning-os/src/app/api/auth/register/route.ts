import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { hashPassword, signToken, setAuthCookie } from '@/lib/auth';
import { ok, fail } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const { username, password, full_name, email } = await req.json();
  if (!username || !password) return fail('用户名/密码必填');
  if (password.length < 6) return fail('密码至少6位');
  const db = getDb();
  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exists) return fail('用户名已存在', 409);
  const r = db
    .prepare(
      `INSERT INTO users (username, email, password_hash, full_name, role, member_level, status)
       VALUES (?, ?, ?, ?, 'member', 'trial', 'active')`
    )
    .run(username, email || null, hashPassword(password), full_name || username);
  const token = signToken({ uid: r.lastInsertRowid as number, username, role: 'member' });
  setAuthCookie(token);
  return ok({ user: { id: r.lastInsertRowid, username, full_name: full_name || username, role: 'member', member_level: 'trial' } });
}
