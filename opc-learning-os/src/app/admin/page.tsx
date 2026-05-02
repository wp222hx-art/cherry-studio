'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => { fetch('/api/admin/stats').then(r=>r.json()).then(d=>d.ok && setStats(d)); }, []);
  if (!stats) return <Shell><div className="text-[var(--text-muted)]">加载中…</div></Shell>;
  const c = stats.counts;
  return (
    <Shell>
      <h1 className="text-2xl font-bold mb-1">📊 数据总览</h1>
      <p className="text-sm text-[var(--text-muted)] mb-5">OPC Learning OS · 管理控制台</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        <Stat icon="👥" label="总用户" value={c.userCount} accent="#5b8cff" />
        <Stat icon="🎓" label="学员" value={c.memberCount} accent="#8b5cf6" />
        <Stat icon="🧑‍🏫" label="员工/导师" value={c.staffCount} accent="#ec4899" />
        <Stat icon="📚" label="课程总数" value={c.courseCount} accent="#06b6d4" />
        <Stat icon="✨" label="提示词" value={c.promptCount} accent="#10b981" />
        <Stat icon="📖" label="知识资料" value={c.knowledgeCount} accent="#f59e0b" />
        <Stat icon="🤖" label="智能体" value={c.agentCount} accent="#5b8cff" />
        <Stat icon="✅" label="完成总次数" value={c.completionsTotal} accent="#10b981" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <div className="glass p-5 lg:col-span-2">
          <h3 className="font-semibold mb-3">🚀 AI 调用统计</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="glass-soft p-3"><div className="text-xs text-[var(--text-muted)]">总调用</div><div className="text-xl font-bold">{c.aiCallsTotal}</div></div>
            <div className="glass-soft p-3"><div className="text-xs text-[var(--text-muted)]">近7天</div><div className="text-xl font-bold">{c.aiCalls7d}</div></div>
            <div className="glass-soft p-3"><div className="text-xs text-[var(--text-muted)]">输入Token</div><div className="text-xl font-bold">{c.tokensIn}</div></div>
            <div className="glass-soft p-3"><div className="text-xs text-[var(--text-muted)]">输出Token</div><div className="text-xl font-bold">{c.tokensOut}</div></div>
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-4 mb-2">最近 AI 调用</div>
          <div className="max-h-72 overflow-y-auto space-y-1">
            {stats.recent_ai.length === 0 && <div className="text-[var(--text-muted)] text-xs py-4 text-center">暂无</div>}
            {stats.recent_ai.map((r: any) => (
              <div key={r.id} className="flex justify-between text-xs px-3 py-2 border-b border-[var(--line)]">
                <span><span className="tag tag-cyan text-[10px] mr-2">{r.purpose}</span>{r.model}</span>
                <span className="text-[var(--text-muted)]">in:{r.prompt_tokens||0} out:{r.completion_tokens||0} · {new Date(r.created_at).toLocaleString('zh-CN')}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass p-5">
          <h3 className="font-semibold mb-3">🎯 各赛道学员完成度</h3>
          <div className="space-y-3">
            {stats.track_progress.map((t: any) => {
              const total = t.total || 0; const done = t.completed || 0;
              const pct = total ? Math.round((done/total)*100) : 0;
              return (
                <div key={t.id}>
                  <div className="flex justify-between text-sm mb-1"><span>{t.emoji} {t.name}</span><span className="text-xs text-[var(--text-muted)]">{done}/{total}</span></div>
                  <div className="h-2 bg-[#0d1428] rounded">
                    <div className="h-full rounded" style={{width:`${pct}%`,background:'linear-gradient(90deg,#5b8cff,#ec4899)'}} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/admin/users" className="glass p-5 card-hover">👥 <b>用户管理</b><br/><span className="text-xs text-[var(--text-muted)]">学员账户、等级、积分</span></Link>
        <Link href="/admin/courses" className="glass p-5 card-hover">📚 <b>课程管理</b><br/><span className="text-xs text-[var(--text-muted)]">编辑课时、AI 生成内容</span></Link>
        <Link href="/admin/ai-studio" className="glass p-5 card-hover">🤖 <b>AI 内容工坊</b><br/><span className="text-xs text-[var(--text-muted)]">让 AI 帮你写一节课</span></Link>
      </div>
    </Shell>
  );
}

function Stat({ icon, label, value, accent }: any) {
  return (
    <div className="glass p-4 card-hover">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl" style={{ background: `${accent}22`, border: `1px solid ${accent}55` }}>{icon}</div>
        <div>
          <div className="text-xs text-[var(--text-muted)]">{label}</div>
          <div className="text-xl font-bold">{value}</div>
        </div>
      </div>
    </div>
  );
}
