import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireUser } from '@/lib/auth';

export async function GET() {
  let u; try { u = requireUser(); } catch { return fail('未登录', 401); }
  const rows = getDb().prepare('SELECT * FROM agents WHERE user_id=? ORDER BY id DESC').all(u.uid);
  return ok({ agents: rows });
}

export async function POST(req: NextRequest) {
  let u; try { u = requireUser(); } catch { return fail('未登录', 401); }
  const { name, track_id, type, system_prompt, knowledge_ids, temperature, status } = await req.json();
  if (!name) return fail('名称必填');
  const db = getDb();
  const r = db.prepare(
    `INSERT INTO agents (user_id, name, track_id, type, system_prompt, knowledge_ids, temperature, status)
     VALUES (?,?,?,?,?,?,?,?)`
  ).run(
    u.uid, name, track_id || 'core', type || 'service',
    system_prompt || '', JSON.stringify(knowledge_ids || []),
    temperature ?? 0.7, status || 'draft'
  );
  if (status === 'running') {
    db.prepare('INSERT INTO timeline (user_id, type, track_id, detail) VALUES (?,?,?,?)').run(u.uid, 'deploy', track_id || 'core', name);
    // grant achievement a05
    const has = db.prepare('SELECT 1 FROM user_achievements WHERE user_id=? AND achievement_id=?').get(u.uid, 'a05');
    if (!has) db.prepare('INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)').run(u.uid, 'a05');
  }
  return ok({ id: r.lastInsertRowid });
}
