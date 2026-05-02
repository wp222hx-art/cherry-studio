import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireUser } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  let u; try { u = requireUser(); } catch { return fail('未登录', 401); }
  const data = await req.json();
  const db = getDb();
  const fields: string[] = []; const args: any[] = [];
  for (const k of ['name', 'track_id', 'type', 'system_prompt', 'temperature', 'status']) {
    if (data[k] !== undefined) { fields.push(`${k}=?`); args.push(data[k]); }
  }
  if (data.knowledge_ids !== undefined) { fields.push('knowledge_ids=?'); args.push(JSON.stringify(data.knowledge_ids)); }
  if (!fields.length) return fail('无更新');
  args.push(params.id, u.uid);
  db.prepare(`UPDATE agents SET ${fields.join(',')} WHERE id=? AND user_id=?`).run(...args);
  if (data.status === 'running') {
    const has = db.prepare('SELECT 1 FROM user_achievements WHERE user_id=? AND achievement_id=?').get(u.uid, 'a05');
    if (!has) db.prepare('INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)').run(u.uid, 'a05');
  }
  return ok();
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  let u; try { u = requireUser(); } catch { return fail('未登录', 401); }
  getDb().prepare('DELETE FROM agents WHERE id=? AND user_id=?').run(params.id, u.uid);
  return ok();
}
