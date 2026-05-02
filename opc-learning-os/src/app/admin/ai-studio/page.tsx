'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';
import CourseRenderer from '@/components/CourseRenderer';

/**
 * Admin AI content studio — let admin describe a lesson topic;
 * the LLM produces full structured course content (blocks + quiz + homework),
 * with a live preview before saving to DB.
 */
export default function AIStudio() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [trackId, setTrackId] = useState('core');
  const [stage, setStage] = useState(0);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [focus, setFocus] = useState('');

  const [busy, setBusy] = useState(false);
  const [payload, setPayload] = useState<any>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => { fetch('/api/tracks').then(r=>r.json()).then(d=>d.ok && setTracks(d.tracks)); }, []);

  async function generate(saveDirect = false) {
    if (!title.trim()) return alert('请填写课程标题');
    setBusy(true); setPayload(null); setSavedId(null);
    try {
      const r = await fetch('/api/ai/generate-course', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          track_id: trackId, stage, title, subtitle, focus,
          target: saveDirect ? 'save' : 'preview'
        })
      });
      const d = await r.json();
      if (d.ok) {
        setPayload(d.payload);
        if (d.saved_id) setSavedId(d.saved_id);
      } else alert(d.error);
    } finally { setBusy(false); }
  }

  async function save() {
    if (!payload) return;
    const r = await fetch('/api/ai/generate-course', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ track_id: trackId, stage, title, subtitle, focus, target: 'save' })
    });
    const d = await r.json();
    if (d.ok) { setSavedId(d.saved_id); alert('✅ 已保存为新课程：' + d.saved_id); }
    else alert(d.error);
  }

  return (
    <Shell>
      <h1 className="text-2xl font-bold mb-1">🤖 AI 内容工坊</h1>
      <p className="text-sm text-[var(--text-muted)] mb-5">告诉 AI 课程主题，自动生成完整图文课程 + Quiz + 作业 → 一键发布到学员端</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass p-5">
          <h3 className="font-semibold mb-3">📝 课程信息</h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">所属赛道</label>
                <select className="input" value={trackId} onChange={e=>setTrackId(e.target.value)}>
                  {tracks.map(t => <option key={t.id} value={t.id}>{t.emoji} {t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">阶段</label>
                <select className="input" value={stage} onChange={e=>setStage(Number(e.target.value))}>
                  <option value={0}>0 · 通用基础</option>
                  <option value={1}>1 · 认知破局</option>
                  <option value={2}>2 · 平台实操</option>
                  <option value={3}>3 · 行业深化</option>
                  <option value={4}>4 · 变现实战</option>
                </select>
              </div>
            </div>
            <div><label className="label">课程标题</label><input className="input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="例如：AI驱动的电商客服SOP" /></div>
            <div><label className="label">副标题</label><input className="input" value={subtitle} onChange={e=>setSubtitle(e.target.value)} placeholder="例如：30秒首响 / 90秒解决 / 周复盘" /></div>
            <div><label className="label">学习焦点（用一段话告诉 AI 你想让学员学到什么）</label>
              <textarea className="input textarea" value={focus} onChange={e=>setFocus(e.target.value)}
                placeholder="例如：让学员理解电商客服的核心 KPI，掌握用 OPC 平台搭建客服智能体的 5 步法，并能完成一次 Bad Case 复盘。" />
            </div>
            <div className="flex gap-2">
              <button onClick={()=>generate(false)} className="btn btn-primary" disabled={busy}>{busy ? '🤖 生成中…' : '🚀 生成预览'}</button>
              <button onClick={()=>generate(true)} className="btn btn-accent" disabled={busy}>⚡ 生成并保存</button>
            </div>
            {savedId && (
              <div className="glass-soft p-3 text-sm">
                ✅ 已保存：<span className="font-mono">{savedId}</span>
                <Link href={`/admin/courses/${savedId}`} className="ml-3 text-[var(--primary)]">前往编辑 →</Link>
                <Link href={`/courses/${savedId}`} className="ml-3 text-[var(--cyan)]">学员端预览 →</Link>
              </div>
            )}
          </div>
        </div>

        <div className="glass p-5 max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">📖 实时预览</h3>
            {payload && !savedId && <button onClick={save} className="btn btn-sm btn-primary">💾 保存为新课程</button>}
          </div>
          {!payload ? (
            <div className="text-center text-[var(--text-muted)] py-16">填写课程信息后点击"生成预览"</div>
          ) : (
            <>
              <CourseRenderer blocks={payload.blocks || []} />
              {payload.quiz?.length > 0 && (
                <div className="mt-5 p-4 glass-soft">
                  <div className="font-semibold mb-2">📋 知识检测</div>
                  {payload.quiz.map((q: any, i: number) => (
                    <div key={i} className="text-sm mb-2">
                      <div className="font-medium">{i+1}. {q.q}</div>
                      <ul className="ml-5 text-xs text-[var(--text-muted)]">{q.options?.map((o: string, oi: number) => <li key={oi} className={oi===q.answer ? 'text-green-400' : ''}>{String.fromCharCode(65+oi)}. {o}</li>)}</ul>
                    </div>
                  ))}
                </div>
              )}
              {payload.homework && (
                <div className="mt-3 p-4 glass-soft">
                  <div className="font-semibold mb-2">✅ 课后作业</div>
                  <div className="text-sm mb-2">{payload.homework.description}</div>
                  <ol className="lc-list">{payload.homework.steps?.map((s: string, i: number) => <li key={i}>{s}</li>)}</ol>
                  <div className="mt-2 text-xs text-[var(--text-muted)]">CheckList: {(payload.homework.checklist || []).join(' · ')}</div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}
