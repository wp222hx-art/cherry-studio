import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { chat } from '@/lib/ai';

/**
 * Smart-matching of learning material.
 * Strategy:
 * 1) Score each doc with a fast multi-signal lexical score (title/tag/track/keywords).
 * 2) (Optional) Use LLM to rerank top-K by semantic relevance and produce a 1-line "why".
 */
export async function POST(req: NextRequest) {
  const { query, track_id, limit = 6, llm_rerank = true } = await req.json();
  if (!query) return fail('query 必填');
  const db = getDb();
  let rows = db.prepare(
    track_id && track_id !== 'all'
      ? 'SELECT id, track_id, title, type, tags, source, content FROM knowledge_docs WHERE track_id=?'
      : 'SELECT id, track_id, title, type, tags, source, content FROM knowledge_docs'
  ).all(...(track_id && track_id !== 'all' ? [track_id] : [])) as any[];

  // also include courses as potential matches
  const courses = db.prepare(
    "SELECT id, track_id, title, subtitle, summary FROM courses WHERE status='published' LIMIT 200"
  ).all() as any[];

  const tokens = query.toLowerCase().split(/[\s,，、。;.\/\-]+/).filter(Boolean);
  function score(text: string) {
    const lower = (text || '').toLowerCase();
    let s = 0;
    for (const t of tokens) {
      if (!t) continue;
      const occ = lower.split(t).length - 1;
      s += occ * Math.min(t.length, 4);
    }
    if (lower.includes(query.toLowerCase())) s += 20;
    return s;
  }

  const scoredDocs = rows.map(r => ({
    kind: 'doc' as const,
    id: r.id, track_id: r.track_id, title: r.title, type: r.type, tags: r.tags, source: r.source,
    snippet: (r.content || '').slice(0, 220),
    score: score(`${r.title} ${r.tags} ${r.content}`)
  })).filter(x => x.score > 0);

  const scoredCourses = courses.map(c => ({
    kind: 'course' as const,
    id: c.id, track_id: c.track_id, title: c.title, subtitle: c.subtitle,
    snippet: c.summary || '',
    score: score(`${c.title} ${c.subtitle} ${c.summary}`) + 5
  })).filter(x => x.score > 0);

  const combined = [...scoredDocs, ...scoredCourses].sort((a,b) => b.score - a.score).slice(0, Math.max(limit, 6));

  let final = combined;
  if (llm_rerank && combined.length > 1) {
    try {
      const list = combined.map((c, i) => `[${i}] (${c.kind}) ${c.title} — ${c.snippet?.slice(0,120) || ''}`).join('\n');
      const { text } = await chat([
        { role: 'system', content: '你是OPC平台的智能资料匹配助手。基于用户查询，把候选清单按相关性重新排序，并为每条给出 1 句不超过30字的"why"说明。仅输出 JSON。' },
        { role: 'user', content: `查询：${query}\n候选：\n${list}\n\n请输出 JSON：{"ranked":[{"index":0,"why":"..."}, ...]}，按相关性从高到低，最多 ${limit} 条。` }
      ], { purpose: 'kb_rerank' });
      const m = text.match(/\{[\s\S]+\}/);
      if (m) {
        const parsed = JSON.parse(m[0]);
        if (Array.isArray(parsed.ranked)) {
          final = parsed.ranked.slice(0, limit).map((r: any) => {
            const item = combined[r.index];
            if (!item) return null;
            return { ...item, why: r.why };
          }).filter(Boolean);
        }
      }
    } catch {}
  }

  return ok({ matches: final.slice(0, limit) });
}
