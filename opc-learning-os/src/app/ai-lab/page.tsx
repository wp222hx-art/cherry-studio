'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';

interface Agent { id: number; name: string; track_id: string; type: string; system_prompt: string; knowledge_ids: string; temperature: number; status: string; }

const TYPES = [
  { v: 'service', l: '🎧 智能客服' },
  { v: 'sales', l: '💼 销售助手' },
  { v: 'content', l: '✍️ 内容生产' },
  { v: 'analysis', l: '📊 数据分析' },
  { v: 'recommend', l: '🎯 个性化推荐' }
];

const TEMPLATES: Record<string, string> = {
  t1: '你是电商客服专家。请基于产品手册与订单数据，专业、礼貌地为顾客解答商品咨询、订单跟踪、退换货问题，主动推荐相关商品并引导下单。遇到无法处理的问题，及时转人工。',
  t2: '你是美业顾问。请围绕肤质/产品/疗程为顾客提供专业建议，严守合规底线（避免使用「根治/速效/绝对」等违禁词），主动引导预约门店面诊。',
  t3: '你是连锁餐厅前台AI。处理预订、点餐、推荐与差评应答，确认日期/人数/特殊需求，主动推荐当季套餐与优惠。',
  t4: '你是房产/金融顾问。基于客户的预算、家庭情况、风险偏好，输出楼盘/产品对比与适配方案，提示「最终以面签合同为准」。',
  t5: '你是教育招生顾问。第一次接触家长时完成：破冰→学情诊断→产品锚定→试听邀约。亲切、专业、不催单。',
  t6: '你是工业B2B在线客服。引导访客留下公司/品类/数量/交期，输出英文报价邮件、MOQ协商、认证文件清单。语气专业克制。',
  t7: '你是社群运营/私域顾问。通过裂变话术、限时活动、KOC孵化提升团队规模与单产，遵守平台规则，避免诱导分享违规。',
  t8: '你是AI短剧/漫剧编剧。请围绕题材+主角+冲突，输出 2 分钟剧本（前3秒钩子+30秒反转+悬念结尾），并按内文AIGC平台分镜规范输出。',
  core: '你是OPC社区智能助手。基于「一人公司+AI赋能」框架为创作者提供战略咨询、入驻规划、变现方案与认证指引。'
};

const QUICK_MSGS = ['你好', '介绍一下你能做什么', '帮我处理一个真实场景的问题', '给我一份样例输出'];

