import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  try { requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const db = getDb();
  const userCount = (db.prepare('SELECT COUNT(*) as n FROM users').get() as any).n;
  const memberCount = (db.prepare("SELECT COUNT(*) as n FROM users WHERE role='member'").get() as any).n;
  const staffCount = (db.prepare("SELECT COUNT(*) as n FROM users WHERE role IN ('staff','admin')").get() as any).n;
  const courseCount = (db.prepare('SELECT COUNT(*) as n FROM courses').get() as any).n;
  const promptCount = (db.prepare('SELECT COUNT(*) as n FROM prompts').get() as any).n;
  const knowledgeCount = (db.prepare('SELECT COUNT(*) as n FROM knowledge_docs').get() as any).n;
  const agentCount = (db.prepare('SELECT COUNT(*) as n FROM agents').get() as any).n;
  const completionsTotal = (db.prepare('SELECT COUNT(*) as n FROM user_progress WHERE completed=1').get() as any).n;
  const aiCallsTotal = (db.prepare('SELECT COUNT(*) as n FROM ai_logs').get() as any).n;
  const aiCalls7d = (db.prepare("SELECT COUNT(*) as n FROM ai_logs WHERE created_at >= datetime('now','-7 days')").get() as any).n;
  const tokensIn = (db.prepare('SELECT COALESCE(SUM(prompt_tokens),0) as n FROM ai_logs').get() as any).n;
  const tokensOut = (db.prepare('SELECT COALESCE(SUM(completion_tokens),0) as n FROM ai_logs').get() as any).n;
  const recent = db
    .prepare('SELECT id, user_id, purpose, model, prompt_tokens, completion_tokens, created_at FROM ai_logs ORDER BY id DESC LIMIT 20')
    .all();
  const trackProgress = db
    .prepare(`SELECT t.id, t.name, t.emoji,
              COUNT(c.id) as total,
              SUM(CASE WHEN up.completed=1 THEN 1 ELSE 0 END) as completed
              FROM tracks t
              LEFT JOIN courses c ON c.track_id=t.id
              LEFT JOIN user_progress up ON up.course_id=c.id
              GROUP BY t.id ORDER BY t.sort_order`)
    .all();
  return ok({
    counts: { userCount, memberCount, staffCount, courseCount, promptCount, knowledgeCount, agentCount, completionsTotal, aiCallsTotal, aiCalls7d, tokensIn, tokensOut },
    recent_ai: recent,
    track_progress: trackProgress
  });
}
