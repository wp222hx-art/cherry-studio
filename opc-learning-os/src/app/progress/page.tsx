'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';

export default function ProgressPage() {
  const [data, setData] = useState<any>(null);
  const [tracks, setTracks] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/progress').then(r=>r.json()).then(d=>d.ok && setData(d));
    fetch('/api/tracks').then(r=>r.json()).then(d=>d.ok && setTracks(d.tracks));
  }, []);

  if (!data) return <Shell><div className="text-[var(--text-muted)]">加载中…</div></Shell>;

  // Radar
  const radarTracks = tracks.filter(t => !t.is_core);
  const radarData = radarTracks.map(t => {
    const r = data.per_track.find((x: any) => x.track_id === t.id);
    return { name: t.name, emoji: t.emoji, pct: r?.total ? Math.round((r.completed / r.total) * 100) : 0 };
  });
  const N = radarData.length || 1;
  const cx = 200, cy = 200, R = 150;
  function pt(i: number, frac: number) {
    const a = (Math.PI*2*i)/N - Math.PI/2;
    return [cx + Math.cos(a)*R*frac, cy + Math.sin(a)*R*frac];
  }
  const polygon = radarData.map((d, i) => pt(i, d.pct/100).join(',')).join(' ');
  const labels = radarData.map((d, i) => pt(i, 1.12));

  return (
    <Shell>
      <h1 className="text-2xl font-bold mb-1">📈 学习进度报告</h1>
      <p className="text-sm text-[var(--text-muted)] mb-5">数据驱动你的学习节奏</p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
        <div className="glass p-4"><div className="text-xs text-[var(--text-muted)]">完成率</div><div className="text-2xl font-bold mt-1">{data.progress_pct}%</div></div>
        <div className="glass p-4"><div className="text-xs text-[var(--text-muted)]">已完成</div><div className="text-2xl font-bold mt-1">{data.completed} <span className="text-sm font-normal text-[var(--text-muted)]">/ {data.total}</span></div></div>
        <div className="glass p-4"><div className="text-xs text-[var(--text-muted)]">连续学习</div><div className="text-2xl font-bold mt-1">🔥 {data.streak} 天</div></div>
        <div className="glass p-4"><div className="text-xs text-[var(--text-muted)]">学习记录</div><div className="text-2xl font-bold mt-1">{data.timeline?.length || 0}</div></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Radar */}
        <div className="glass p-5">
          <h2 className="font-semibold mb-4">🎯 8大赛道完成度雷达</h2>
          <div className="flex items-center justify-center">
            <svg width="400" height="400" viewBox="0 0 400 400">
              {/* grid */}
              {[0.25, 0.5, 0.75, 1].map(f => (
                <polygon key={f} points={radarData.map((_, i) => pt(i, f).join(',')).join(' ')} fill="none" stroke="#25315a" strokeWidth={1} />
              ))}
              {radarData.map((_, i) => {
                const [x, y] = pt(i, 1);
                return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#25315a" strokeWidth={1} />;
              })}
              <polygon points={polygon} fill="rgba(91,140,255,0.25)" stroke="#5b8cff" strokeWidth={2} />
              {labels.map(([x, y], i) => (
                <text key={i} x={x} y={y} fontSize={11} fill="#cfd9ff" textAnchor="middle" dominantBaseline="middle">
                  {radarData[i].emoji} {radarData[i].name}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* per-track bars */}
        <div className="glass p-5">
          <h2 className="font-semibold mb-4">📊 各模块进度</h2>
          <div className="space-y-3">
            {tracks.map(t => {
              const r = data.per_track.find((x: any) => x.track_id === t.id);
              const total = r?.total || 0;
              const done = r?.completed || 0;
              const pct = total ? Math.round((done/total)*100) : 0;
              return (
                <div key={t.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{t.emoji} {t.name}</span>
                    <span className="text-[var(--text-muted)] text-xs">{done} / {total} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-[#0d1428] rounded">
                    <div className="h-full rounded transition-all" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#5b8cff,#8b5cf6,#ec4899)' }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="glass p-5">
        <h2 className="font-semibold mb-4">⏰ 学习时间线</h2>
        {(!data.timeline || data.timeline.length === 0) ? (
          <div className="text-center text-[var(--text-muted)] py-10">还没有学习记录，<Link href="/courses" className="text-[var(--primary)]">快去开始第一堂课</Link>吧！</div>
        ) : (
          <div className="space-y-2">
            {data.timeline.map((t: any) => (
              <div key={t.id} className="glass-soft p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background:'rgba(91,140,255,.18)' }}>
                  {t.type === 'complete' ? '✅' : t.type === 'deploy' ? '🚀' : '📌'}
                </div>
                <div className="flex-1">
                  <div className="text-sm">
                    {t.type === 'complete' ? '完成课时' : t.type === 'deploy' ? '部署智能体' : t.type}：
                    <Link href={t.course_id ? `/courses/${t.course_id}` : '#'} className="font-medium hover:text-[var(--primary)]">{t.detail}</Link>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{new Date(t.created_at).toLocaleString('zh-CN')}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
