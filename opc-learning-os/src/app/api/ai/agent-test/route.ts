import { NextRequest } from 'next/server';
import { chat } from '@/lib/ai';
import { ok, fail } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  const { system_prompt, knowledge_ids, temperature, message, history } = await req.json();
  if (!message) return fail('message 必填');
  const u = getCurrentUser();
  const db = getDb();
  let kb = '';
  if (Array.isArray(knowledge_ids) && knowledge_ids.length) {
    const placeholders = knowledge_ids.map(() => '?').join(',');
    const docs = db.prepare(`SELECT title, content FROM knowledge_docs WHERE id IN (${placeholders})`).all(...knowledge_ids) as any[];
    kb = docs.map(d => `[${d.title}]\n${d.content}`).join('\n\n').slice(0, 4500);
  }
  const sys = (system_prompt || '你是OPC平台的智能助手。')
    + (kb ? `\n\n[私有知识库]\n${kb}` : '');
  const msgs = [
    { role: 'system' as const, content: sys },
    ...(Array.isArray(history) ? history : []),
    { role: 'user' as const, content: message }
  ];
  try {
    const { text } = await chat(msgs as any, {
      temperature: typeof temperature === 'number' ? temperature : 0.7,
      purpose: 'agent_test',
      user_id: u?.uid
    });
    return ok({ text });
  } catch (e: any) {
    return fail('Agent调用失败：' + (e?.message || 'unknown'), 500);
  }
}
