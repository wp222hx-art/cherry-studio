import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const row = getDb().prepare('SELECT * FROM knowledge_docs WHERE id=?').get(params.id);
  if (!row) return fail('not found', 404);
  return ok({ doc: row });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const data = await req.json();
  const fields: string[] = []; const args: any[] = [];
  for (const k of ['track_id','title','type','tags','content','source']) {
    if (data[k] !== undefined) { fields.push(`${k}=?`); args.push(data[k]); }
  }
  if (!fields.length) return fail('无更新');
  args.push(params.id);
  getDb().prepare(`UPDATE knowledge_docs SET ${fields.join(',')} WHERE id=?`).run(...args);
  return ok();
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  getDb().prepare('DELETE FROM knowledge_docs WHERE id=?').run(params.id);
  return ok();
}
