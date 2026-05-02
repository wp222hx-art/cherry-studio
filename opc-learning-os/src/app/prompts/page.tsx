'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';

const CATS = [
  { v: 'all', l: '全部' },
  { v: 'service', l: '客服话术' },
  { v: 'content', l: '内容创作' },
  { v: 'sales', l: '销售转化' },
  { v: 'analysis', l: '数据分析' },
  { v: 'marketing', l: '营销推广' }
];

export default function PromptsPage() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [prompts, setPrompts] = useState<any[]>([]);
  const [track, setTrack] = useState('all');
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    fetch('/api/tracks').then(r => r.json()).then(d => d.ok && setTracks(d.tracks));
  }, []);

  useEffect(() => {
    const url = new URL('/api/prompts', window.location.origin);
    if (track !== 'all') url.searchParams.set('track', track);
    if (cat !== 'all') url.searchParams.set('category', cat);
    if (q) url.searchParams.set('q', q);
    fetch(url.toString()).then(r => r.json()).then(d => d.ok && setPrompts(d.prompts));
  }, [track, cat, q]);

  async function copy(p: any) {
    await navigator.clipboard.writeText(p.body);
    fetch(`/api/prompts/${p.id}`, { method: 'POST' });
    alert('✅ 已复制到剪贴板');
  }
  function useInLab(p: any) {
    sessionStorage.setItem('opc_prompt_to_use', JSON.stringify(p));
    window.location.href = '/ai-lab';
  }

  const trackName = (id: string) => tracks.find(t=>t.id===id)?.name || id;
  const trackEmoji = (id: string) => tracks.find(t=>t.id===id)?.emoji || '📂';

  return (
    <Shell>
      <h1 className="text-2xl font-bold mb-1">✨ 行业提示词库</h1>
      <p className="text-sm text-[var(--text-muted)] mb-5">{prompts.length} 条精选提示词 · 9 行业 × 5 类别 · 可一键复制或加载到 AI 工坊</p>

      <div className="glass p-3 mb-4 flex flex-wrap gap-2 items-center">
        <input className="input max-w-xs" placeholder="🔍 搜索提示词..." value={q} onChange={e=>setQ(e.target.value)} />
        <span className="text-xs text-[var(--text-muted)] ml-3">行业：</span>
        <button onClick={()=>setTrack('all')} className={`btn btn-sm ${track==='all'?'btn-primary':''}`}>全部</button>
        {tracks.map(t => <button key={t.id} onClick={()=>setTrack(t.id)} className={`btn btn-sm ${track===t.id?'btn-primary':''}`}>{t.emoji} {t.name}</button>)}
      </div>
      <div className="glass p-3 mb-5 flex flex-wrap gap-2 items-center">
        <span className="text-xs text-[var(--text-muted)]">类别：</span>
        {CATS.map(c => <button key={c.v} onClick={()=>setCat(c.v)} className={`btn btn-sm ${cat===c.v?'btn-accent':''}`}>{c.l}</button>)}
      </div>

      <div className="grid-cards">
        {prompts.map(p => (
          <div key={p.id} className="glass p-4 card-hover">
            <div className="flex items-center gap-2 mb-2">
              <span className="tag">{trackEmoji(p.track_id)} {trackName(p.track_id)}</span>
              <span className="tag tag-accent">{CATS.find(c=>c.v===p.category)?.l || p.category}</span>
            </div>
            <h3 className="font-semibold mb-2">{p.title}</h3>
            <div className="text-xs text-[var(--text-muted)] line-clamp-4 whitespace-pre-line bg-[#0d1428] border border-[var(--line)] rounded p-2 mb-3 min-h-[80px]">{p.body}</div>
            <div className="flex gap-2 text-xs">
              <button onClick={()=>copy(p)} className="btn btn-sm flex-1 justify-center">📋 复制</button>
              <button onClick={()=>useInLab(p)} className="btn btn-sm btn-primary flex-1 justify-center">🚀 用于工坊</button>
            </div>
          </div>
        ))}
      </div>

      {prompts.length === 0 && <div className="glass p-10 text-center text-[var(--text-muted)]">暂无提示词</div>}
    </Shell>
  );
}
