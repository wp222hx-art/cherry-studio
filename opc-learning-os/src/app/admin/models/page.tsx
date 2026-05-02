'use client';
import { useEffect, useMemo, useState } from 'react';
import Shell from '@/components/Shell';

interface Model {
  id: string;
  name: string;
  vendor: string;
  category: string;
  flagship: number;
  free_tier: number;
  context_k: number;
  modalities: string[];
  strengths: string[];
  use_cases: string[];
  pricing: string;
  release_date: string;
  description: string;
  docs_url?: string;
  icon: string;
  api_model_id: string;
  status: string;
  sort_order: number;
}

interface Cat {
  key: string;
  label: string;
  emoji: string;
  desc: string;
  count: number;
}

const EMPTY: Model = {
  id: '',
  name: '',
  vendor: '',
  category: 'chat',
  flagship: 0,
  free_tier: 1,
  context_k: 128,
  modalities: ['text'],
  strengths: [],
  use_cases: [],
  pricing: '体验中心免费',
  release_date: '',
  description: '',
  docs_url: '',
  icon: '🤖',
  api_model_id: 'gpt-5.2',
  status: 'active',
  sort_order: 100
};

export default function AdminModels() {
  const [list, setList] = useState<Model[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [vendors, setVendors] = useState<string[]>([]);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Model | null>(null);
  const [creating, setCreating] = useState(false);

  function load() {
    const url = new URL('/api/models', window.location.origin);
    if (cat && cat !== 'all') url.searchParams.set('category', cat);
    if (q) url.searchParams.set('q', q);
    fetch(url.toString())
      .then(r => r.json())
      .then(d => {
        if (d.ok) {
          setList(d.models);
          setCats(d.categories);
          setVendors(d.vendors);
        }
      });
  }

  useEffect(() => {
    load(); /* eslint-disable-next-line */
  }, [cat, q]);

  async function save(m: Model) {
    const isNew = creating;
    const url = isNew ? '/api/models' : `/api/models/${m.id}`;
    const method = isNew ? 'POST' : 'PATCH';
    const r = await fetch(url, {
      method,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(m)
    });
    const d = await r.json();
    if (d.ok) {
      setEditing(null);
      setCreating(false);
      load();
    } else alert(d.error);
  }

  async function del(id: string) {
    if (!confirm(`确认删除模型 ${id} ?`)) return;
    const r = await fetch(`/api/models/${id}`, { method: 'DELETE' });
    const d = await r.json();
    if (d.ok) load();
    else alert(d.error);
  }

  async function toggleStatus(m: Model) {
    await fetch(`/api/models/${m.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: m.status === 'active' ? 'inactive' : 'active' })
    });
    load();
  }

  return (
    <Shell>
      <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold">🌐 大模型库管理</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">维护体验中心的全球 SOTA 模型目录 · 共 {list.length} 款</p>
        </div>
        <div className="flex items-center gap-2">
          <input className="input max-w-xs" placeholder="🔍 搜索..." value={q} onChange={e => setQ(e.target.value)} />
          <button
            onClick={() => {
              setEditing({ ...EMPTY });
              setCreating(true);
            }}
            className="btn btn-primary"
          >
            ＋ 新增模型
          </button>
        </div>
      </div>

      <div className="glass p-2 mb-4 flex flex-wrap gap-1">
        <button onClick={() => setCat('all')} className={`btn btn-sm ${cat === 'all' ? 'btn-primary' : ''}`}>
          全部 {cats.reduce((a, b) => a + b.count, 0)}
        </button>
        {cats.map(c => (
          <button key={c.key} onClick={() => setCat(c.key)} className={`btn btn-sm ${cat === c.key ? 'btn-primary' : ''}`}>
            {c.emoji} {c.label} <span className="opacity-70">{c.count}</span>
          </button>
        ))}
      </div>

      <div className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[rgba(91,140,255,0.06)] text-xs text-[var(--text-muted)]">
              <tr>
                <th className="text-left px-3 py-2 w-10">#</th>
                <th className="text-left px-3 py-2">模型</th>
                <th className="text-left px-3 py-2">厂商</th>
                <th className="text-left px-3 py-2">分类</th>
                <th className="text-left px-3 py-2">能力</th>
                <th className="text-left px-3 py-2">上下文</th>
                <th className="text-left px-3 py-2">推理映射</th>
                <th className="text-left px-3 py-2">状态</th>
                <th className="text-left px-3 py-2 w-44">操作</th>
              </tr>
            </thead>
            <tbody>
              {list.map((m, i) => (
                <tr key={m.id} className="border-t border-[var(--line)] hover:bg-[rgba(91,140,255,0.04)]">
                  <td className="px-3 py-2 text-[var(--text-muted)] text-xs">{i + 1}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="text-lg">{m.icon}</div>
                      <div>
                        <div className="font-semibold flex items-center gap-1">
                          {m.name}
                          {!!m.flagship && <span className="tag tag-orange text-[10px]">旗舰</span>}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">{m.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-xs">{m.vendor}</td>
                  <td className="px-3 py-2 text-xs">{cats.find(c => c.key === m.category)?.label || m.category}</td>
                  <td className="px-3 py-2 text-xs">
                    <div className="flex flex-wrap gap-1">
                      {(m.strengths || []).slice(0, 2).map(s => (
                        <span key={s} className="tag text-[10px]">{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-xs">{m.context_k > 0 ? `${m.context_k}K` : '—'}</td>
                  <td className="px-3 py-2 text-xs font-mono">{m.api_model_id}</td>
                  <td className="px-3 py-2 text-xs">
                    <button
                      onClick={() => toggleStatus(m)}
                      className={`tag ${m.status === 'active' ? 'tag-green' : ''} text-[10px]`}
                    >
                      {m.status === 'active' ? '上架' : '下架'}
                    </button>
                  </td>
                  <td className="px-3 py-2 text-xs">
                    <button onClick={() => { setEditing({ ...m }); setCreating(false); }} className="btn btn-sm">编辑</button>
                    <button onClick={() => del(m.id)} className="btn btn-sm text-red-400 ml-1">删除</button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr><td colSpan={9} className="text-center text-[var(--text-muted)] py-12">暂无模型</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <ModelEditor
          model={editing}
          isNew={creating}
          onSave={save}
          onCancel={() => { setEditing(null); setCreating(false); }}
        />
      )}
    </Shell>
  );
}

function ModelEditor({
  model, isNew, onSave, onCancel
}: { model: Model; isNew: boolean; onSave: (m: Model) => void; onCancel: () => void }) {
  const [m, setM] = useState<Model>(model);

  function setField<K extends keyof Model>(k: K, v: Model[K]) {
    setM(prev => ({ ...prev, [k]: v }));
  }
  function asArr(s: string) {
    return s.split(/[,，]/).map(x => x.trim()).filter(Boolean);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="glass max-w-3xl w-full p-6 my-8">
        <h2 className="text-lg font-bold mb-4">{isNew ? '新增模型' : `编辑：${m.name}`}</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="模型 ID（小写英文）">
            <input className="input" value={m.id} disabled={!isNew} onChange={e => setField('id', e.target.value)} />
          </Field>
          <Field label="名称">
            <input className="input" value={m.name} onChange={e => setField('name', e.target.value)} />
          </Field>
          <Field label="厂商">
            <input className="input" value={m.vendor} onChange={e => setField('vendor', e.target.value)} />
          </Field>
          <Field label="分类">
            <select className="input" value={m.category} onChange={e => setField('category', e.target.value)}>
              {['chat','reasoning','code','multimodal','image','video','audio','embedding','chinese','opensource'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="图标 emoji">
            <input className="input" value={m.icon} onChange={e => setField('icon', e.target.value)} />
          </Field>
          <Field label="发布日期 (YYYY-MM)">
            <input className="input" value={m.release_date} onChange={e => setField('release_date', e.target.value)} />
          </Field>
          <Field label="上下文长度 (K tokens)">
            <input className="input" type="number" value={m.context_k} onChange={e => setField('context_k', Number(e.target.value))} />
          </Field>
          <Field label="API 推理 model id（gpt-5.2 / gpt-5-mini / image:xxx 等）">
            <input className="input" value={m.api_model_id} onChange={e => setField('api_model_id', e.target.value)} />
          </Field>
          <Field label="模态（逗号分隔: text,image,audio,video）">
            <input className="input" value={(m.modalities || []).join(',')} onChange={e => setField('modalities', asArr(e.target.value) as any)} />
          </Field>
          <Field label="价格说明">
            <input className="input" value={m.pricing} onChange={e => setField('pricing', e.target.value)} />
          </Field>
          <Field label="官方文档 URL">
            <input className="input" value={m.docs_url || ''} onChange={e => setField('docs_url', e.target.value)} />
          </Field>
          <Field label="排序">
            <input className="input" type="number" value={m.sort_order} onChange={e => setField('sort_order', Number(e.target.value))} />
          </Field>
          <Field label="核心优势（逗号分隔）">
            <input className="input" value={(m.strengths || []).join(',')} onChange={e => setField('strengths', asArr(e.target.value))} />
          </Field>
          <Field label="适用场景（逗号分隔）">
            <input className="input" value={(m.use_cases || []).join(',')} onChange={e => setField('use_cases', asArr(e.target.value))} />
          </Field>
          <div className="col-span-2">
            <Field label="简介">
              <textarea className="input" rows={3} value={m.description} onChange={e => setField('description', e.target.value)} />
            </Field>
          </div>
          <Field label="旗舰">
            <select className="input" value={m.flagship} onChange={e => setField('flagship', Number(e.target.value) as any)}>
              <option value={0}>否</option>
              <option value={1}>是</option>
            </select>
          </Field>
          <Field label="免费体验">
            <select className="input" value={m.free_tier} onChange={e => setField('free_tier', Number(e.target.value) as any)}>
              <option value={1}>是</option>
              <option value={0}>否</option>
            </select>
          </Field>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onCancel} className="btn">取消</button>
          <button onClick={() => onSave(m)} className="btn btn-primary">保存</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[11px] text-[var(--text-muted)] mb-1">{label}</div>
      {children}
    </label>
  );
}
