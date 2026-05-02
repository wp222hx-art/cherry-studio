import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail, safeJSON } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const row = getDb().prepare('SELECT * FROM llm_models WHERE id = ?').get(params.id) as any;
  if (!row) return fail('模型不存在', 404);

  // recent runs for this model
  const runs = getDb()
    .prepare(
      'SELECT id, prompt, output, elapsed_ms, prompt_tokens, completion_tokens, rating, created_at FROM model_runs WHERE model_id = ? ORDER BY id DESC LIMIT 10'
    )
    .all(params.id);

  return ok({
    model: {
      ...row,
      modalities: safeJSON(row.modalities, []),
      strengths: safeJSON(row.strengths, []),
      use_cases: safeJSON(row.use_cases, [])
    },
    recent_runs: runs
  });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    requireAdmin();
  } catch {
    return fail('需要管理员权限', 403);
  }
  const data = await req.json();
  const fields: string[] = [];
  const args: any[] = [];
  for (const k of [
    'name',
    'vendor',
    'category',
    'flagship',
    'free_tier',
    'context_k',
    'pricing',
    'release_date',
    'api_endpoint',
    'api_model_id',
    'description',
    'docs_url',
    'icon',
    'sort_order',
    'status'
  ]) {
    if (data[k] !== undefined) {
      fields.push(`${k} = ?`);
      args.push(typeof data[k] === 'boolean' ? (data[k] ? 1 : 0) : data[k]);
    }
  }
  if (data.modalities !== undefined) {
    fields.push('modalities = ?');
    args.push(JSON.stringify(data.modalities));
  }
  if (data.strengths !== undefined) {
    fields.push('strengths = ?');
    args.push(JSON.stringify(data.strengths));
  }
  if (data.use_cases !== undefined) {
    fields.push('use_cases = ?');
    args.push(JSON.stringify(data.use_cases));
  }
  if (!fields.length) return fail('无更新');
  args.push(params.id);
  getDb()
    .prepare(`UPDATE llm_models SET ${fields.join(',')} WHERE id = ?`)
    .run(...args);
  return ok();
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    requireAdmin();
  } catch {
    return fail('需要管理员权限', 403);
  }
  getDb().prepare('DELETE FROM llm_models WHERE id = ?').run(params.id);
  return ok();
}
