import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const data = await req.json();
  const db = getDb();
  const fields: string[] = []; const args: any[] = [];
  for (const k of ['track_id','category','title','body','tags']) {
    if (data[k] !== undefined) { fields.push(`${k}=?`); args.push(data[k]); }
  }
  if (!fields.length) return fail('无更新字段');
  args.push(params.id);
  db.prepare(`UPDATE prompts SET ${fields.join(',')} WHERE id=?`).run(...args);
  return ok();
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  getDb().prepare('DELETE FROM prompts WHERE id=?').run(params.id);
  return ok();
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  // increment use_count
  getDb().prepare('UPDATE prompts SET use_count = use_count + 1 WHERE id=?').run(params.id);
  return ok();
}
