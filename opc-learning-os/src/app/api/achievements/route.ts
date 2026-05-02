import { getDb } from '@/lib/db';
import { ok } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';
import { safeJSON } from '@/lib/utils';

export async function GET() {
  const db = getDb();
  const all = db.prepare('SELECT * FROM achievements ORDER BY id').all() as any[];
  const u = getCurrentUser();
  let unlocked: Record<string, string> = {};
  if (u) {
    const rows = db.prepare('SELECT * FROM user_achievements WHERE user_id=?').all(u.uid) as any[];
    for (const r of rows) unlocked[r.achievement_id] = r.unlocked_at;
  }
  return ok({
    achievements: all.map(a => ({
      ...a,
      condition: safeJSON(a.condition_json, {}),
      unlocked: !!unlocked[a.id],
      unlocked_at: unlocked[a.id] || null
    }))
  });
}
