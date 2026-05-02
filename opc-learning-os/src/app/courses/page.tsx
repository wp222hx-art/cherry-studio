'use client';
import { useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Shell from '@/components/Shell';

function CoursesInner() {
  const sp = useSearchParams();
  const initial = sp.get('track') || 'all';
  const [tracks, setTracks] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [active, setActive] = useState<string>(initial);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/tracks').then(r => r.json()).then(d => d.ok && setTracks(d.tracks));
  }, []);
  useEffect(() => {
    const url = new URL('/api/courses', window.location.origin);
    if (active && active !== 'all') url.searchParams.set('track', active);
    if (search) url.searchParams.set('q', search);
    fetch(url.toString()).then(r => r.json()).then(d => d.ok && setCourses(d.courses));
  }, [active, search]);

  const groups = useMemo(() => {
    const map: Record<string, any[]> = {};
    for (const c of courses) {
      const key = `${c.track_id}-${c.stage}`;
      if (!map[key]) map[key] = [];
      map[key].push(c);
    }
    return map;
  }, [courses]);

  const stageNames = ['通用基础', '认知破局', '平台实操', '行业深化', '变现实战'];

  return (
    <Shell>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold">📚 课程体系</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">通用基础 + 8大行业赛道 · 4阶段递进式学习</p>
        </div>
        <input className="input max-w-xs" placeholder="🔍 搜索课程..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {/* Track filter */}
      <div className="glass p-3 mb-5 flex flex-wrap gap-2">
        <FilterBtn active={active==='all'} onClick={()=>setActive('all')} label="全部赛道" />
        {tracks.map(t => (
          <FilterBtn key={t.id} active={active===t.id} onClick={()=>setActive(t.id)} label={`${t.emoji} ${t.name}`} />
        ))}
      </div>

      {Object.keys(groups).length === 0 && (
        <div className="glass p-10 text-center text-[var(--text-muted)]">暂无课程</div>
      )}

      {Object.entries(groups).map(([key, list]) => {
        const [trackId, stageStr] = key.split('-');
        const stage = Number(stageStr);
        const tr = tracks.find(t => t.id === trackId);
        return (
          <div key={key} className="glass p-5 mb-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <div className="text-xl">{tr?.emoji}</div>
                <div>
                  <div className="font-semibold">{tr?.name} · 第{stage}阶段「{stageNames[stage]}」</div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">{tr?.revenue_formula}</div>
                </div>
              </div>
              <span className="tag">{list.length} 课时</span>
            </div>
            <div className="grid-cards">
              {list.map((c: any) => {
                const done = c.progress?.completed;
                const pct = c.progress?.progress_pct || 0;
                return (
                  <Link key={c.id} href={`/courses/${c.id}`} className="glass-soft p-4 card-hover block">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-2xl">{c.cover_emoji}</div>
                      <div className="flex gap-1">
                        {c.auto_generated ? <span className="tag tag-cyan">AI</span> : <span className="tag tag-accent">精品</span>}
                        {done && <span className="tag tag-green">✓</span>}
                      </div>
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mb-1">{c.id}</div>
                    <div className="font-semibold mb-1 line-clamp-2">{c.title}</div>
                    {c.subtitle && <div className="text-xs text-[var(--text-muted)] mb-2 line-clamp-1">{c.subtitle}</div>}
                    <div className="text-[11px] text-[var(--text-muted)] mb-2">{c.duration_min} 分钟</div>
                    {pct > 0 && (
                      <div className="h-1 bg-[#0d1428] rounded">
                        <div className="h-full rounded" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#5b8cff,#ec4899)' }} />
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </Shell>
  );
}

function FilterBtn({ active, onClick, label }: any) {
  return (
    <button onClick={onClick} className={`btn btn-sm ${active ? 'btn-primary' : ''}`}>{label}</button>
  );
}

export default function CoursesPage() {
  return <Suspense fallback={null}><CoursesInner /></Suspense>;
}
