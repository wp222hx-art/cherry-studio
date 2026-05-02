'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';

/**
 * PC-strong Knowledge Library:
 * - left: tracks + types filter, doc list (200+ scrollable)
 * - center: detail view (full markdown-like rendering)
 * - right: AI smart-match + relevant courses + tag cloud
 */
export default function LibraryPage() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [docs, setDocs] = useState<any[]>([]);
  const [active, setActive] = useState<any>(null);
  const [track, setTrack] = useState('all');
  const [q, setQ] = useState('');
  const [matchQ, setMatchQ] = useState('');
  const [matches, setMatches] = useState<any[]>([]);
  const [matching, setMatching] = useState(false);

  useEffect(() => { fetch('/api/tracks').then(r=>r.json()).then(d=>d.ok && setTracks(d.tracks)); }, []);
  useEffect(() => {
    const url = new URL('/api/knowledge', window.location.origin);
    if (track !== 'all') url.searchParams.set('track', track);
    if (q) url.searchParams.set('q', q);
    fetch(url.toString()).then(r=>r.json()).then(d=>{ if(d.ok){ setDocs(d.docs); if(d.docs.length>0 && !active) loadFull(d.docs[0].id); } });
  }, [track, q]);

  async function loadFull(id: number) {
    const d = await fetch(`/api/knowledge/${id}`).then(r=>r.json());
    if (d.ok) setActive(d.doc);
  }

  async function doMatch() {
    if (!matchQ.trim()) return;
    setMatching(true); setMatches([]);
    try {
      const r = await fetch('/api/knowledge/match', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: matchQ, track_id: track, limit: 8, llm_rerank: true })
      });
      const d = await r.json();
      if (d.ok) setMatches(d.matches);
    } finally { setMatching(false); }
  }

  function trackEmoji(id: string) { return tracks.find(t=>t.id===id)?.emoji || '📂'; }
  function trackName(id: string) { return tracks.find(t=>t.id===id)?.name || id; }

  const tagCloud = (() => {
    const map: Record<string, number> = {};
    for (const d of docs) {
      const tags = (d.tags || '').split(/[,，;]/).map((s: string) => s.trim()).filter(Boolean);
      for (const t of tags) map[t] = (map[t] || 0) + 1;
    }
    return Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0, 18);
  })();

  return (
    <Shell>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1 className="text-2xl font-bold">📖 智能资料库</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">{docs.length} 份学习材料 · AI 语义重排序 · 跨课程一键定位</p>
        </div>
        <input className="input max-w-xs" placeholder="🔍 搜索资料..." value={q} onChange={e=>setQ(e.target.value)} />
      </div>

      <div className="glass p-3 mb-4 flex flex-wrap gap-2">
        <button onClick={()=>setTrack('all')} className={`btn btn-sm ${track==='all'?'btn-primary':''}`}>全部赛道</button>
        {tracks.map(t => <button key={t.id} onClick={()=>setTrack(t.id)} className={`btn btn-sm ${track===t.id?'btn-primary':''}`}>{t.emoji} {t.name}</button>)}
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* List */}
        <div className="col-span-12 lg:col-span-3">
          <div className="glass p-3 max-h-[78vh] overflow-y-auto">
            <div className="text-xs text-[var(--text-muted)] mb-2 px-1">📚 资料列表（{docs.length}）</div>
            {docs.length === 0 && <div className="text-xs text-[var(--text-muted)] p-4 text-center">暂无资料</div>}
            <div className="space-y-1">
              {docs.map(d => (
                <button key={d.id} onClick={()=>loadFull(d.id)}
                  className={`w-full text-left p-2.5 rounded-lg border ${active?.id===d.id ? 'border-[var(--primary)] bg-[rgba(91,140,255,0.1)]' : 'border-transparent hover:bg-[rgba(91,140,255,0.06)]'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="tag tag-cyan text-[10px]">{trackEmoji(d.track_id)} {trackName(d.track_id)}</span>
                    <span className="tag text-[10px]">{d.type}</span>
                  </div>
                  <div className="text-[13px] font-medium leading-tight">{d.title}</div>
                  <div className="text-[11px] text-[var(--text-muted)] line-clamp-2 mt-1">{d.preview}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Detail */}
        <div className="col-span-12 lg:col-span-6">
          {!active ? (
            <div className="glass p-10 text-center text-[var(--text-muted)]">选择一份资料查看详情</div>
          ) : (
            <div className="glass p-6 max-h-[78vh] overflow-y-auto">
              <div className="flex items-center gap-2 mb-2">
                <span className="tag tag-cyan">{trackEmoji(active.track_id)} {trackName(active.track_id)}</span>
                <span className="tag">{active.type}</span>
                {(active.tags || '').split(/[,，;]/).filter(Boolean).slice(0, 4).map((t: string) => <span key={t} className="tag tag-accent">#{t.trim()}</span>)}
              </div>
              <h2 className="text-xl font-bold mb-1">{active.title}</h2>
              <div className="text-xs text-[var(--text-muted)] mb-4">来源：{active.source || '—'} · {new Date(active.created_at).toLocaleDateString('zh-CN')}</div>
              <div className="lc-body whitespace-pre-line">{active.content}</div>
            </div>
          )}
        </div>

        {/* Right side: smart match */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <div className="glass p-4">
            <div className="font-semibold mb-2">🧠 AI 智能匹配</div>
            <p className="text-[11px] text-[var(--text-muted)] mb-2">输入你的问题，平台会从所有资料 + 课程中找最相关的内容并 AI 重排序。</p>
            <textarea className="input textarea" style={{minHeight:80}} placeholder="例如：电商怎么用AI智能体提升转化率？" value={matchQ} onChange={e=>setMatchQ(e.target.value)} />
            <button onClick={doMatch} className="btn btn-primary w-full justify-center mt-2" disabled={matching}>{matching ? '匹配中…' : '🚀 开始匹配'}</button>
            {matches.length > 0 && (
              <div className="mt-3 space-y-2">
                {matches.map((m, i) => (
                  <div key={i} className="glass-soft p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <span className="tag tag-cyan text-[10px]">{m.kind === 'doc' ? '资料' : '课程'}</span>
                      <span className="tag text-[10px]">{trackEmoji(m.track_id)}</span>
                    </div>
                    <div className="text-[12px] font-medium">{m.title}</div>
                    {m.why && <div className="text-[11px] text-[var(--cyan)] mt-1">💡 {m.why}</div>}
                    <div className="text-[10px] text-[var(--text-muted)] line-clamp-2 mt-1">{m.snippet}</div>
                    {m.kind === 'course' ? (
                      <Link href={`/courses/${m.id}`} className="text-[11px] text-[var(--primary)]">前往课程 →</Link>
                    ) : (
                      <button onClick={()=>loadFull(m.id)} className="text-[11px] text-[var(--primary)]">查看资料 →</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass p-4">
            <div className="font-semibold mb-2">🏷️ 热门标签</div>
            <div className="flex flex-wrap gap-1">
              {tagCloud.map(([t, n]) => (
                <button key={t} onClick={()=>setQ(t)} className="tag tag-accent text-[11px]">#{t} <span className="opacity-60">({n})</span></button>
              ))}
              {tagCloud.length === 0 && <div className="text-[11px] text-[var(--text-muted)]">暂无标签</div>}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
