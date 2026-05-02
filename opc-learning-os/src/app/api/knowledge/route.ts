import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const track = url.searchParams.get('track');
  const q = url.searchParams.get('q');
  const db = getDb();
  let sql = 'SELECT id, track_id, title, type, tags, source, substr(content, 1, 200) as preview, created_at FROM knowledge_docs WHERE 1=1';
  const args: any[] = [];
  if (track && track !== 'all') { sql += ' AND track_id=?'; args.push(track); }
  if (q) { sql += ' AND (title LIKE ? OR content LIKE ? OR tags LIKE ?)'; const p = `%${q}%`; args.push(p,p,p); }
  sql += ' ORDER BY id DESC LIMIT 200';
  const rows = db.prepare(sql).all(...args);
  return ok({ docs: rows });
}

export async function POST(req: NextRequest) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const { track_id, title, type, tags, content, source } = await req.json();
  if (!title || !content) return fail('标题与内容必填');
  const r = getDb().prepare('INSERT INTO knowledge_docs (track_id, title, type, tags, content, source) VALUES (?,?,?,?,?,?)')
    .run(track_id || 'core', title, type || 'doc', tags || '', content, source || '管理后台');
  return ok({ id: r.lastInsertRowid });
}
