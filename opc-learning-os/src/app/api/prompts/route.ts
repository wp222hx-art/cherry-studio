import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const track = url.searchParams.get('track');
  const cat = url.searchParams.get('category');
  const q = url.searchParams.get('q');
  const db = getDb();
  let sql = 'SELECT * FROM prompts WHERE 1=1';
  const args: any[] = [];
  if (track && track !== 'all') { sql += ' AND track_id = ?'; args.push(track); }
  if (cat && cat !== 'all') { sql += ' AND category = ?'; args.push(cat); }
  if (q) { sql += ' AND (title LIKE ? OR body LIKE ? OR tags LIKE ?)'; const p = `%${q}%`; args.push(p,p,p); }
  sql += ' ORDER BY id DESC';
  const rows = db.prepare(sql).all(...args);
  return ok({ prompts: rows });
}

export async function POST(req: NextRequest) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const { track_id, category, title, body, tags } = await req.json();
  if (!title || !body) return fail('标题与正文必填');
  const db = getDb();
  const r = db.prepare('INSERT INTO prompts (track_id, category, title, body, tags) VALUES (?,?,?,?,?)')
    .run(track_id || 'core', category || 'service', title, body, tags || '');
  return ok({ id: r.lastInsertRowid });
}
