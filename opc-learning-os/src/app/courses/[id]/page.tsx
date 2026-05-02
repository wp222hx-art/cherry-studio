'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Shell from '@/components/Shell';
import CourseRenderer from '@/components/CourseRenderer';

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [nav, setNav] = useState<any>({ prev: null, next: null });
  const [progress, setProgress] = useState<any>(null);
  const [tab, setTab] = useState<'content' | 'notes' | 'tutor' | 'quiz'>('content');

  // notes
  const [notes, setNotes] = useState<any[]>([]);
  const [noteInput, setNoteInput] = useState('');
  // tutor
  const [chat, setChat] = useState<{ role: 'user'|'assistant'; content: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  // quiz
  const [quizAns, setQuizAns] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  // homework
  const [hwChecks, setHwChecks] = useState<Record<number, boolean>>({});

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  async function load() {
    const d = await fetch(`/api/courses/${id}`).then(r => r.json());
    if (!d.ok) return;
    setCourse(d.course); setNav(d.nav); setProgress(d.progress);
    const ns = await fetch(`/api/notes?course_id=${id}`).then(r => r.json());
    if (ns.ok) setNotes(ns.notes);
    setChat([]); setQuizAns({}); setQuizSubmitted(false); setHwChecks({});
  }

  async function markComplete() {
    await fetch('/api/progress', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ course_id: id, completed: true, progress_pct: 100 })
    });
    setProgress({ ...(progress || {}), completed: 1, progress_pct: 100 });
    alert('🎉 已标记完成！');
  }

  async function addNote() {
    if (!noteInput.trim()) return;
    await fetch('/api/notes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ course_id: id, content: noteInput }) });
    setNoteInput('');
    const ns = await fetch(`/api/notes?course_id=${id}`).then(r => r.json());
    if (ns.ok) setNotes(ns.notes);
  }
  async function deleteNote(nid: number) {
    await fetch(`/api/notes?id=${nid}`, { method: 'DELETE' });
    setNotes(notes.filter(n => n.id !== nid));
  }

  async function askTutor(question: string) {
    if (!question.trim()) return;
    setChat(c => [...c, { role: 'user', content: question }]);
    setChatInput(''); setTutorLoading(true);
    try {
      const r = await fetch('/api/ai/tutor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ course_id: id, question }) });
      const d = await r.json();
      setChat(c => [...c, { role: 'assistant', content: d.ok ? d.text : ('AI助教异常：' + (d.error || '')) }]);
    } catch (e: any) {
      setChat(c => [...c, { role: 'assistant', content: '请求失败：' + e.message }]);
    } finally { setTutorLoading(false); }
  }

  if (!course) return <Shell><div className="text-[var(--text-muted)]">加载中…</div></Shell>;

  const isCompleted = !!progress?.completed;
  const QUICK_PROMPTS = ['本课的核心概念能再举个例子吗？', '实操步骤还有哪些细节要注意？', '请给我一个真实案例分析', '常见错误和坑有哪些？', '帮我做一个ROI/收益估算'];

  return (
    <Shell>
      {/* Top */}
      <div className="glass p-5 mb-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{course.cover_emoji}</div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">{course.id}</div>
              <h1 className="text-xl font-bold">{course.title}</h1>
              {course.subtitle && <div className="text-sm text-[var(--text-muted)] mt-0.5">{course.subtitle}</div>}
              <div className="flex gap-2 mt-2">
                <span className="tag">⏱ {course.duration_min} 分钟</span>
                {isCompleted ? <span className="tag tag-green">✓ 已完成</span> : <span className="tag tag-accent">学习中</span>}
                {course.auto_generated ? <span className="tag tag-cyan">AI生成</span> : <span className="tag">精品手写</span>}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {nav.prev && <Link href={`/courses/${nav.prev.id}`} className="btn btn-sm">← 上一课</Link>}
            <button onClick={markComplete} className="btn btn-primary btn-sm">{isCompleted ? '✓ 已完成' : '✓ 标记完成'}</button>
            {nav.next && <Link href={`/courses/${nav.next.id}`} className="btn btn-sm">下一课 →</Link>}
            <Link href="/ai-lab" className="btn btn-accent btn-sm">🤖 跳转AI工坊</Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass mb-4 p-1 flex gap-1">
        {[
          { k: 'content', l: '📖 课程内容' },
          { k: 'notes', l: '📝 学习笔记' },
          { k: 'tutor', l: '🤖 AI助教' },
          { k: 'quiz', l: course.quiz?.length ? '📋 知识检测' : '📋 课后作业' }
        ].map(t => (
          <button key={t.k} onClick={() => setTab(t.k as any)}
            className={`flex-1 py-2 rounded-md text-sm transition ${tab===t.k ? 'bg-[var(--primary)] text-white' : 'text-[var(--text-muted)] hover:text-white'}`}>{t.l}</button>
        ))}
      </div>

      {tab === 'content' && (
        <div className="glass p-6 fadein">
          <CourseRenderer blocks={course.blocks || []} />
          <div className="mt-6 pt-5 border-t border-[var(--line)] flex justify-between items-center">
            {nav.prev ? <Link href={`/courses/${nav.prev.id}`} className="btn">← {nav.prev.title}</Link> : <div />}
            <button onClick={markComplete} className="btn btn-primary">{isCompleted ? '已完成 ✓' : '完成本课 →'}</button>
            {nav.next ? <Link href={`/courses/${nav.next.id}`} className="btn">{nav.next.title} →</Link> : <div />}
          </div>
        </div>
      )}

      {tab === 'notes' && (
        <div className="glass p-6 fadein">
          <div className="mb-4">
            <textarea className="input textarea" placeholder="写下你对本课的理解、灵感或行动项... (Ctrl+Enter 保存)"
              value={noteInput} onChange={e=>setNoteInput(e.target.value)}
              onKeyDown={e => { if ((e.ctrlKey||e.metaKey) && e.key==='Enter') addNote(); }} />
            <div className="flex justify-end mt-2"><button onClick={addNote} className="btn btn-primary">保存笔记</button></div>
          </div>
          <div className="space-y-3">
            {notes.length === 0 && <div className="text-[var(--text-muted)] text-sm text-center py-6">还没有笔记，开始记录第一条 💡</div>}
            {notes.map(n => (
              <div key={n.id} className="glass-soft p-4">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-xs text-[var(--text-muted)]">{new Date(n.created_at).toLocaleString('zh-CN')}</div>
                  <button onClick={()=>deleteNote(n.id)} className="text-xs text-red-400 hover:text-red-300">删除</button>
                </div>
                <div className="whitespace-pre-line text-sm">{n.content}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'tutor' && (
        <div className="glass p-6 fadein">
          <div className="text-sm text-[var(--text-muted)] mb-3">💬 AI 助教 · 基于本课内容回答你的疑问</div>
          <div className="flex flex-wrap gap-2 mb-4">
            {QUICK_PROMPTS.map(p => <button key={p} onClick={()=>askTutor(p)} className="btn btn-sm">{p}</button>)}
          </div>
          <div className="space-y-3 mb-4 max-h-[480px] overflow-y-auto p-3 bg-[#0d1428] rounded-lg border border-[var(--line)]">
            {chat.length === 0 && <div className="text-[var(--text-muted)] text-sm text-center py-8">向AI助教提问，开始你的对话…</div>}
            {chat.map((m, i) => (
              <div key={i} className={`p-3 rounded-lg ${m.role==='user' ? 'bg-[rgba(91,140,255,0.12)] ml-8' : 'bg-[rgba(139,92,246,0.10)] mr-8'}`}>
                <div className="text-[11px] text-[var(--text-muted)] mb-1">{m.role==='user' ? '🙋 我' : '🤖 AI助教'}</div>
                <div className="text-sm whitespace-pre-line">{m.content}</div>
              </div>
            ))}
            {tutorLoading && <div className="p-3 mr-8"><span className="dot"/><span className="dot"/><span className="dot"/></div>}
          </div>
          <div className="flex gap-2">
            <input className="input flex-1" placeholder="向AI助教提问…"
              value={chatInput} onChange={e=>setChatInput(e.target.value)}
              onKeyDown={e=>{ if(e.key==='Enter') askTutor(chatInput); }} />
            <button onClick={()=>askTutor(chatInput)} className="btn btn-primary" disabled={tutorLoading}>发送</button>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <div className="glass p-6 fadein">
          {course.quiz?.length ? (
            <div>
              <h2 className="text-lg font-semibold mb-4">📋 知识检测（{course.quiz.length} 题）</h2>
              {course.quiz.map((q: any, i: number) => {
                const picked = quizAns[i];
                return (
                  <div key={i} className="glass-soft p-4 mb-3">
                    <div className="font-medium mb-3">{i+1}. {q.q}</div>
                    <div className="space-y-2">
                      {q.options.map((opt: string, oi: number) => {
                        const correct = quizSubmitted && oi === q.answer;
                        const wrong = quizSubmitted && picked === oi && oi !== q.answer;
                        return (
                          <label key={oi} className={`flex items-center gap-3 p-2 rounded cursor-pointer border ${correct?'border-green-500 bg-green-500/10':wrong?'border-red-500 bg-red-500/10':picked===oi?'border-[var(--primary)] bg-[rgba(91,140,255,0.08)]':'border-[var(--line)]'}`}>
                            <input type="radio" name={`q${i}`} checked={picked===oi} onChange={()=>!quizSubmitted && setQuizAns({...quizAns, [i]: oi})} />
                            <span className="text-sm">{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                    {quizSubmitted && q.explain && <div className="mt-3 text-xs text-[var(--text-muted)] p-2 bg-[#0d1428] rounded">💡 {q.explain}</div>}
                  </div>
                );
              })}
              {!quizSubmitted ? (
                <button className="btn btn-primary w-full justify-center" onClick={()=>setQuizSubmitted(true)}>提 交</button>
              ) : (
                <div className="text-center text-sm">
                  正确率：{course.quiz.filter((q:any,i:number)=>quizAns[i]===q.answer).length} / {course.quiz.length}
                  <button className="btn btn-sm ml-3" onClick={()=>{setQuizAns({});setQuizSubmitted(false);}}>再来一次</button>
                </div>
              )}
            </div>
          ) : course.homework ? (
            <div>
              <h2 className="text-lg font-semibold mb-2">📋 课后作业</h2>
              <div className="text-sm mb-4 p-3 bg-[rgba(91,140,255,0.07)] border border-[var(--line)] rounded">{course.homework.description}</div>
              {course.homework.steps?.length > 0 && (
                <>
                  <div className="font-medium mb-2">📌 操作步骤</div>
                  <ol className="lc-list mb-4">{course.homework.steps.map((s: string, i: number) => <li key={i}>{s}</li>)}</ol>
                </>
              )}
              {course.homework.checklist?.length > 0 && (
                <>
                  <div className="font-medium mb-2">✅ 完成清单</div>
                  <div className="space-y-2">
                    {course.homework.checklist.map((c: string, i: number) => (
                      <label key={i} className="flex items-center gap-3 p-2 rounded cursor-pointer hover:bg-[rgba(91,140,255,0.07)]">
                        <input type="checkbox" checked={!!hwChecks[i]} onChange={()=>setHwChecks({...hwChecks, [i]: !hwChecks[i]})} />
                        <span className={`text-sm ${hwChecks[i]?'line-through text-[var(--text-muted)]':''}`}>{c}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="text-[var(--text-muted)] text-center py-10">本课暂未配置知识检测或作业。</div>
          )}
        </div>
      )}
    </Shell>
  );
}
