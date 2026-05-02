import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail, safeJSON } from '@/lib/utils';
import { getCurrentUser, requireAdmin } from '@/lib/auth';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM courses WHERE id = ?').get(params.id) as any;
  if (!row) return fail('课程不存在', 404);
  const blocks = safeJSON(row.blocks_json, []);
  const quiz = safeJSON(row.quiz_json, null);
  const homework = safeJSON(row.homework_json, null);
  // navigation: prev / next within same track and stage order
  const all = db.prepare('SELECT id, title FROM courses WHERE track_id = ? ORDER BY stage, sort_order, id').all(row.track_id) as any[];
  const idx = all.findIndex(x => x.id === row.id);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;
  // progress
  const u = getCurrentUser();
  const progress = u
    ? (db.prepare('SELECT * FROM user_progress WHERE user_id=? AND course_id=?').get(u.uid, row.id) as any)
    : null;
  return ok({
    course: {
      id: row.id,
      track_id: row.track_id,
      stage: row.stage,
      title: row.title,
      subtitle: row.subtitle,
      duration_min: row.duration_min,
      summary: row.summary,
      cover_emoji: row.cover_emoji,
      blocks,
      quiz,
      homework,
      auto_generated: row.auto_generated,
      status: row.status
    },
    nav: { prev, next },
    progress
  });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    requireAdmin();
  } catch {
    return fail('需要管理员权限', 403);
  }
  const data = await req.json();
  const db = getDb();
  const fields: string[] = [];
  const args: any[] = [];
  for (const k of ['title', 'subtitle', 'duration_min', 'summary', 'cover_emoji', 'status']) {
    if (data[k] !== undefined) {
      fields.push(`${k} = ?`);
      args.push(data[k]);
    }
  }
  if (data.blocks) {
    fields.push('blocks_json = ?');
    args.push(JSON.stringify(data.blocks));
  }
  if (data.quiz !== undefined) {
    fields.push('quiz_json = ?');
    args.push(data.quiz ? JSON.stringify(data.quiz) : null);
  }
  if (data.homework !== undefined) {
    fields.push('homework_json = ?');
    args.push(data.homework ? JSON.stringify(data.homework) : null);
  }
  if (!fields.length) return fail('无更新字段');
  fields.push("updated_at = datetime('now')");
  args.push(params.id);
  db.prepare(`UPDATE courses SET ${fields.join(',')} WHERE id = ?`).run(...args);
  return ok();
}
