import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const rows = getDb().prepare('SELECT id, name, provider, base_url, default_model, is_active, created_at FROM ai_configs ORDER BY id DESC').all();
  return ok({ configs: rows });
}

export async function POST(req: NextRequest) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const { name, provider, base_url, api_key, default_model, is_active } = await req.json();
  if (!name) return fail('name 必填');
  const db = getDb();
  if (is_active) db.prepare('UPDATE ai_configs SET is_active=0').run();
  const r = db.prepare('INSERT INTO ai_configs (name, provider, base_url, api_key, default_model, is_active) VALUES (?,?,?,?,?,?)').run(
    name, provider || 'openai', base_url || '', api_key || '', default_model || 'gpt-5-mini', is_active ? 1 : 0
  );
  return ok({ id: r.lastInsertRowid });
}

export async function PATCH(req: NextRequest) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const { id, ...data } = await req.json();
  if (!id) return fail('id 必填');
  const db = getDb();
  if (data.is_active) db.prepare('UPDATE ai_configs SET is_active=0').run();
  const fields: string[] = []; const args: any[] = [];
  for (const k of ['name','provider','base_url','api_key','default_model','is_active']) {
    if (data[k] !== undefined) { fields.push(`${k}=?`); args.push(data[k]); }
  }
  if (!fields.length) return fail('无更新');
  args.push(id);
  db.prepare(`UPDATE ai_configs SET ${fields.join(',')} WHERE id=?`).run(...args);
  return ok();
}

export async function DELETE(req: NextRequest) {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (!id) return fail('id 必填');
  getDb().prepare('DELETE FROM ai_configs WHERE id=?').run(id);
  return ok();
}