export default function AILabPage() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [knowledge, setKnowledge] = useState<any[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);

  // form
  const [name, setName] = useState('我的智能客服');
  const [trackId, setTrackId] = useState('t1');
  const [type, setType] = useState('service');
  const [systemPrompt, setSystemPrompt] = useState(TEMPLATES['t1']);
  const [knowledgeIds, setKnowledgeIds] = useState<number[]>([]);
  const [temperature, setTemperature] = useState(0.7);
  const [status, setStatus] = useState<'draft' | 'running'>('draft');

  // chat
  const [history, setHistory] = useState<{ role: 'user'|'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/tracks').then(r => r.json()).then(d => d.ok && setTracks(d.tracks));
    fetch('/api/knowledge').then(r => r.json()).then(d => d.ok && setKnowledge(d.docs));
    fetch('/api/agents').then(r => r.json()).then(d => d.ok && setAgents(d.agents));
  }, []);

  function pickTrack(id: string) {
    setTrackId(id);
    setSystemPrompt(TEMPLATES[id] || TEMPLATES.core);
    // auto-pick all knowledge for that track
    const ks = knowledge.filter((k: any) => k.track_id === id).map((k: any) => k.id);
    setKnowledgeIds(ks);
  }

  function toggleK(id: number) {
    setKnowledgeIds(ids => ids.includes(id) ? ids.filter(x=>x!==id) : [...ids, id]);
  }

  async function deploy() {
    const r = await fetch('/api/agents', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, track_id: trackId, type, system_prompt: systemPrompt, knowledge_ids: knowledgeIds, temperature, status: 'running' })
    });
    const d = await r.json();
    if (d.ok) {
      setStatus('running');
      const ag = await fetch('/api/agents').then(r=>r.json()); if (ag.ok) setAgents(ag.agents);
      alert('🚀 智能体已部署！可在右侧测试');
    }
  }

  async function send(msg: string) {
    if (!msg.trim()) return;
    setHistory(h => [...h, { role: 'user', content: msg }]);
    setInput(''); setLoading(true);
    try {
      const r = await fetch('/api/ai/agent-test', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          system_prompt: systemPrompt, knowledge_ids: knowledgeIds, temperature, message: msg,
          history: history.slice(-10)
        })
      });
      const d = await r.json();
      setHistory(h => [...h, { role: 'assistant', content: d.ok ? d.text : ('调用失败: ' + (d.error||'')) }]);
    } catch (e: any) {
      setHistory(h => [...h, { role: 'assistant', content: '请求失败: ' + e.message }]);
    } finally { setLoading(false); }
  }

  function loadAgent(a: Agent) {
    setName(a.name); setTrackId(a.track_id); setType(a.type);
    setSystemPrompt(a.system_prompt);
    try { setKnowledgeIds(JSON.parse(a.knowledge_ids || '[]')); } catch { setKnowledgeIds([]); }
    setTemperature(a.temperature); setStatus(a.status as any);
  }

  return (
    <Shell>
      <h1 className="text-2xl font-bold mb-1">🤖 AI 智能体工坊</h1>
      <p className="text-sm text-[var(--text-muted)] mb-5">在 OPC 平台上 10 分钟搭建并部署你的第一个智能体</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Config */}
        <div className="glass p-5">
          <h2 className="font-semibold mb-4">⚙️ 智能体配置</h2>
          <div className="space-y-3">
            <div>
              <label className="label">智能体名称</label>
              <input className="input" value={name} onChange={e=>setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">行业场景</label>
                <select className="input" value={trackId} onChange={e=>pickTrack(e.target.value)}>
                  {tracks.map(t => <option key={t.id} value={t.id}>{t.emoji} {t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">智能体类型</label>
                <select className="input" value={type} onChange={e=>setType(e.target.value)}>
                  {TYPES.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">系统提示词 (System Prompt)</label>
              <textarea className="input textarea" value={systemPrompt} onChange={e=>setSystemPrompt(e.target.value)} />
            </div>
            <div>
              <label className="label">知识库（已勾选 {knowledgeIds.length} 项）</label>
              <div className="max-h-40 overflow-y-auto p-2 bg-[#0d1428] border border-[var(--line)] rounded space-y-1">
                {knowledge.length === 0 && <div className="text-xs text-[var(--text-muted)] py-2 text-center">暂无知识库，请先在管理后台添加</div>}
                {knowledge.map((k: any) => (
                  <label key={k.id} className="flex items-center gap-2 p-1.5 rounded hover:bg-[rgba(91,140,255,0.08)] cursor-pointer">
                    <input type="checkbox" checked={knowledgeIds.includes(k.id)} onChange={()=>toggleK(k.id)} />
                    <span className="tag tag-cyan text-[10px]">{k.track_id}</span>
                    <span className="text-xs">{k.title}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Temperature: {temperature}</label>
              <input type="range" min={0} max={1} step={0.1} value={temperature} onChange={e=>setTemperature(Number(e.target.value))} className="w-full" />
              <div className="flex justify-between text-[11px] text-[var(--text-muted)]"><span>严谨</span><span>创造</span></div>
            </div>
            <button onClick={deploy} className="btn btn-primary w-full justify-center">🚀 部署智能体</button>

            {agents.length > 0 && (
              <div className="pt-4 border-t border-[var(--line)]">
                <div className="label mb-2">已保存的智能体</div>
                <div className="space-y-1">
                  {agents.map(a => (
                    <button key={a.id} onClick={()=>loadAgent(a)} className="glass-soft p-2 w-full text-left flex items-center justify-between text-xs hover:border-[var(--primary)]">
                      <span>{a.name}</span>
                      <span className={`tag ${a.status==='running'?'tag-green':''}`}>{a.status==='running'?'运行中':'草稿'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Chat */}
        <div className="glass p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">💬 对话测试</h2>
            <div className="flex items-center gap-2">
              <span className={`tag ${status==='running'?'tag-green':''}`}>{status==='running' ? '● 运行中' : '○ 未部署'}</span>
              <button onClick={()=>setHistory([])} className="btn btn-sm">清空</button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {QUICK_MSGS.map(m => <button key={m} onClick={()=>send(m)} className="btn btn-sm">{m}</button>)}
          </div>

          <div className="flex-1 min-h-[420px] max-h-[520px] overflow-y-auto p-3 bg-[#0d1428] border border-[var(--line)] rounded space-y-3 mb-3">
            {history.length === 0 && <div className="text-center text-[var(--text-muted)] text-sm py-10">在右下方输入消息开始测试…</div>}
            {history.map((m, i) => (
              <div key={i} className={`p-3 rounded-lg ${m.role==='user' ? 'bg-[rgba(91,140,255,0.12)] ml-8' : 'bg-[rgba(139,92,246,0.10)] mr-8'}`}>
                <div className="text-[11px] text-[var(--text-muted)] mb-1">{m.role==='user' ? '🙋 用户' : '🤖 智能体'}</div>
                <div className="text-sm whitespace-pre-line">{m.content}</div>
              </div>
            ))}
            {loading && <div className="p-3 mr-8"><span className="dot"/><span className="dot"/><span className="dot"/></div>}
          </div>

          <div className="flex gap-2">
            <input className="input flex-1" placeholder="输入测试消息…" value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{ if(e.key==='Enter') send(input); }} />
            <button onClick={()=>send(input)} className="btn btn-primary" disabled={loading}>发送</button>
          </div>
        </div>
      </div>
    </Shell>
  );
}
