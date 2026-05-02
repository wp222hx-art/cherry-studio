import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const trackId = url.searchParams.get('track');
  const stage = url.searchParams.get('stage');
  const q = url.searchParams.get('q');
  const db = getDb();
  let sql =
    'SELECT id, track_id, stage, title, subtitle, duration_min, summary, cover_emoji, sort_order, auto_generated, status FROM courses WHERE 1=1';
  const args: any[] = [];
  if (trackId && trackId !== 'all') {
    sql += ' AND track_id = ?';
    args.push(trackId);
  }
  if (stage) {
    sql += ' AND stage = ?';
    args.push(Number(stage));
  }
  if (q) {
    sql += ' AND (title LIKE ? OR subtitle LIKE ? OR summary LIKE ?)';
    const pat = `%${q}%`;
    args.push(pat, pat, pat);
  }
  sql += ' ORDER BY track_id, stage, sort_order, id';
  const courses = db.prepare(sql).all(...args) as any[];
  // attach progress for current user (if any)
  const u = getCurrentUser();
  let progress: Record<string, any> = {};
  if (u) {
    const rows = db.prepare('SELECT course_id, completed, progress_pct FROM user_progress WHERE user_id=?').all(u.uid) as any[];
    for (const r of rows) progress[r.course_id] = r;
  }
  return ok({ courses: courses.map(c => ({ ...c, progress: progress[c.id] || null })) });
}
