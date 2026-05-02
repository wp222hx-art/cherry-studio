import { NextRequest } from 'next/server';
import { chat } from '@/lib/ai';
import { routeModel } from '@/lib/model-router';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';

/**
 * Run the same prompt against multiple catalogue models and return all answers
 * for side-by-side comparison.
 */
export async function POST(req: NextRequest) {
  const { model_ids, prompt } = await req.json();
  if (!Array.isArray(model_ids) || model_ids.length === 0) return fail('model_ids 必填');
  if (!prompt) return fail('prompt 必填');
  const u = getCurrentUser();
  const db = getDb();

  const results = await Promise.all(
    model_ids.slice(0, 4).map(async (id: string) => {
      const row = db.prepare('SELECT * FROM llm_models WHERE id=?').get(id) as any;
      if (!row) return { id, error: 'not_found' };
      const route = routeModel(id);
      if (route.kind !== 'chat') {
        return {
          id,
          name: row.name,
          vendor: row.vendor,
          kind: route.kind,
          text: `（${row.name} 是${route.kind === 'image' ? '图像' : route.kind === 'video' ? '视频' : '音频'}模型，请前往体验中心单独调用进行 prompt 模拟。）`
        };
      }
      const sysPersona = `你是 ${row.name}（${row.vendor || ''}）。模型定位：${row.description || ''}。请用中文给出结构化回答，控制在 200~300 字。`;
      try {
        const t0 = Date.now();
        const { text, raw } = await chat(
          [
            { role: 'system', content: sysPersona },
            { role: 'user', content: prompt }
          ],
          { model: route.target, purpose: 'playground:compare', user_id: u?.uid }
        );
        return {
          id,
          name: row.name,
          vendor: row.vendor,
          icon: row.icon,
          kind: 'chat',
          text,
          elapsed_ms: Date.now() - t0,
          actual_model: route.target,
          proxied: route.proxied,
          tokens: { in: raw?.usage?.prompt_tokens || 0, out: raw?.usage?.completion_tokens || 0 }
        };
      } catch (e: any) {
        return { id, name: row.name, error: e?.message || 'fail' };
      }
    })
  );

  return ok({ results });
}
