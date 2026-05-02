import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  let u; try { u = requireUser(); } catch { return fail('未登录', 401); }
  const url = new URL(req.url);
  const courseId = url.searchParams.get('course_id');
  const db = getDb();
  let rows;
  if (courseId) {
    rows = db.prepare('SELECT * FROM notes WHERE user_id=? AND course_id=? ORDER BY id DESC').all(u.uid, courseId);
  } else {
    rows = db.prepare('SELECT * FROM notes WHERE user_id=? ORDER BY id DESC LIMIT 100').all(u.uid);
  }
  return ok({ notes: rows });
}

export async function POST(req: NextRequest) {
  let u; try { u = requireUser(); } catch { return fail('未登录', 401); }
  const { course_id, content } = await req.json();
  if (!course_id || !content) return fail('参数不完整');
  const r = getDb().prepare('INSERT INTO notes (user_id, course_id, content) VALUES (?,?,?)').run(u.uid, course_id, content);
  return ok({ id: r.lastInsertRowid });
}

export async function DELETE(req: NextRequest) {
  let u; try { u = requireUser(); } catch { return fail('未登录', 401); }
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (!id) return fail('id 必填');
  getDb().prepare('DELETE FROM notes WHERE id=? AND user_id=?').run(id, u.uid);
  return ok();
}
