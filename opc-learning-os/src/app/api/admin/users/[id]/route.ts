import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { hashPassword, requireAdmin } from '@/lib/auth';
import { ok, fail } from '@/lib/utils';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const data = await req.json();
  const db = getDb();
  const fields: string[] = []; const args: any[] = [];
  for (const k of ['email', 'full_name', 'role', 'member_level', 'department', 'position', 'phone', 'status', 'avatar']) {
    if (data[k] !== undefined) { fields.push(`${k}=?`); args.push(data[k]); }
  }
  if (data.password) { fields.push('password_hash=?'); args.push(hashPassword(data.password)); }
  if (!fields.length) return fail('无更新');
  args.push(params.id);
  db.prepare(`UPDATE users SET ${fields.join(',')} WHERE id=?`).run(...args);
  return ok();
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  if (Number(params.id) === 1) return fail('禁止删除主管理员', 400);
  getDb().prepare('DELETE FROM users WHERE id=?').run(params.id);
  return ok();
}
