import { NextRequest } from 'next/server';
import { generateJSON } from '@/lib/ai';
import { ok, fail } from '@/lib/utils';
import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

/**
 * Admin-only: generate full course content (8 block types + quiz + homework) via AI
 * and either return it for preview, or save into the database directly.
 */
export async function POST(req: NextRequest) {
  let admin; try { admin = requireAdmin(); } catch { return fail('需要管理员权限', 403); }
  const { track_id, stage = 1, title, subtitle, focus, target = 'preview', course_id } = await req.json();
  if (!title) return fail('title 必填');

  const sys = `你是 OPC Learning OS 的资深课程设计师，专注于"AI赋能一人公司变现"。
请根据用户提供的课程主题，输出一份完整的图文课程结构，严格遵循 OPC 8种 Block 渲染协议：
- intro / concept / architecture / workflow / practice / comparison / tip / summary
- 每个 block 必含 type 字段，标题用 title，正文用 body，列表用 items（字符串数组），表格用 columns + rows（rows 是对象数组，键就是 columns）
- 课程语气：清晰、具体、面向中国创作者/小公司，强调可落地。
返回格式：{
  "blocks": [...],
  "quiz": [ { "q": "...", "options": ["..."], "answer": 0, "explain": "..." } ],
  "homework": { "description": "...", "steps": ["..."], "checklist": ["..."] }
}`;
  const user = `课程信息：
- 赛道：${track_id || 'core'}
- 阶段：${stage}
- 标题：${title}
- 副标题：${subtitle || ''}
- 学习焦点：${focus || ''}

请设计 6-8 个 block，至少包含 1 个 architecture 或 comparison（带表格），1 个 workflow，1 个 tip，1 个 summary。
quiz 出 3 题，homework 含 4-5 步与 4-5 项 checklist。`;

  let payload: any;
  try {
    payload = await generateJSON(sys, user, { purpose: 'gen_course' });
  } catch (e: any) {
    return fail('AI生成失败：' + e.message, 500);
  }

  if (target === 'save') {
    const db = getDb();
    if (course_id) {
      db.prepare(
        `UPDATE courses SET blocks_json=?, quiz_json=?, homework_json=?, updated_at=datetime('now') WHERE id=?`
      ).run(JSON.stringify(payload.blocks || []), JSON.stringify(payload.quiz || null), JSON.stringify(payload.homework || null), course_id);
      return ok({ saved_id: course_id, payload });
    } else {
      // create new course
      const id = `AI-${Date.now()}`;
      db.prepare(
        `INSERT INTO courses (id, track_id, stage, title, subtitle, duration_min, summary, cover_emoji, sort_order, blocks_json, quiz_json, homework_json, auto_generated, status)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,'published')`
      ).run(
        id, track_id || 'core', stage, title, subtitle || '',
        45, focus || title, '✨', 999,
        JSON.stringify(payload.blocks || []),
        JSON.stringify(payload.quiz || null),
        JSON.stringify(payload.homework || null)
      );
      return ok({ saved_id: id, payload });
    }
  }
  return ok({ payload });
}
