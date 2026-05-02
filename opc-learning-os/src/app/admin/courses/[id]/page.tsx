'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Shell from '@/components/Shell';
import CourseRenderer from '@/components/CourseRenderer';

export default function AdminCourseEdit() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [blocksJson, setBlocksJson] = useState('');
  const [quizJson, setQuizJson] = useState('');
  const [hwJson, setHwJson] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  async function load() {
    const d = await fetch(`/api/courses/${id}`).then(r=>r.json());
    if (d.ok) {
      setCourse(d.course);
      setBlocksJson(JSON.stringify(d.course.blocks || [], null, 2));
      setQuizJson(d.course.quiz ? JSON.stringify(d.course.quiz, null, 2) : '');
      setHwJson(d.course.homework ? JSON.stringify(d.course.homework, null, 2) : '');
    }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  async function save() {
    let blocks, quiz, homework;
    try { blocks = JSON.parse(blocksJson); } catch { return alert('blocks JSON 解析失败'); }
    try { quiz = quizJson ? JSON.parse(quizJson) : null; } catch { return alert('quiz JSON 解析失败'); }
    try { homework = hwJson ? JSON.parse(hwJson) : null; } catch { return alert('homework JSON 解析失败'); }
    const r = await fetch(`/api/courses/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        title: course.title, subtitle: course.subtitle, summary: course.summary,
        duration_min: course.duration_min, cover_emoji: course.cover_emoji, status: course.status,
        blocks, quiz, homework
      })
    });
    const d = await r.json();
    if (d.ok) { alert('✅ 已保存'); load(); } else alert(d.error);
  }

  async function aiRegen() {
    if (!confirm('AI 将基于课程标题与副标题重新生成内容，覆盖当前 blocks/quiz/homework。继续？')) return;
    setAiBusy(true);
    try {
      const r = await fetch('/api/ai/generate-course', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          track_id: course.track_id, stage: course.stage,
          title: course.title, subtitle: course.subtitle, focus: course.summary,
          target: 'save', course_id: course.id
        })
      });
      const d = await r.json();
      if (d.ok) { alert('✅ AI 已生成并保存'); load(); } else alert(d.error);
    } finally { setAiBusy(false); }
  }

  if (!course) return <Shell><div className="text-[var(--text-muted)]">加载中…</div></Shell>;
  let preview = [];
  try { preview = JSON.parse(blocksJson || '[]'); } catch {}

  return (
    <Shell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <Link href="/admin/courses" className="text-xs text-[var(--text-muted)] hover:text-white">← 返回课程列表</Link>
          <h1 className="text-2xl font-bold mt-1">编辑课程 · {course.id}</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={aiRegen} className="btn btn-accent" disabled={aiBusy}>{aiBusy ? '🤖 AI 生成中…' : '🤖 AI 重新生成'}</button>
          <button onClick={save} className="btn btn-primary">💾 保存</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="glass p-5">
            <h3 className="font-semibold mb-3">基本信息</h3>
            <div className="space-y-3">
              <div><label className="label">封面 Emoji</label><input className="input max-w-[120px]" value={course.cover_emoji||''} onChange={e=>setCourse({...course,cover_emoji:e.target.value})} /></div>
              <div><label className="label">标题</label><input className="input" value={course.title} onChange={e=>setCourse({...course,title:e.target.value})} /></div>
              <div><label className="label">副标题</label><input className="input" value={course.subtitle||''} onChange={e=>setCourse({...course,subtitle:e.target.value})} /></div>
              <div><label className="label">课程简介</label><textarea className="input textarea" value={course.summary||''} onChange={e=>setCourse({...course,summary:e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">阅读时长(分钟)</label><input className="input" type="number" value={course.duration_min} onChange={e=>setCourse({...course,duration_min:Number(e.target.value)})} /></div>
                <div><label className="label">状态</label>
                  <select className="input" value={course.status} onChange={e=>setCourse({...course,status:e.target.value})}>
                    <option value="published">已发布</option><option value="draft">草稿</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="glass p-5">
            <h3 className="font-semibold mb-3">内容 Blocks (JSON)</h3>
            <textarea className="input textarea font-mono text-xs" style={{minHeight:300}} value={blocksJson} onChange={e=>setBlocksJson(e.target.value)} />
            <div className="text-xs text-[var(--text-muted)] mt-1">支持 8 种类型：intro/concept/architecture/workflow/practice/comparison/tip/summary</div>
          </div>

          <div className="glass p-5">
            <h3 className="font-semibold mb-3">Quiz (JSON · 可选)</h3>
            <textarea className="input textarea font-mono text-xs" style={{minHeight:120}} value={quizJson} onChange={e=>setQuizJson(e.target.value)} />
          </div>

          <div className="glass p-5">
            <h3 className="font-semibold mb-3">Homework (JSON · 可选)</h3>
            <textarea className="input textarea font-mono text-xs" style={{minHeight:120}} value={hwJson} onChange={e=>setHwJson(e.target.value)} />
          </div>
        </div>

        <div className="glass p-5 lg:sticky lg:top-4 lg:self-start max-h-[85vh] overflow-y-auto">
          <h3 className="font-semibold mb-3">📖 实时预览</h3>
          <div className="text-xs text-[var(--text-muted)] mb-1">{course.id}</div>
          <h2 className="text-lg font-bold">{course.cover_emoji} {course.title}</h2>
          <div className="text-sm text-[var(--text-muted)] mb-4">{course.subtitle}</div>
          <CourseRenderer blocks={preview} />
        </div>
      </div>
    </Shell>
  );
}
