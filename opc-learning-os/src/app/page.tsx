'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';

export default function Dashboard() {
  const [me, setMe] = useState<any>(null);
  const [tracks, setTracks] = useState<any[]>([]);
  const [progress, setProgress] = useState<any>(null);
  const [coreCourses, setCoreCourses] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => d.ok && setMe(d.user));
    fetch('/api/tracks').then(r => r.json()).then(d => d.ok && setTracks(d.tracks));
    fetch('/api/progress').then(r => r.json()).then(d => d.ok && setProgress(d));
    fetch('/api/courses?track=core').then(r => r.json()).then(d => d.ok && setCoreCourses(d.courses));
  }, []);

  const greet = (() => {
    const h = new Date().getHours();
    if (h < 6) return '夜深了';
    if (h < 12) return '早上好';
    if (h < 18) return '下午好';
    return '晚上好';
  })();

  const pct = progress?.progress_pct || 0;
  const circumference = 2 * Math.PI * 70;
  const offset = circumference - (pct / 100) * circumference;

  // last lesson to continue
  const lastTimeline = progress?.timeline?.[0];

  return (
    <Shell>
      {/* Welcome */}
      <div className="glass p-6 mb-6 fadein">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-sm text-[var(--text-muted)] mb-1">{greet}，欢迎回来 👋</div>
            <h1 className="text-2xl font-bold">{me?.full_name || '同学'}，让我们继续打造你的<span className="gradient-text">「一人公司」</span></h1>
            <p className="text-[var(--text-muted)] mt-2 text-sm">一个人 + AI工具 = 一个完整的内容/服务工作室</p>
          </div>
          <div className="flex gap-2">
            {lastTimeline && (
              <Link href={`/courses/${lastTimeline.course_id}`} className="btn btn-primary">▶ 继续上次学习</Link>
            )}
            <Link href="/courses" className="btn">浏览全部课程</Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="总课时数" value={progress?.total ?? '-'} icon="📚" color="#5b8cff" />
        <StatCard label="已完成课时" value={progress?.completed ?? '-'} icon="✅" color="#10b981" />
        <StatCard label="行业赛道" value={tracks.filter(t=>!t.is_core).length || 0} icon="🎯" color="#ec4899" />
        <StatCard label="连续学习" value={`${progress?.streak ?? 0} 天`} icon="🔥" color="#f59e0b" />
      </div>

      {/* Progress + Tracks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="glass p-6 lg:col-span-1">
          <div className="text-sm text-[var(--text-muted)] mb-3">总学习进度</div>
          <div className="flex items-center justify-center my-3">
            <svg width="180" height="180" viewBox="0 0 180 180">
              <defs>
                <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#5b8cff" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
              <circle cx="90" cy="90" r="70" fill="none" className="ring-bg" strokeWidth="14" />
              <circle cx="90" cy="90" r="70" fill="none" className="ring-fg" strokeWidth="14" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90 90 90)" />
              <text x="90" y="92" textAnchor="middle" fontSize="36" fontWeight="700" fill="#fff">{pct}%</text>
              <text x="90" y="115" textAnchor="middle" fontSize="12" fill="#8a9ac2">完成度</text>
            </svg>
          </div>
          <div className="text-center text-[12px] text-[var(--text-muted)]">
            已完成 {progress?.completed || 0} / {progress?.total || 0} 课时
          </div>
        </div>

        <div className="glass p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-[var(--text-muted)]">8 大行业赛道</div>
            <Link href="/courses" className="text-xs text-[var(--primary)]">查看全部 →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {tracks.filter(t => !t.is_core).map(t => {
              const tp = progress?.per_track?.find((p: any) => p.track_id === t.id);
              const trackPct = tp?.total ? Math.round((tp.completed / tp.total) * 100) : 0;
              return (
                <Link key={t.id} href={`/courses?track=${t.id}`} className="glass-soft p-3 card-hover block">
                  <div className="text-xl mb-1">{t.emoji}</div>
                  <div className="text-[13px] font-medium truncate">{t.name}</div>
                  <div className="h-1.5 mt-2 bg-[#0d1428] rounded">
                    <div className="h-full rounded" style={{ width: `${trackPct}%`, background: 'linear-gradient(90deg,#5b8cff,#ec4899)' }} />
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-1">{tp?.completed || 0} / {tp?.total || 0}</div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Core courses */}
      <div className="glass p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">🎯 必修基础课程（C01-C05）</h2>
          <span className="tag tag-accent">通用基础 · 5课时</span>
        </div>
        <div className="grid-cards">
          {coreCourses.map((c: any) => {
            const done = c.progress?.completed;
            return (
              <Link key={c.id} href={`/courses/${c.id}`} className="glass-soft p-4 card-hover block">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-2xl">{c.cover_emoji}</div>
                  {done ? <span className="tag tag-green">已完成</span> : <span className="tag">{c.duration_min}分钟</span>}
                </div>
                <div className="font-semibold mb-1">{c.id} · {c.title}</div>
                <div className="text-xs text-[var(--text-muted)] line-clamp-2">{c.summary}</div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <QuickAction href="/models" icon="🌐" label="大模型体验中心" />
        <QuickAction href="/ai-lab" icon="🤖" label="进入 AI 工坊" />
        <QuickAction href="/prompts" icon="✨" label="打开提示词库" />
        <QuickAction href="/library" icon="📖" label="智能资料库" />
        <QuickAction href="/progress" icon="📈" label="学习进度报告" />
      </div>
    </Shell>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: any; icon: string; color: string }) {
  return (
    <div className="glass p-5 card-hover">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl" style={{ background: `${color}22`, border: `1px solid ${color}55` }}>{icon}</div>
        <div className="text-sm text-[var(--text-muted)]">{label}</div>
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
function QuickAction({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link href={href} className="glass p-5 card-hover flex items-center gap-3">
      <div className="text-2xl">{icon}</div>
      <div className="font-medium">{label}</div>
    </Link>
  );
}
