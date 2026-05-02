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
}

interface Cat {
  key: string;
  label: string;
  emoji: string;
  desc: string;
  count: number;
}

export default function ModelsPage() {
  const [models, setModels] = useState<Model[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [vendors, setVendors] = useState<string[]>([]);
  const [cat, setCat] = useState('chat');
  const [vendor, setVendor] = useState('all');
  const [q, setQ] = useState('');
  const [flagshipOnly, setFlagshipOnly] = useState(false);
  const [active, setActive] = useState<Model | null>(null);

  // playground
  const [prompt, setPrompt] = useState('');
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState<any>(null);

  // compare
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [comparePrompt, setComparePrompt] = useState('');
  const [compareResults, setCompareResults] = useState<any[]>([]);
  const [compareLoading, setCompareLoading] = useState(false);

  useEffect(() => {
    fetch('/api/models').then(r => r.json()).then(d => {
      if (d.ok) {
        setModels(d.models);
        setCats(d.categories);
        setVendors(d.vendors);
      }
    });
  }, []);

  useEffect(() => {
    const url = new URL('/api/models', window.location.origin);
    if (cat && cat !== 'all') url.searchParams.set('category', cat);
    if (vendor && vendor !== 'all') url.searchParams.set('vendor', vendor);
    if (flagshipOnly) url.searchParams.set('flagship', '1');
    if (q) url.searchParams.set('q', q);
    fetch(url.toString()).then(r => r.json()).then(d => {
      if (d.ok) {
        setModels(d.models);
        if (d.models.length > 0) {
          // keep current active if still in list, else pick first
          if (!d.models.find((m: Model) => m.id === active?.id)) setActive(d.models[0]);
        } else setActive(null);
      }
    });
  }, [cat, vendor, q, flagshipOnly]);

  async function send(msg?: string) {
    const text = (msg ?? prompt).trim();
    if (!text || !active) return;
    setHistory(h => [...h, { role: 'user', content: text }]);
    setPrompt('');
    setLoading(true);
    setMeta(null);
    try {
      const r = await fetch('/api/ai/playground', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          model_id: active.id,
          prompt: text,
          history: history.slice(-6)
        })
      });
      const d = await r.json();
      if (d.ok) {
        setHistory(h => [...h, { role: 'assistant', content: d.text }]);
        setMeta({
          elapsed_ms: d.elapsed_ms,
          actual_model: d.actual_model,
          proxied: d.proxied,
          tokens: d.tokens,
          kind: d.kind,
          note: d.note
        });
      } else {
        setHistory(h => [...h, { role: 'assistant', content: '调用失败：' + (d.error || '') }]);
      }
    } catch (e: any) {
      setHistory(h => [...h, { role: 'assistant', content: '请求失败：' + e.message }]);
    } finally {
      setLoading(false);
    }
  }

  function pickModel(m: Model) {
    if (compareMode) {
      setCompareIds(ids =>
        ids.includes(m.id) ? ids.filter(x => x !== m.id) : [...ids, m.id].slice(0, 4)
      );
      return;
    }
    setActive(m);
    setHistory([]);
    setMeta(null);
  }

  async function runCompare() {
    if (compareIds.length < 2 || !comparePrompt.trim()) {
      alert('请至少选择 2 个模型并输入对比 Prompt');
      return;
    }
    setCompareLoading(true);
    setCompareResults([]);
    try {
      const r = await fetch('/api/models/compare', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model_ids: compareIds, prompt: comparePrompt })
      });
      const d = await r.json();
      if (d.ok) setCompareResults(d.results);
      else alert(d.error);
    } finally {
      setCompareLoading(false);
    }
  }

  const QUICK_PROMPTS: Record<string, string[]> = {
    chat: [
      '你好，介绍一下你自己（含定位、擅长、不擅长）',
      '帮我写一段 200 字的 OPC 一人公司创业者个人简介',
      '解释一下"AI智能体"与"AI Copilot"的区别'
    ],
    reasoning: [
      '一只蜗牛白天爬升 3 米，晚上下滑 2 米。井深 10 米，请问几天能爬出？详细推导',
      '设计一个 3 人内容创业团队 30 天产品上线的关键路径',
      '请按思维链方式分析：为什么 OPC 模式适合 AI 时代的小团队？'
    ],
    code: [
      '用 TypeScript 写一个限流器（令牌桶），含详尽注释和测试',
      '帮我审查这段代码并给出 3 处可改进点：function add(a,b){return a+b}',
      '设计一个 React 倒计时组件（含 Pause/Resume）'
    ],
    multimodal: [
      '描述你接到一张「电商商品主图」时会怎么分析（5 个维度）',
      '我即将上传一张发票截图，请告诉我你能提取哪些字段',
      '给出"读图三步法"用于电商运营快速分析竞品'
    ],
    image: [
      '为「OPC 一人公司学习平台」生成一张 16:9 主视觉海报：科技蓝紫渐变 + 人脑芯片 + 中文标题',
      '为「电商节日主图」给一份 prompt 包：5 张系列主图，统一品牌色 + 不同场景',
      '帮我写一个高质量 prompt：玻璃质感 LOGO，主题"AI赋能"，扁平+霓虹'
    ],
    video: [
      '为短剧《重生之我是 AI 创业者》第一集生成 8 秒首场镜头脚本（含运镜/字幕/BGM）',
      '请输出一段 6 秒的产品广告分镜：3 个镜头 + 字幕 + 音效',
      '为旅行 Vlog 生成 10 秒开场镜头 prompt 包（含日落、慢镜头、空镜）'
    ],
    audio: [
      '为「30 秒 OPC 招生广播」生成多说话人配音脚本（主持人 + 学员）',
      '为短视频生成一段 15 秒激昂 BGM 的提示词（电子+鼓点+赛博朋克）',
      '生成一首 60 秒中文励志主题曲歌词（含[Verse][Chorus]）'
    ],
    embedding: [
      '解释 embedding 的工作原理 + 如何用于 RAG（300 字）',
      '"OPC 一人公司"应该被切分为几个 token？为什么',
      'Cosine vs L2 距离在语义检索中的区别'
    ],
    chinese: [
      '请用流畅中文为 OPC 写一段招生海报文案（不超过 80 字）',
      '请输出一份中国电商行业 2026 年趋势预测（结构化 5 点）',
      '请写一段适合中文小红书的"探店"模板'
    ],
    opensource: [
      '我准备本地部署你，请告诉我硬件要求与微调建议',
      '请说明开源 vs 闭源模型在企业落地中的 5 个关键考量',
      '给出本地部署你后的 RAG 应用最佳实践（5 步）'
    ]
  };
  const quicks = QUICK_PROMPTS[active?.category || cat] || QUICK_PROMPTS.chat;

  return (
    <Shell>
      <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            🌐 大模型体验中心
            <span className="tag tag-cyan">{models.length} / 全 {cats.reduce((a, b) => a + b.count, 0)} 款</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            全球 SOTA 大模型一站式免费体验 · 按类别分组 · 支持单模型对话与多模型 PK
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input className="input max-w-xs" placeholder="🔍 搜索模型/厂商/能力..." value={q} onChange={e => setQ(e.target.value)} />
          <label className="flex items-center gap-1 text-xs text-[var(--text-muted)] px-2">
            <input type="checkbox" checked={flagshipOnly} onChange={e => setFlagshipOnly(e.target.checked)} />
            仅旗舰
          </label>
          <button
            onClick={() => {
              setCompareMode(m => !m);
              setCompareIds([]);
              setCompareResults([]);
            }}
            className={`btn btn-sm ${compareMode ? 'btn-accent' : ''}`}
          >
            {compareMode ? `🆚 PK模式 (${compareIds.length})` : '🆚 进入PK模式'}
          </button>
        </div>
      </div>

      {/* Category tabs */}
      <div className="glass p-2 mb-4 flex flex-wrap gap-1">
        <button onClick={() => setCat('all')} className={`btn btn-sm ${cat === 'all' ? 'btn-primary' : ''}`}>
          全部
        </button>
        {cats.map(c => (
          <button
            key={c.key}
            onClick={() => setCat(c.key)}
            className={`btn btn-sm ${cat === c.key ? 'btn-primary' : ''}`}
            title={c.desc}
          >
            {c.emoji} {c.label} <span className="opacity-70">{c.count}</span>
          </button>
        ))}
      </div>

      {/* Vendor filter */}
      {vendors.length > 0 && (
        <div className="glass p-2 mb-4 flex flex-wrap gap-1 items-center">
          <span className="text-xs text-[var(--text-muted)] px-2">厂商：</span>
          <button onClick={() => setVendor('all')} className={`btn btn-sm ${vendor === 'all' ? 'btn-accent' : ''}`}>
            全部
          </button>
          {vendors.map(v => (
            <button key={v} onClick={() => setVendor(v)} className={`btn btn-sm ${vendor === v ? 'btn-accent' : ''}`}>
              {v}
            </button>
          ))}
        </div>
      )}

      {/* Compare mode banner */}
      {compareMode && (
        <div className="glass p-4 mb-4 fadein">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div>
              <div className="font-semibold">🆚 多模型 PK</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">从下方点击 2~4 个模型加入对比，输入相同 prompt 一键并行调用</div>
            </div>
            <div className="flex flex-wrap gap-1 max-w-full">
              {compareIds.map(id => {
                const m = models.find(x => x.id === id);
                return m ? (
                  <span key={id} className="tag tag-accent">
                    {m.icon} {m.name}
                    <button onClick={() => setCompareIds(ids => ids.filter(x => x !== id))} className="ml-1 hover:text-red-400">×</button>
                  </span>
                ) : null;
              })}
            </div>
          </div>
          <div className="flex gap-2">
            <textarea
              className="input flex-1"
              placeholder="输入对比 Prompt（例如：用 200 字解释什么是 AI 智能体）"
              value={comparePrompt}
              onChange={e => setComparePrompt(e.target.value)}
              style={{ minHeight: 60 }}
            />
            <button onClick={runCompare} disabled={compareLoading || compareIds.length < 2} className="btn btn-primary">
              {compareLoading ? '并行调用中…' : '🚀 开始 PK'}
            </button>
          </div>
          {compareResults.length > 0 && (
            <div className={`grid gap-3 mt-4 ${compareResults.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-4'}`}>
              {compareResults.map((r, i) => (
                <div key={i} className="glass-soft p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold flex items-center gap-1 text-sm">
                      <span>{r.icon || '🤖'}</span>
                      {r.name}
                      <span className="tag text-[10px]">{r.vendor}</span>
                    </div>
                    {r.elapsed_ms && <span className="text-[10px] text-[var(--text-muted)]">{r.elapsed_ms}ms</span>}
                  </div>
                  {r.error ? (
                    <div className="text-red-400 text-xs">{r.error}</div>
                  ) : (
                    <div className="text-xs whitespace-pre-line max-h-72 overflow-y-auto">{r.text}</div>
                  )}
                  {r.proxied && <div className="text-[10px] text-[var(--text-muted)] mt-2">↪ 实际推理：{r.actual_model}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-12 gap-4">
        {/* Model list */}
        <div className="col-span-12 lg:col-span-4">
          <div className="glass p-3 max-h-[calc(100vh-280px)] overflow-y-auto">
            <div className="text-xs text-[var(--text-muted)] mb-2 px-1">📋 共 {models.length} 款</div>
            {models.length === 0 && <div className="text-[var(--text-muted)] text-xs py-6 text-center">暂无符合条件的模型</div>}
            <div className="space-y-1.5">
              {models.map(m => {
                const isActive = !compareMode && active?.id === m.id;
                const isPicked = compareMode && compareIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => pickModel(m)}
                    className={`w-full text-left p-2.5 rounded-lg border transition ${
                      isActive
                        ? 'border-[var(--primary)] bg-[rgba(91,140,255,0.1)]'
                        : isPicked
                        ? 'border-[var(--accent)] bg-[rgba(139,92,246,0.12)]'
                        : 'border-transparent hover:bg-[rgba(91,140,255,0.06)] border-[var(--line)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="text-xl">{m.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className="font-semibold text-sm truncate">{m.name}</span>
                          {!!m.flagship && <span className="tag tag-orange text-[10px]">旗舰</span>}
                          {compareMode && isPicked && <span className="tag tag-accent text-[10px]">已选 #{compareIds.indexOf(m.id) + 1}</span>}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {m.vendor} · {m.context_k > 0 ? `${m.context_k}K上下文` : '生成模型'}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(m.strengths || []).slice(0, 3).map(s => (
                        <span key={s} className="tag text-[10px]">{s}</span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Detail + Playground */}
        <div className="col-span-12 lg:col-span-8 space-y-4">
          {!active ? (
            <div className="glass p-10 text-center text-[var(--text-muted)]">从左侧选择一款模型开始体验</div>
          ) : (
            <>
              {/* Spec card */}
              <div className="glass p-5">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="flex items-start gap-3">
                    <div className="text-4xl">{active.icon}</div>
                    <div>
                      <h2 className="text-xl font-bold">
                        {active.name}
                        {!!active.flagship && <span className="tag tag-orange ml-2">旗舰</span>}
                        {!!active.free_tier && <span className="tag tag-green ml-1">免费体验</span>}
                      </h2>
                      <div className="text-sm text-[var(--text-muted)]">
                        {active.vendor} · 发布 {active.release_date} · {active.context_k > 0 ? `${active.context_k}K 上下文` : '生成模型'}
                      </div>
                      <div className="text-sm mt-2 max-w-3xl">{active.description}</div>
                    </div>
                  </div>
                  {active.docs_url && (
                    <a href={active.docs_url} target="_blank" rel="noreferrer" className="btn btn-sm">
                      📚 官方文档
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                  <SpecBox label="📐 模态" items={active.modalities.map(m => modalityLabel(m))} />
                  <SpecBox label="✨ 核心优势" items={active.strengths} />
                  <SpecBox label="🎯 适用场景" items={active.use_cases} />
                </div>

                <div className="text-[11px] text-[var(--text-muted)] mt-3">
                  💡 体验中心通过 OPC 统一推理代理调用，{active.api_model_id.startsWith('image:') || active.api_model_id.startsWith('video:') || active.api_model_id.startsWith('audio:')
                    ? '生成模型以"模型简报+最佳 prompt"形式呈现，真实出图/出片请前往 AI 工坊。'
                    : '为了在沙盒中提供免费体验，部分非 OpenAI 兼容模型会被路由到能力等价模型，UI 会清晰标注。'}
                </div>
              </div>

              {/* Playground */}
              <div className="glass p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">🎮 现场体验 · Playground</h3>
                  <div className="flex gap-2">
                    <button onClick={() => setHistory([])} className="btn btn-sm">清空对话</button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {quicks.map(q => (
                    <button key={q} onClick={() => send(q)} className="btn btn-sm">
                      {q.length > 24 ? q.slice(0, 24) + '…' : q}
                    </button>
                  ))}
                </div>

                <div className="bg-[#0d1428] border border-[var(--line)] rounded-lg p-3 min-h-[280px] max-h-[460px] overflow-y-auto space-y-3 mb-3">
                  {history.length === 0 && (
                    <div className="text-center text-[var(--text-muted)] text-sm py-8">
                      点击上方快速 Prompt，或在下方输入你的问题，开始体验 <b>{active.name}</b> →
                    </div>
                  )}
                  {history.map((m, i) => (
                    <div key={i} className={`p-3 rounded-lg ${m.role === 'user' ? 'bg-[rgba(91,140,255,0.12)] ml-8' : 'bg-[rgba(139,92,246,0.10)] mr-8'}`}>
                      <div className="text-[11px] text-[var(--text-muted)] mb-1">{m.role === 'user' ? '🙋 我' : `🤖 ${active.name}`}</div>
                      <div className="text-sm whitespace-pre-line">{m.content}</div>
                    </div>
                  ))}
                  {loading && (
                    <div className="p-3 mr-8">
                      <span className="dot" />
                      <span className="dot" />
                      <span className="dot" />
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <textarea
                    className="input flex-1"
                    style={{ minHeight: 56 }}
                    placeholder={`向 ${active.name} 提问…  (Ctrl+Enter 发送)`}
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    onKeyDown={e => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') send();
                    }}
                  />
                  <button onClick={() => send()} className="btn btn-primary" disabled={loading || !prompt.trim()}>
                    {loading ? '生成中…' : '发送'}
                  </button>
                </div>

                {meta && (
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[var(--text-muted)]">
                    <span className="tag">⏱ {meta.elapsed_ms}ms</span>
                    {meta.tokens && <span className="tag">📊 in:{meta.tokens.in} / out:{meta.tokens.out}</span>}
                    <span className="tag tag-cyan">🎯 实际推理：{meta.actual_model}</span>
                    {meta.proxied && <span className="tag tag-orange">↪ 等价代理</span>}
                    {meta.note && <span className="text-[var(--text-muted)] flex-1 ml-2">💡 {meta.note}</span>}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}

function SpecBox({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="glass-soft p-3">
      <div className="text-xs text-[var(--text-muted)] mb-2">{label}</div>
      <div className="flex flex-wrap gap-1">
        {items.length === 0 ? (
          <span className="text-xs text-[var(--text-muted)]">—</span>
        ) : (
          items.map(it => (
            <span key={it} className="tag text-[11px]">{it}</span>
          ))
        )}
      </div>
    </div>
  );
}

function modalityLabel(m: string) {
  const map: Record<string, string> = {
    text: '📝 文本',
    image: '🖼️ 图像',
    audio: '🎙️ 音频',
    video: '🎬 视频'
  };
  return map[m] || m;
}
