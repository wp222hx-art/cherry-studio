'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';

export default function AdminKnowledge() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [list, setList] = useState<any[]>([]);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({ track_id:'core', title:'', type:'doc', tags:'', content:'', source:'' });
  const [aiBusy, setAiBusy] = useState(false);

  function load() { fetch('/api/knowledge').then(r=>r.json()).then(d=>d.ok && setList(d.docs)); }
  useEffect(() => { fetch('/api/tracks').then(r=>r.json()).then(d=>d.ok && setTracks(d.tracks)); load(); }, []);

  async function add() {
    const r = await fetch('/api/knowledge', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(form) });
    const d = await r.json();
    if (d.ok) { setAdding(false); setForm({track_id:'core',title:'',type:'doc',tags:'',content:'',source:''}); load(); } else alert(d.error);
  }
  async function save() {
    const r = await fetch(`/api/knowledge/${editing.id}`, { method:'PATCH', headers:{'content-type':'application/json'}, body: JSON.stringify(editing) });
    const d = await r.json(); if (d.ok) { setEditing(null); load(); } else alert(d.error);
  }
  async function del(id: number) {
    if (!confirm('确认删除？')) return;
    const r = await fetch(`/api/knowledge/${id}`, { method:'DELETE' });
    const d = await r.json(); if (d.ok) load(); else alert(d.error);
  }
  async function loadFull(id: number) {
    const d = await fetch(`/api/knowledge/${id}`).then(r=>r.json());
    if (d.ok) setEditing(d.doc);
  }
  async function aiGenerate() {
    const cur = editing || form;
    if (!cur.title) return alert('先填写标题');
    setAiBusy(true);
    try {
      const r = await fetch('/api/ai/chat', {
        method:'POST', headers:{'content-type':'application/json'},
        body: JSON.stringify({
          system: '你是 OPC 平台的知识工程师。请基于用户提供的标题/标签/赛道，撰写一份 600~1200 字的高质量知识文档（中文，结构化、可被 RAG 直接使用）。只输出文档正文。',
          messages:[{ role:'user', content:`赛道：${cur.track_id}\n标题：${cur.title}\n类型：${cur.type}\n标签：${cur.tags}` }],
          purpose: 'gen_kb_doc'
        })
      });
      const d = await r.json();
      if (d.ok) {
        const next = { ...cur, content: d.text };
        if (editing) setEditing(next); else setForm(next);
      } else alert(d.error);
    } finally { setAiBusy(false); }
  }

  return (
    <Shell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">📖 知识库管理</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">为 AI 工坊与智能资料库提供 RAG 数据源 · 共 {list.length} 篇</p>
        </div>
        <button onClick={()=>setAdding(true)} className="btn btn-primary">+ 新增资料</button>
      </div>

      <div className="glass overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#0d1428]">
            <tr className="text-left text-xs text-[var(--text-muted)]">
              <th className="p-3">ID</th><th>赛道</th><th>类型</th><th>标题</th><th>来源</th><th>标签</th><th className="text-right p-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.map(d => {
              const tr = tracks.find(t=>t.id===d.track_id);
              return (
                <tr key={d.id} className="border-t border-[var(--line)] hover:bg-[rgba(91,140,255,0.05)]">
                  <td className="p-3">{d.id}</td>
                  <td>{tr?.emoji} {tr?.name || d.track_id}</td>
                  <td><span className="tag">{d.type}</span></td>
                  <td>{d.title}</td>
                  <td className="text-[var(--text-muted)]">{d.source}</td>
                  <td className="text-[var(--text-muted)]">{d.tags}</td>
                  <td className="text-right p-3 space-x-2">
                    <button onClick={()=>loadFull(d.id)} className="text-[var(--primary)] text-xs">编辑</button>
                    <button onClick={()=>del(d.id)} className="text-red-400 text-xs">删除</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(adding || editing) && (
        <Modal onClose={()=>{ setAdding(false); setEditing(null); }} title={editing ? `编辑资料 #${editing.id}` : '新增资料'}>
          {(() => {
            const cur = editing || form; const setCur = editing ? setEditing : setForm;
            return (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="赛道">
                    <select className="input" value={cur.track_id} onChange={e=>setCur({...cur,track_id:e.target.value})}>
                      {tracks.map(t => <option key={t.id} value={t.id}>{t.emoji} {t.name}</option>)}
                    </select>
                  </Field>
                  <Field label="类型">
                    <select className="input" value={cur.type} onChange={e=>setCur({...cur,type:e.target.value})}>
                      <option value="doc">文档</option><option value="faq">FAQ</option><option value="spec">规范</option><option value="sop">SOP</option>
                    </select>
                  </Field>
                </div>
                <Field label="标题"><input className="input" value={cur.title} onChange={e=>setCur({...cur,title:e.target.value})} /></Field>
                <Field label="标签（逗号分隔）"><input className="input" value={cur.tags||''} onChange={e=>setCur({...cur,tags:e.target.value})} /></Field>
                <Field label="来源"><input className="input" value={cur.source||''} onChange={e=>setCur({...cur,source:e.target.value})} /></Field>
                <Field label={<span>正文 <button onClick={aiGenerate} className="btn btn-sm btn-accent ml-2" disabled={aiBusy}>{aiBusy?'AI 生成中…':'🤖 AI 自动撰写'}</button></span>}>
                  <textarea className="input textarea" style={{minHeight:240}} value={cur.content||''} onChange={e=>setCur({...cur,content:e.target.value})} />
                </Field>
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
      <div className="glass p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e=>e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}
