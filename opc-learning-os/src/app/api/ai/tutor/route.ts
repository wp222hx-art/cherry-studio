import { NextRequest } from 'next/server';
import { chat } from '@/lib/ai';
import { getDb } from '@/lib/db';
import { ok, fail, safeJSON } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { course_id, question } = await req.json();
  if (!course_id || !question) return fail('参数不完整');
  const u = getCurrentUser();
  const db = getDb();
  const c = db.prepare('SELECT id, title, subtitle, summary, blocks_json FROM courses WHERE id=?').get(course_id) as any;
  if (!c) return fail('课程不存在', 404);
  const blocks = safeJSON(c.blocks_json, []);
  const ctx = blocks.map((b: any) => `【${b.title || ''}】${b.body || ''} ${b.items ? '\n- '+b.items.join('\n- ') : ''}`).join('\n').slice(0, 3500);
  const sys = `你是 OPC Learning OS 的 AI 助教。学员正在学习【${c.title}】。\n你的职责：基于以下课程内容用通俗、结构化、举例丰富的方式讲解学员的疑问；如果问题超出课程范围，给出延展但回归到OPC一人公司变现视角。\n\n[课程内容上下文]\n${ctx}`;
  try {
    const { text } = await chat([
      { role: 'system', content: sys },
      { role: 'user', content: question }
    ], { purpose: 'ai_tutor', user_id: u?.uid });
    return ok({ text });
  } catch (e: any) {
    return fail('AI 助教调用失败：' + (e?.message || 'unknown'), 500);
  }
}
