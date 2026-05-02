'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';

const CATS = [
  { v: 'service', l: '客服话术' },
  { v: 'content', l: '内容创作' },
  { v: 'sales', l: '销售转化' },
  { v: 'analysis', l: '数据分析' },
  { v: 'marketing', l: '营销推广' }
];

export default function AdminPrompts() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [list, setList] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<any>({ track_id:'core', category:'service', title:'', body:'', tags:'' });
  const [aiBusy, setAiBusy] = useState(false);

  function load() { fetch('/api/prompts').then(r=>r.json()).then(d=>d.ok && setList(d.prompts)); }
  useEffect(() => { fetch('/api/tracks').then(r=>r.json()).then(d=>d.ok && setTracks(d.tracks)); load(); }, []);

  async function add() {
    const r = await fetch('/api/prompts', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(form) });
    const d = await r.json();
    if (d.ok) { setAdding(false); setForm({track_id:'core',category:'service',title:'',body:'',tags:''}); load(); } else alert(d.error);
  }
  async function save() {
    const r = await fetch(`/api/prompts/${editing.id}`, { method:'PATCH', headers:{'content-type':'application/json'}, body: JSON.stringify(editing) });
    const d = await r.json(); if (d.ok) { setEditing(null); load(); } else alert(d.error);
  }
  async function del(id: number) {
    if (!confirm('确认删除？')) return;
    const r = await fetch(`/api/prompts/${id}`, { method:'DELETE' });
    const d = await r.json(); if (d.ok) load(); else alert(d.error);
  }

  async function aiPolish(target: any, setter: (next:any)=>void) {
    if (!target.title) return alert('请先填写标题');
    setAiBusy(true);
    try {
      const r = await fetch('/api/ai/chat', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          system: '你是 OPC Learning OS 的提示词工程师。请基于用户给出的标题与现有正文，输出一条更专业、结构清晰、可直接给非技术人员复用的提示词。只输出最终提示词正文，不要解释。',
          messages: [{ role: 'user', content: `标题：${target.title}\n现有正文：${target.body || '（空）'}\n类别：${target.category}\n赛道：${target.track_id}` }],
          purpose: 'polish_prompt'
        })
      });
      const d = await r.json();
      if (d.ok) setter({ ...target, body: d.text });
      else alert(d.error);
    } finally { setAiBusy(false); }
  }

  return (
    <Shell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">✨ 提示词管理</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">管理学员可用的提示词库 · 共 {list.length} 条</p>
        </div>
        <button onClick={()=>setAdding(true)} className="btn btn-primary">+ 新增提示词</button>
      </div>

      <div className="glass overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#0d1428]">
            <tr className="text-left text-xs text-[var(--text-muted)]">
              <th className="p-3">ID</th><th>赛道</th><th>类别</th><th>标题</th><th>使用</th><th className="text-right p-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.map(p => {
              const tr = tracks.find(t=>t.id===p.track_id);
              return (
                <tr key={p.id} className="border-t border-[var(--line)] hover:bg-[rgba(91,140,255,0.05)]">
                  <td className="p-3">{p.id}</td>
                  <td>{tr?.emoji} {tr?.name || p.track_id}</td>
                  <td><span className="tag tag-accent">{CATS.find(c=>c.v===p.category)?.l || p.category}</span></td>
                  <td>{p.title}</td>
                  <td>{p.use_count}</td>
                  <td className="text-right p-3 space-x-2">
                    <button onClick={()=>setEditing({...p})} className="text-[var(--primary)] text-xs">编辑</button>
                    <button onClick={()=>del(p.id)} className="text-red-400 text-xs">删除</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(adding || editing) && (
        <Modal onClose={()=>{ setAdding(false); setEditing(null); }} title={editing ? `编辑提示词 #${editing.id}` : '新增提示词'}>
          {(() => {
            const cur = editing || form;
            const setCur = editing ? setEditing : setForm;
            return (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="赛道">
                    <select className="input" value={cur.track_id} onChange={e=>setCur({...cur,track_id:e.target.value})}>
                      {tracks.map(t => <option key={t.id} value={t.id}>{t.emoji} {t.name}</option>)}
                    </select>
                  </Field>
                  <Field label="类别">
                    <select className="input" value={cur.category} onChange={e=>setCur({...cur,category:e.target.value})}>
                      {CATS.map(c => <option key={c.v} value={c.v}>{c.l}</option>)}
                    </select>
                  </Field>
                </div>
                <Field label="标题"><input className="input" value={cur.title} onChange={e=>setCur({...cur,title:e.target.value})} /></Field>
                <Field label={<span>正文 <button onClick={()=>aiPolish(cur, setCur)} className="btn btn-sm btn-accent ml-2" disabled={aiBusy}>{aiBusy ? 'AI 生成中…' : '🤖 AI 优化/生成'}</button></span>}>
                  <textarea className="input textarea" style={{minHeight:200}} value={cur.body} onChange={e=>setCur({...cur,body:e.target.value})} />
                </Field>
                <Field label="标签（逗号分隔）"><input className="input" value={cur.tags||''} onChange={e=>setCur({...cur,tags:e.target.value})} /></Field>
                <div className="flex justify-end gap-2 mt-4">
                  <button onClick={()=>{ setAdding(false); setEditing(null); }} className="btn">取消</button>
                  <button onClick={editing ? save : add} className="btn btn-primary">保存</button>
                </div>
              </>
            );
          })()}
        </Modal>
      )}
    </Shell>
  );
}

function Field({ label, children }: any) { return <div className="mb-3"><label className="label">{label}</label>{children}</div>; }
function Modal({ children, title, onClose }: any) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="glass p-6 w-full max-w-2xl" onClick={e=>e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}
