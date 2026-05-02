'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';

export default function AdminAIConfig() {
  const [list, setList] = useState<any[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<any>({ name:'', provider:'openai', base_url:'', api_key:'', default_model:'gpt-5-mini', is_active:1 });
  const [editing, setEditing] = useState<any>(null);

  function load() { fetch('/api/admin/ai-config').then(r=>r.json()).then(d=>d.ok && setList(d.configs)); }
  useEffect(load, []);

  async function add() {
    const r = await fetch('/api/admin/ai-config', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(form) });
    const d = await r.json(); if (d.ok) { setAdding(false); setForm({name:'',provider:'openai',base_url:'',api_key:'',default_model:'gpt-5-mini',is_active:1}); load(); } else alert(d.error);
  }
  async function save() {
    const r = await fetch('/api/admin/ai-config', { method:'PATCH', headers:{'content-type':'application/json'}, body: JSON.stringify(editing) });
    const d = await r.json(); if (d.ok) { setEditing(null); load(); } else alert(d.error);
  }
  async function del(id: number) {
    if (!confirm('确认删除？')) return;
    const r = await fetch(`/api/admin/ai-config?id=${id}`, { method:'DELETE' });
    const d = await r.json(); if (d.ok) load(); else alert(d.error);
  }
  async function activate(id: number) {
    await fetch('/api/admin/ai-config', { method:'PATCH', headers:{'content-type':'application/json'}, body: JSON.stringify({ id, is_active: 1 }) });
    load();
  }

  return (
    <Shell>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">⚙️ AI 配置</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">管理多 Provider · 任何 OpenAI 兼容 API 都可接入（OpenAI / Azure / 国产模型 / 私有部署）</p>
        </div>
        <button onClick={()=>setAdding(true)} className="btn btn-primary">+ 新增配置</button>
      </div>

      <div className="glass p-4 mb-4 text-xs text-[var(--text-muted)]">
        <b>提示：</b>本平台 AI 调用层是统一的 OpenAI Compatible Client。当前已自动识别 sandbox 配置（环境变量 / ~/.genspark_llm.yaml），你可以在此覆盖为自定义的 Base URL / API Key / 默认模型。"激活"任意一条记录即生效。
      </div>

      <div className="glass overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#0d1428]">
            <tr className="text-left text-xs text-[var(--text-muted)]">
              <th className="p-3">ID</th><th>名称</th><th>Provider</th><th>Base URL</th><th>默认模型</th><th>状态</th><th className="text-right p-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.map(c => (
              <tr key={c.id} className="border-t border-[var(--line)]">
                <td className="p-3">{c.id}</td>
                <td>{c.name}</td>
                <td><span className="tag">{c.provider}</span></td>
                <td className="text-xs text-[var(--text-muted)]">{c.base_url || '—'}</td>
                <td>{c.default_model}</td>
                <td>{c.is_active ? <span className="tag tag-green">● 激活</span> : <button onClick={()=>activate(c.id)} className="text-[var(--primary)] text-xs">激活</button>}</td>
                <td className="text-right p-3 space-x-2">
                  <button onClick={()=>setEditing({...c, api_key:''})} className="text-[var(--primary)] text-xs">编辑</button>
                  <button onClick={()=>del(c.id)} className="text-red-400 text-xs">删除</button>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-[var(--text-muted)]">暂无配置</td></tr>}
          </tbody>
        </table>
      </div>

      {(adding || editing) && (
        <Modal onClose={()=>{ setAdding(false); setEditing(null); }} title={editing ? '编辑 AI 配置' : '新增 AI 配置'}>
          {(() => {
            const cur = editing || form; const setCur = editing ? setEditing : setForm;
            return (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="名称"><input className="input" value={cur.name} onChange={e=>setCur({...cur,name:e.target.value})} placeholder="例如：OpenAI 主用 / DeepSeek 备用" /></Field>
                  <Field label="Provider">
                    <select className="input" value={cur.provider} onChange={e=>setCur({...cur,provider:e.target.value})}>
                      <option value="openai">OpenAI / 兼容</option>
                      <option value="anthropic">Anthropic</option>
                      <option value="google">Google</option>
                      <option value="custom">自定义</option>
                    </select>
                  </Field>
                </div>
                <Field label="Base URL"><input className="input" value={cur.base_url||''} onChange={e=>setCur({...cur,base_url:e.target.value})} placeholder="https://api.openai.com/v1" /></Field>
                <Field label="API Key（编辑时留空则不变）"><input className="input" type="password" value={cur.api_key||''} onChange={e=>setCur({...cur,api_key:e.target.value})} placeholder="sk-..." /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="默认模型"><input className="input" value={cur.default_model} onChange={e=>setCur({...cur,default_model:e.target.value})} placeholder="gpt-5-mini" /></Field>
                  <Field label="状态">
                    <select className="input" value={cur.is_active?1:0} onChange={e=>setCur({...cur,is_active:Number(e.target.value)})}>
                      <option value={1}>激活</option><option value={0}>未激活</option>
                    </select>
                  </Field>
                </div>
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
