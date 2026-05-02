import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail, safeJSON } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';
import { CATEGORIES } from '@/data/models-catalog';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const cat = url.searchParams.get('category');
  const q = url.searchParams.get('q');
  const vendor = url.searchParams.get('vendor');
  const flagship = url.searchParams.get('flagship');

  const db = getDb();
  let sql = "SELECT * FROM llm_models WHERE status='active'";
  const args: any[] = [];
  if (cat && cat !== 'all') {
    sql += ' AND category = ?';
    args.push(cat);
  }
  if (vendor && vendor !== 'all') {
    sql += ' AND vendor = ?';
    args.push(vendor);
  }
  if (flagship === '1') {
    sql += ' AND flagship = 1';
  }
  if (q) {
    sql += ' AND (name LIKE ? OR vendor LIKE ? OR description LIKE ? OR strengths LIKE ?)';
    const p = `%${q}%`;
    args.push(p, p, p, p);
  }
  sql += ' ORDER BY sort_order ASC, id ASC';

  const rows = db.prepare(sql).all(...args) as any[];
  const models = rows.map(r => ({
    ...r,
    modalities: safeJSON(r.modalities, []),
    strengths: safeJSON(r.strengths, []),
    use_cases: safeJSON(r.use_cases, [])
  }));

  // Counts by category for nav badges
  const counts = db
    .prepare("SELECT category, COUNT(*) as n FROM llm_models WHERE status='active' GROUP BY category")
    .all() as any[];
  const countMap: Record<string, number> = {};
  for (const c of counts) countMap[c.category] = c.n;

  // Vendors list
  const vendors = (
    db
      .prepare("SELECT DISTINCT vendor FROM llm_models WHERE status='active' ORDER BY vendor")
      .all() as any[]
  ).map(v => v.vendor);

  return ok({
    models,
    categories: CATEGORIES.map(c => ({ ...c, count: countMap[c.key] || 0 })),
    vendors,
    total: models.length
  });
}

export async function POST(req: NextRequest) {
  try {
    requireAdmin();
  } catch {
    return fail('需要管理员权限', 403);
  }
  const data = await req.json();
  if (!data.id || !data.name) return fail('id 与 name 必填');
  const db = getDb();
  db.prepare(
    `INSERT OR REPLACE INTO llm_models
     (id, name, vendor, category, flagship, free_tier, context_k, modalities, strengths, use_cases, pricing, release_date, api_endpoint, api_model_id, description, docs_url, icon, sort_order, status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).run(
    data.id,
    data.name,
    data.vendor || '',
    data.category || 'chat',
    data.flagship ? 1 : 0,
    data.free_tier ? 1 : 0,
    data.context_k || 0,
    JSON.stringify(data.modalities || []),
    JSON.stringify(data.strengths || []),
    JSON.stringify(data.use_cases || []),
    data.pricing || '',
    data.release_date || '',
    data.api_endpoint || '',
    data.api_model_id || 'gpt-5.2',
    data.description || '',
    data.docs_url || '',
    data.icon || '🤖',
    data.sort_order || 100,
    data.status || 'active'
  );
  return ok({ id: data.id });
}
