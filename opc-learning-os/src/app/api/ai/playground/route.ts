import { NextRequest } from 'next/server';
import { chat } from '@/lib/ai';
import { routeModel } from '@/lib/model-router';
import { ok, fail } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

/**
 * Unified Playground inference proxy.
 * Body: { model_id, prompt, system?, history? }
 * - Resolves the catalogue id via model-router.
 * - For chat models: calls chat() with the resolved target.
 * - For image/video/audio: returns a hint card (the actual generation is
 *   triggered through the GenSpark image/video/audio tools in admin scenarios;
 *   here we surface a sample plan + recommended invocation parameters so the
 *   user can experience the model's "voice" via a chat-style description).
 */
export async function POST(req: NextRequest) {
  const { model_id, prompt, system, history } = await req.json();
  if (!model_id || !prompt) return fail('model_id 与 prompt 必填');
  const u = getCurrentUser();
  const db = getDb();
  const modelRow = db.prepare('SELECT * FROM llm_models WHERE id=?').get(model_id) as any;
  if (!modelRow) return fail('模型不存在', 404);

  const route = routeModel(model_id);
  const t0 = Date.now();

  // For non-chat modalities, ask the LLM to describe what the target model would
  // produce — this is a "live preview" / "model brief" experience that lets users
  // immediately see the model's positioning, sample output structure, and tips.
  if (route.kind !== 'chat') {
    const sys =
      `你正在扮演 ${modelRow.name}（${modelRow.vendor}），这是一款${
        route.kind === 'image' ? '图像生成' : route.kind === 'video' ? '视频生成' : '语音/音频生成'
      }模型。\n` +
      `用户在 OPC 大模型体验中心向你输入了 prompt，你需要：\n` +
      `1) 直接给出该模型最适合的"输出脚本/参数包"（中文）：场景描述、风格关键词、镜头/排版、推荐尺寸/时长、生成参数。\n` +
      `2) 给出 3 条同类 prompt 优化建议。\n` +
      `3) 末尾用一句话提示用户：在 OPC 平台真实调用该模型的方式（可参考 ${modelRow.docs_url || '官方文档'}）。\n` +
      `语气专业克制，结构化分段。`;
    try {
      const { text, raw } = await chat(
        [
          { role: 'system', content: sys },
          { role: 'user', content: prompt }
        ],
        { purpose: 'playground:' + route.kind, user_id: u?.uid }
      );
      const elapsed = Date.now() - t0;
      saveRun(u?.uid, model_id, prompt, text, elapsed, raw);
      return ok({
        text,
        kind: route.kind,
        proxied: true,
        real_model: modelRow.name,
        actual_model: route.target,
        elapsed_ms: elapsed,
        note:
          route.kind === 'image'
            ? '这是 OPC 平台的"模型简报"模式：体验中心展示该模型的输出风格与最佳 prompt 写法。真实出图请前往 AI 工坊或管理后台 AI 内容工坊（沙盒已集成图像/视频/音频生成）。'
            : '这是体验中心的预览模式，已为你生成该模型的最佳调用参数与 prompt。'
      });
    } catch (e: any) {
      return fail('体验中心调用失败：' + (e?.message || 'unknown'), 500);
    }
  }

  // Chat / reasoning / code / multimodal / embedding -> route to the OPC LLM proxy
  const sysPersona =
    system ||
    `你是 ${modelRow.name}（${modelRow.vendor || ''} 出品）。请保持该模型的风格与擅长方向回复用户。\n` +
      `模型定位：${modelRow.description || ''}\n` +
      (modelRow.strengths
        ? `核心优势：${(typeof modelRow.strengths === 'string'
            ? safeParse(modelRow.strengths)
            : modelRow.strengths
          ).join(' / ')}\n`
        : '') +
      `请用中文给出结构化、可直接复用的回答。`;

  const messages = [
    { role: 'system' as const, content: sysPersona },
    ...(Array.isArray(history) ? history : []),
    { role: 'user' as const, content: prompt }
  ];

  try {
    const { text, raw, elapsed_ms } = await chat(messages as any, {
      model: route.target,
      purpose: 'playground:chat',
      user_id: u?.uid
    });
    saveRun(u?.uid, model_id, prompt, text, elapsed_ms, raw);
    return ok({
      text,
      kind: 'chat',
      proxied: route.proxied,
      real_model: modelRow.name,
      actual_model: route.target,
      elapsed_ms,
      tokens: {
        in: raw?.usage?.prompt_tokens || 0,
        out: raw?.usage?.completion_tokens || 0
      }
    });
  } catch (e: any) {
    return fail('模型调用失败：' + (e?.message || 'unknown'), 500);
  }
}

function safeParse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return [];
  }
}

function saveRun(
  uid: number | undefined,
  model_id: string,
  prompt: string,
  output: string,
  elapsed: number,
  raw: any
) {
  try {
    getDb()
      .prepare(
        `INSERT INTO model_runs (user_id, model_id, prompt, output, elapsed_ms, prompt_tokens, completion_tokens)
         VALUES (?,?,?,?,?,?,?)`
      )
      .run(
        uid || null,
        model_id,
        (prompt || '').slice(0, 2000),
        (output || '').slice(0, 8000),
        elapsed,
        raw?.usage?.prompt_tokens || 0,
        raw?.usage?.completion_tokens || 0
      );
  } catch {}
}
