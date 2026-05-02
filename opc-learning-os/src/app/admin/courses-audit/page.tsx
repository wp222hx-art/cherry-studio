'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import Link from 'next/link';

interface Report {
  id: string;
  track_id: string;
  stage: number;
  title: string;
  auto_generated: number;
  status: string;
  score: number;
  ok: boolean;
  stats: {
    block_count: number;
    block_types: Record<string, number>;
    quiz_count: number;
    homework: boolean;
    word_count: number;
    estimated_minutes: number;
  };
  error_count: number;
  warning_count: number;
  info_count: number;
  issues: { level: string; field: string; message: string }[];
}

interface Summary {
  total: number;
  passing: number;
  avg_score: number;
  error_courses: number;
  buckets: { excellent: number; good: number; fair: number; poor: number };
}

export default function CoursesAuditPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [tracks, setTracks] = useState<any[]>([]);
  const [track, setTrack] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/tracks').then(r => r.json()).then(d => d.ok && setTracks(d.tracks));
  }, []);

  function load() {
    setLoading(true);
    const url = new URL('/api/admin/courses-audit', window.location.origin);
    if (track) url.searchParams.set('track', track);
    if (minScore) url.searchParams.set('min_score', String(minScore));
    fetch(url.toString())
      .then(r => r.json())
      .then(d => {
        if (d.ok) {
          setReports(d.reports);
          setSummary(d.summary);
        }
        setLoading(false);
      });
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [track, minScore]);

  return (
    <Shell>
      <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold">🔬 课程结构与质量审核</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">基于 8-block schema 与 quiz/homework 校验，扫描全部课程的结构性问题与得分。</p>
        </div>
        <button onClick={load} className="btn">{loading ? '审核中…' : '🔄 重新扫描'}</button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
          <Stat label="总课程数" value={summary.total} icon="📚" />
          <Stat label="通过课程" value={summary.passing} icon="✅" color="#10b981" />
          <Stat label="存在 error" value={summary.error_courses} icon="❗" color="#ef4444" />
          <Stat label="平均得分" value={summary.avg_score + ' 分'} icon="🎯" color="#5b8cff" />
          <Stat
            label="质量分布"
            value={`优${summary.buckets.excellent} / 良${summary.buckets.good} / 中${summary.buckets.fair} / 差${summary.buckets.poor}`}
            icon="📊"
            color="#ec4899"
          />
        </div>
      )}

      <div className="glass p-3 mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-[var(--text-muted)] px-2">赛道：</span>
        <button onClick={() => setTrack('')} className={`btn btn-sm ${track === '' ? 'btn-primary' : ''}`}>全部</button>
        {tracks.map(t => (
          <button key={t.id} onClick={() => setTrack(t.id)} className={`btn btn-sm ${track === t.id ? 'btn-primary' : ''}`}>
            {t.emoji} {t.name}
          </button>
        ))}
        <span className="text-xs text-[var(--text-muted)] px-2 ml-3">最低分：</span>
        <input
          type="number"
          className="input max-w-[80px]"
          value={minScore}
          onChange={e => setMinScore(Number(e.target.value) || 0)}
        />
      </div>

      <div className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[rgba(91,140,255,0.06)] text-xs text-[var(--text-muted)]">
              <tr>
                <th className="text-left px-3 py-2 w-16">ID</th>
                <th className="text-left px-3 py-2">课程</th>
                <th className="text-left px-3 py-2 w-20">得分</th>
                <th className="text-left px-3 py-2 w-32">问题统计</th>
                <th className="text-left px-3 py-2 w-32">block 结构</th>
                <th className="text-left px-3 py-2 w-24">quiz / 作业</th>
                <th className="text-left px-3 py-2 w-28">操作</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <>
                  <tr key={r.id} className="border-t border-[var(--line)] hover:bg-[rgba(91,140,255,0.04)]">
                    <td className="px-3 py-2 font-mono text-xs">{r.id}</td>
                    <td className="px-3 py-2">
                      <div className="font-medium">{r.title}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {r.track_id} · stage {r.stage}
                        {!!r.auto_generated && <span className="tag tag-orange ml-1 text-[10px]">AI</span>}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <ScoreBadge score={r.score} />
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {r.error_count > 0 && <span className="tag text-[10px] text-red-400 mr-1">err {r.error_count}</span>}
                      {r.warning_count > 0 && <span className="tag tag-orange text-[10px] mr-1">warn {r.warning_count}</span>}
                      {r.info_count > 0 && <span className="tag tag-cyan text-[10px]">info {r.info_count}</span>}
                      {r.error_count + r.warning_count + r.info_count === 0 && <span className="tag tag-green text-[10px]">完美</span>}
                    </td>
                    <td className="px-3 py-2 text-[11px] text-[var(--text-muted)]">
                      {r.stats.block_count} 块 · {r.stats.word_count} 字
                    </td>
                    <td className="px-3 py-2 text-[11px] text-[var(--text-muted)]">
                      Q×{r.stats.quiz_count} · {r.stats.homework ? '✅' : '—'}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      <button onClick={() => setOpenId(openId === r.id ? null : r.id)} className="btn btn-sm">
                        {openId === r.id ? '收起' : '详情'}
                      </button>
                      <Link href={`/admin/courses/${r.id}`} className="btn btn-sm ml-1">编辑</Link>
                    </td>
                  </tr>
                  {openId === r.id && (
                    <tr key={r.id + '-d'} className="border-t border-[var(--line)] bg-[rgba(13,20,40,0.4)]">
                      <td colSpan={7} className="px-5 py-3">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs text-[var(--text-muted)] mb-2">block 类型分布</div>
                            <div className="flex flex-wrap gap-1">
                              {Object.entries(r.stats.block_types).map(([k, v]) => (
                                <span key={k} className="tag text-[11px]">
                                  {k} ×{v}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-[var(--text-muted)] mb-2">问题列表（{r.issues.length}）</div>
                            <div className="space-y-1 max-h-60 overflow-y-auto">
                              {r.issues.map((it, i) => (
                                <div key={i} className="text-[11px] flex gap-2">
                                  <span
                                    className={`tag text-[10px] ${
                                      it.level === 'error' ? 'text-red-400' : it.level === 'warning' ? 'tag-orange' : 'tag-cyan'
                                    }`}
                                  >
                                    {it.level}
                                  </span>
                                  <span className="font-mono text-[var(--text-muted)]">{it.field}</span>
                                  <span>{it.message}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {reports.length === 0 && (
                <tr><td colSpan={7} className="text-center text-[var(--text-muted)] py-12">暂无数据</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 90 ? '#10b981' : score >= 75 ? '#5b8cff' : score >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div className="font-bold" style={{ color }}>
      {score}
    </div>
  );
}

function Stat({ label, value, icon, color = '#5b8cff' }: { label: string; value: any; icon: string; color?: string }) {
  return (
    <div className="glass p-4">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-8 h-8 rounded flex items-center justify-center" style={{ background: `${color}22`, border: `1px solid ${color}55` }}>
          {icon}
        </div>
        <div className="text-xs text-[var(--text-muted)]">{label}</div>
      </div>
      <div className="text-lg font-bold">{value}</div>
    </div>
  );
}
