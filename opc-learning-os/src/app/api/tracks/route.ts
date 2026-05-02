import { getDb } from '@/lib/db';
import { ok } from '@/lib/utils';

export async function GET() {
  const db = getDb();
  const tracks = db.prepare('SELECT * FROM tracks ORDER BY sort_order').all();
  // counts
  const counts = db
    .prepare('SELECT track_id, COUNT(*) as n FROM courses GROUP BY track_id')
    .all() as any[];
  const map: Record<string, number> = {};
  for (const c of counts) map[c.track_id] = c.n;
  return ok({ tracks: tracks.map((t: any) => ({ ...t, lesson_count: map[t.id] || 0 })) });
}
