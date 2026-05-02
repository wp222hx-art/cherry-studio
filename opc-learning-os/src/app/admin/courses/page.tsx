'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';

export default function AdminCourses() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [track, setTrack] = useState('all');
  const [q, setQ] = useState('');

  function load() {
    const url = new URL('/api/courses', window.location.origin);
    if (track !== 'all') url.searchParams.set('track', track);
    if (q) url.searchParams.set('q', q);
    fetch(url.toString()).then(r=>r.json()).then(d=>d.ok && setCourses(d.courses));
  }
  useEffect(() => { fetch('/api/tracks').then(r=>r.json()).then(d=>d.ok && setTracks(d.tracks)); }, []);
  useEffect(load, [track, q]);

  return (
    <Shell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">📚 课程管理</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">编辑课时内容 · 共 {courses.length} 课</p>
        </div>
        <div className="flex gap-2">
          <input className="input max-w-xs" placeholder="搜索课程..." value={q} onChange={e=>setQ(e.target.value)} />
          <Link href="/admin/ai-studio" className="btn btn-accent">🤖 AI 生成新课</Link>
        </div>
      </div>

      <div className="glass p-3 mb-4 flex flex-wrap gap-2">
        <button onClick={()=>setTrack('all')} className={`btn btn-sm ${track==='all'?'btn-primary':''}`}>全部</button>
        {tracks.map(t => <button key={t.id} onClick={()=>setTrack(t.id)} className={`btn btn-sm ${track===t.id?'btn-primary':''}`}>{t.emoji} {t.name}</button>)}
      </div>

      <div className="glass overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#0d1428]">
            <tr className="text-left text-xs text-[var(--text-muted)]">
              <th className="p-3">ID</th><th>赛道</th><th>阶段</th><th>标题</th><th>时长</th><th>类型</th><th>状态</th><th className="text-right p-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(c => {
              const tr = tracks.find(t=>t.id===c.track_id);
              return (
                <tr key={c.id} className="border-t border-[var(--line)] hover:bg-[rgba(91,140,255,0.05)]">
                  <td className="p-3 text-xs text-[var(--text-muted)]">{c.id}</td>
                  <td>{tr?.emoji} {tr?.name}</td>
                  <td>第{c.stage}阶</td>
                  <td>{c.cover_emoji} {c.title}</td>
                  <td>{c.duration_min}分钟</td>
                  <td>{c.auto_generated ? <span className="tag tag-cyan">AI</span> : <span className="tag tag-accent">精品</span>}</td>
                  <td>{c.status==='published' ? <span className="tag tag-green">已发布</span> : <span className="tag">{c.status}</span>}</td>
                  <td className="text-right p-3 space-x-2">
                    <Link href={`/admin/courses/${c.id}`} className="text-[var(--primary)] text-xs">编辑</Link>
                    <Link href={`/courses/${c.id}`} className="text-xs text-[var(--cyan)]">预览</Link>
                  </td>
                </tr>
              );
            })}
            {courses.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-[var(--text-muted)]">暂无课程</td></tr>}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
