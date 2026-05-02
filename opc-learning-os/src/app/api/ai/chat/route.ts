import { NextRequest } from 'next/server';
import { chat } from '@/lib/ai';
import { ok, fail } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { messages, system, model, temperature, purpose } = await req.json();
  if (!Array.isArray(messages)) return fail('messages 必填');
  const u = getCurrentUser();
  const msgs = system ? [{ role: 'system', content: system }, ...messages] : messages;
  try {
    const { text } = await chat(msgs as any, { model, temperature, purpose: purpose || 'chat', user_id: u?.uid });
    return ok({ text });
  } catch (e: any) {
    return fail('AI 调用失败：' + (e?.message || 'unknown'), 500);
  }
}
